// Dungeon Landlord for Windows: one exe that carries the whole built game inside it.
//
// Double-click it and it serves the game on 127.0.0.1 (nothing outside this PC can reach it) to an
// Edge or Chrome app window, then quits by itself once the last game window has closed. Saves live in
// that window's own browser profile under %LOCALAPPDATA%\DungeonLandlord. A browser keeps saves per
// address, port included, so the launcher also keeps a copy (save-copy.txt) that it hands back if the
// browser's own save ever goes missing or falls behind.
//
// tools/exe/build.ts (`npm run exe`) compiles this with the C# compiler that ships with Windows, so it
// is plain C# 5 for .NET Framework 4.8: no string interpolation, no `?.`, no expression-bodied members.
//
//   DungeonLandlord.exe               open the game in an app window
//   DungeonLandlord.exe --no-window   only serve it (the port goes in port.txt); quits like the window
//   DungeonLandlord.exe --port 41800  use this port instead of the remembered one
//   DungeonLandlord.exe --data DIR    keep the browser profile, port and save copy in DIR
//   DungeonLandlord.exe --self-test   start a new game in a hidden browser; exit code 0 if it worked

using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Dungeon Landlord")]
[assembly: AssemblyDescription("A dungeon run as a business. Heroes are the customers.")]
[assembly: AssemblyProduct("Dungeon Landlord")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class Launcher
{
    const string Title = "Dungeon Landlord";
    const string Marker = "dungeon-landlord";
    // The port stays the same from one launch to the next, because the browser files saves under it.
    const int FirstPort = 41739;
    const int PortsToTry = 40;
    // Quit this long after the last window closes. A reload reconnects well inside it.
    const int IdleSeconds = 15;
    // Give up if no window connects in this time, so a failed launch doesn't linger.
    const int StartupSeconds = 120;
    // A window opened this recently is still on its way: a second double-click shouldn't open another.
    const int StartingSeconds = 10;
    const int MaxBody = 64 * 1024 * 1024;

    static readonly Dictionary<string, byte[]> Files = new Dictionary<string, byte[]>(StringComparer.Ordinal);
    static string page;
    static string hook;

    static readonly object Gate = new object();
    static readonly object Disk = new object();
    static int serverPort;
    static string instance = "";
    static bool testing;
    static int sessions;
    static bool everConnected;
    static bool closing;
    static DateTime lastSeen = DateTime.UtcNow;
    static DateTime windowOpened = DateTime.MinValue;
    static string copyFile;
    static long copyAt;
    static string copyText;
    static long writtenAt;
    static bool readyOk;
    static string readyWhat;

    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        bool noWindow = false;
        bool selfTest = false;
        int forcedPort = 0;
        string data = null;
        for (int i = 0; i < args.Length; i++)
        {
            if (args[i] == "--no-window") noWindow = true;
            else if (args[i] == "--self-test") selfTest = true;
            else if (args[i] == "--port" && i + 1 < args.Length) int.TryParse(args[++i], out forcedPort);
            else if (args[i] == "--data" && i + 1 < args.Length) data = args[++i];
        }
        try
        {
            LoadFiles();
            if (selfTest) return SelfTest();
            string home = data != null
                ? Path.GetFullPath(data)
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "DungeonLandlord");
            Directory.CreateDirectory(home);
            instance = Hash(home.ToLowerInvariant());
            using (var mutex = new Mutex(false, @"Local\DungeonLandlord-" + instance))
            {
                // One copy serves each profile. A second double-click finds the first and hands over to it.
                if (!Acquire(mutex, 0) && !HandOff(mutex, home, noWindow)) return 0;
                try
                {
                    LoadCopy(home);
                    int port;
                    TcpListener listener = Listen(home, forcedPort, out port);
                    StartServer(listener, port);
                    if (!noWindow) OpenWindow(Url(port), home, false);
                    WaitUntilIdle();
                    listener.Stop();
                }
                finally
                {
                    mutex.ReleaseMutex();
                }
            }
            return 0;
        }
        catch (Exception e)
        {
            if (selfTest || noWindow) Console.Error.WriteLine("Dungeon Landlord couldn't start: " + e.Message);
            else MessageBox.Show("Dungeon Landlord couldn't start.\n\n" + e.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 2;
        }
    }

    static string Url(int port)
    {
        return "http://127.0.0.1:" + N(port) + "/";
    }

    static string N(long number)
    {
        return number.ToString(CultureInfo.InvariantCulture);
    }

    // ------------------------------------------------------------------------------------------------
    // The game files, embedded by the build as resources: game/<path>, plus launcher/hook.js
    // ------------------------------------------------------------------------------------------------

    static void LoadFiles()
    {
        Assembly self = Assembly.GetExecutingAssembly();
        foreach (string name in self.GetManifestResourceNames())
        {
            using (Stream input = self.GetManifestResourceStream(name))
            using (var bytes = new MemoryStream())
            {
                input.CopyTo(bytes);
                if (name.StartsWith("game/", StringComparison.Ordinal)) Files[name.Substring(5)] = bytes.ToArray();
                else if (name == "launcher/hook.js") hook = Encoding.UTF8.GetString(bytes.ToArray()).TrimStart('\uFEFF');
            }
        }
        byte[] index;
        if (!Files.TryGetValue("index.html", out index) || hook == null)
            throw new Exception("The game files are missing from this exe. Rebuild it with npm run exe.");
        page = Encoding.UTF8.GetString(index).TrimStart('\uFEFF');
        if (page.IndexOf("</head>", StringComparison.Ordinal) < 0 || hook.IndexOf("/*COPY*/null", StringComparison.Ordinal) < 0)
            throw new Exception("The game files in this exe don't fit together. Rebuild it with npm run exe.");
    }

    /// The game's page with the launcher's script in its head, carrying the save copy. The script runs
    /// before the game, whose own script is a deferred module.
    static string Page()
    {
        string copy;
        lock (Gate)
            copy = copyText == null ? "null" : "{\"at\":" + N(copyAt) + ",\"text\":" + JsString(copyText) + "}";
        return page.Replace("</head>", "<script>" + hook.Replace("/*COPY*/null", copy) + "</script>\n  </head>");
    }

    /// A JavaScript string literal that is also safe inside a script element.
    static string JsString(string text)
    {
        var b = new StringBuilder(text.Length + 16);
        b.Append('"');
        foreach (char c in text)
        {
            switch (c)
            {
                case '"': b.Append("\\\""); break;
                case '\\': b.Append("\\\\"); break;
                case '\n': b.Append("\\n"); break;
                case '\r': b.Append("\\r"); break;
                case '<': b.Append("\\u003c"); break;
                case '>': b.Append("\\u003e"); break;
                case '&': b.Append("\\u0026"); break;
                case '\u2028': b.Append("\\u2028"); break;
                case '\u2029': b.Append("\\u2029"); break;
                default:
                    if (c < ' ') b.Append("\\u").Append(((int)c).ToString("x4", CultureInfo.InvariantCulture));
                    else b.Append(c);
                    break;
            }
        }
        return b.Append('"').ToString();
    }

    // ------------------------------------------------------------------------------------------------
    // The save copy: line one is the time it was made, the rest is every stored key as JSON
    // ------------------------------------------------------------------------------------------------

    static void LoadCopy(string home)
    {
        copyFile = Path.Combine(home, "save-copy.txt");
        try
        {
            if (!File.Exists(copyFile)) return;
            string all = File.ReadAllText(copyFile, Encoding.UTF8);
            int newline = all.IndexOf('\n');
            long at;
            if (newline > 0
                && long.TryParse(all.Substring(0, newline), NumberStyles.None, CultureInfo.InvariantCulture, out at)
                && LooksLikeObject(all.Substring(newline + 1)))
            {
                copyAt = at;
                writtenAt = at;
                copyText = all.Substring(newline + 1);
            }
        }
        catch (Exception)
        {
            // Unreadable: start without a copy. The browser's own save is still there.
        }
    }

    static void KeepCopy(long at, string text)
    {
        lock (Gate)
        {
            if (at <= copyAt) return; // an older write that arrived late
            copyAt = at;
            copyText = text;
        }
        lock (Disk)
        {
            long a;
            string t;
            lock (Gate)
            {
                a = copyAt;
                t = copyText;
            }
            if (a <= writtenAt) return; // another thread already wrote this one, or a newer one
            try
            {
                string temp = copyFile + ".tmp";
                File.WriteAllText(temp, N(a) + "\n" + t, new UTF8Encoding(false));
                if (File.Exists(copyFile)) File.Replace(temp, copyFile, Path.ChangeExtension(copyFile, ".bak"));
                else File.Move(temp, copyFile);
                writtenAt = a;
            }
            catch (Exception)
            {
                // Antivirus holding the file, or a full disk: the copy in memory is current, and the
                // game's next save tries again.
            }
        }
    }

    static bool LooksLikeObject(string text)
    {
        string t = text.Trim();
        return t.StartsWith("{", StringComparison.Ordinal) && t.EndsWith("}", StringComparison.Ordinal);
    }

    // ------------------------------------------------------------------------------------------------
    // One copy per profile, and finding the port
    // ------------------------------------------------------------------------------------------------

    static bool Acquire(Mutex mutex, int milliseconds)
    {
        try
        {
            return mutex.WaitOne(milliseconds);
        }
        catch (AbandonedMutexException)
        {
            return true; // the last owner crashed; it's ours now
        }
    }

    /// Another copy owns this profile: bring its window forward, or have one opened on it. If it's on
    /// its way out, wait and take over. Returns true once this copy owns the profile.
    static bool HandOff(Mutex mutex, string home, bool noWindow)
    {
        DateTime until = DateTime.UtcNow.AddSeconds(30);
        while (DateTime.UtcNow < until)
        {
            int port = RememberedPort(home);
            string state = port > 0 && Listening(port) ? Ask(port) : null;
            if (state == "open" || state == "starting")
            {
                if (!noWindow) BringForward();
                return false;
            }
            if (state == "idle")
            {
                if (!noWindow) OpenWindow(Url(port), home, false);
                return false;
            }
            if (Acquire(mutex, 500)) return true;
        }
        return false;
    }

    /// The other copy's state ("open", "starting", "idle" or "closing"), or null if that isn't it.
    static string Ask(int port)
    {
        try
        {
            var request = (HttpWebRequest)WebRequest.Create(Url(port) + "__dungeon");
            request.Timeout = 2000;
            request.ReadWriteTimeout = 2000;
            request.Proxy = null;
            using (var response = (HttpWebResponse)request.GetResponse())
            using (var reader = new StreamReader(response.GetResponseStream(), Encoding.UTF8))
            {
                string[] lines = reader.ReadToEnd().Split('\n');
                return lines.Length == 3 && lines[0] == Marker && lines[1] == instance ? lines[2] : null;
            }
        }
        catch (Exception)
        {
            return null;
        }
    }

    static TcpListener Listen(string home, int forced, out int port)
    {
        var candidates = new List<int>();
        if (forced > 0)
        {
            candidates.Add(forced);
        }
        else
        {
            int saved = RememberedPort(home);
            if (saved > 0) candidates.Add(saved);
            for (int p = FirstPort; p < FirstPort + PortsToTry; p++)
                if (!candidates.Contains(p)) candidates.Add(p);
        }
        foreach (int p in candidates)
        {
            // Something else listens there, maybe on another address: don't sit on top of it.
            if (Listening(p)) continue;
            try
            {
                var listener = new TcpListener(IPAddress.Loopback, p);
                listener.ExclusiveAddressUse = true;
                listener.Start();
                port = p;
                File.WriteAllText(Path.Combine(home, "port.txt"), N(p));
                return listener;
            }
            catch (SocketException)
            {
                // Reserved by Windows, or taken a moment ago: try the next one.
            }
        }
        throw new Exception(forced > 0
            ? "Port " + N(forced) + " is in use."
            : "Every port from " + N(FirstPort) + " to " + N(FirstPort + PortsToTry - 1) + " is in use.");
    }

    /// Asks Windows rather than knocking: a knock on a closed local port takes Windows two seconds.
    static bool Listening(int port)
    {
        foreach (IPEndPoint end in IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpListeners())
            if (end.Port == port) return true;
        return false;
    }

    static int RememberedPort(string home)
    {
        try
        {
            string file = Path.Combine(home, "port.txt");
            int port;
            if (File.Exists(file)
                && int.TryParse(File.ReadAllText(file).Trim(), NumberStyles.None, CultureInfo.InvariantCulture, out port)
                && port > 0 && port < 65536)
                return port;
        }
        catch (Exception)
        {
            // Unreadable: pick afresh.
        }
        return 0;
    }

    static string Hash(string text)
    {
        uint hash = 2166136261;
        foreach (char c in text)
        {
            hash ^= c;
            hash *= 16777619;
        }
        return hash.ToString("x8", CultureInfo.InvariantCulture);
    }

    // ------------------------------------------------------------------------------------------------
    // A small web server: the game's files, plus the launcher's own few addresses
    // ------------------------------------------------------------------------------------------------

    sealed class Request
    {
        public string Method;
        public string Path;
        public string Query = "";
        public bool TooBig;
        public byte[] Body;
        public readonly Dictionary<string, string> Headers = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        public string Header(string name)
        {
            string value;
            return Headers.TryGetValue(name, out value) ? value : "";
        }

        public string Param(string name)
        {
            foreach (string pair in Query.Split('&'))
            {
                int eq = pair.IndexOf('=');
                if (eq > 0 && pair.Substring(0, eq) == name) return Uri.UnescapeDataString(pair.Substring(eq + 1));
            }
            return "";
        }
    }

    static void StartServer(TcpListener listener, int port)
    {
        serverPort = port;
        // The browser starts after this; it mustn't inherit the socket and keep the port after we've gone.
        SetHandleInformation(listener.Server.Handle, HandleFlagInherit, 0);
        var thread = new Thread(delegate () { Serve(listener); });
        thread.IsBackground = true;
        thread.Start();
    }

    static void Serve(TcpListener listener)
    {
        while (true)
        {
            TcpClient client;
            try
            {
                client = listener.AcceptTcpClient();
            }
            catch (Exception)
            {
                return; // stopped
            }
            var worker = new Thread(delegate () { Handle(client); });
            worker.IsBackground = true;
            worker.Start();
        }
    }

    static void Handle(TcpClient client)
    {
        using (client)
        {
            try
            {
                SetHandleInformation(client.Client.Handle, HandleFlagInherit, 0);
                client.NoDelay = true;
                NetworkStream stream = client.GetStream();
                stream.ReadTimeout = 10000;
                Request request = ReadRequest(stream);
                if (request == null) return;
                // Only this address. A web page that points one of its own names at 127.0.0.1 gets nothing.
                if (request.Header("Host") != "127.0.0.1:" + N(serverPort))
                {
                    Text(client, request, 421, "Wrong address.");
                    return;
                }
                switch (request.Path)
                {
                    case "__session":
                        Session(stream);
                        return;
                    case "__dungeon":
                        Text(client, request, 200, Marker + "\n" + instance + "\n" + State());
                        return;
                    case "__save":
                        Save(client, request);
                        return;
                    case "__ready":
                        Ready(client, request);
                        return;
                }
                if (request.Method != "GET" && request.Method != "HEAD")
                {
                    Text(client, request, 405, "Read-only.");
                    return;
                }
                if (request.Path == "" || request.Path == "index.html")
                {
                    Send(client, request, 200, "text/html; charset=utf-8", Encoding.UTF8.GetBytes(Page()), "no-store");
                    return;
                }
                byte[] body;
                if (Files.TryGetValue(request.Path, out body))
                {
                    // Built asset names carry a hash of their contents, so they can be cached for good.
                    bool hashed = request.Path.StartsWith("assets/", StringComparison.Ordinal);
                    Send(client, request, 200, TypeOf(request.Path), body, hashed ? "max-age=31536000, immutable" : "no-store");
                    return;
                }
                Text(client, request, 404, "Nothing here.");
            }
            catch (Exception)
            {
                // A window closed mid-request, or something odd arrived: drop this one and keep serving.
            }
        }
    }

    static Request ReadRequest(NetworkStream stream)
    {
        var seen = new MemoryStream();
        var buffer = new byte[8192];
        int end = -1;
        while (end < 0)
        {
            if (seen.Length > 32768) return null;
            int n = stream.Read(buffer, 0, buffer.Length);
            if (n <= 0) return null;
            seen.Write(buffer, 0, n);
            end = HeadEnd(seen.GetBuffer(), (int)seen.Length);
        }
        byte[] all = seen.ToArray();
        string[] lines = Encoding.ASCII.GetString(all, 0, end).Split(new[] { "\r\n" }, StringSplitOptions.None);
        string[] first = lines[0].Split(' ');
        if (first.Length < 3) return null;
        var request = new Request();
        request.Method = first[0];
        string target = first[1];
        int q = target.IndexOf('?');
        if (q >= 0)
        {
            request.Query = target.Substring(q + 1);
            target = target.Substring(0, q);
        }
        request.Path = Uri.UnescapeDataString(target).TrimStart('/');
        for (int i = 1; i < lines.Length; i++)
        {
            int colon = lines[i].IndexOf(':');
            if (colon > 0) request.Headers[lines[i].Substring(0, colon).Trim()] = lines[i].Substring(colon + 1).Trim();
        }
        int length;
        if (int.TryParse(request.Header("Content-Length"), NumberStyles.None, CultureInfo.InvariantCulture, out length) && length > 0)
        {
            if (length > MaxBody)
            {
                request.TooBig = true;
                return request;
            }
            var body = new byte[length];
            int have = Math.Min(all.Length - (end + 4), length);
            Array.Copy(all, end + 4, body, 0, have);
            while (have < length)
            {
                int n = stream.Read(body, have, length - have);
                if (n <= 0) return null; // cut short: drop it
                have += n;
            }
            request.Body = body;
        }
        return request;
    }

    static int HeadEnd(byte[] data, int count)
    {
        for (int i = 3; i < count; i++)
            if (data[i] == '\n' && data[i - 1] == '\r' && data[i - 2] == '\n' && data[i - 3] == '\r') return i - 3;
        return -1;
    }

    /// An event stream that never says anything: it's there so we notice when the window closes.
    static void Session(NetworkStream stream)
    {
        byte[] head = Encoding.ASCII.GetBytes(
            "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\n\r\nretry: 1000\n\n");
        stream.Write(head, 0, head.Length);
        stream.Flush();
        lock (Gate)
        {
            sessions++;
            everConnected = true;
        }
        try
        {
            stream.ReadTimeout = Timeout.Infinite;
            var sink = new byte[256];
            while (stream.Read(sink, 0, sink.Length) > 0) { }
        }
        catch (Exception)
        {
            // The window went without saying goodbye; same result.
        }
        finally
        {
            lock (Gate)
            {
                sessions--;
                lastSeen = DateTime.UtcNow;
            }
        }
    }

    /// For a second copy of the launcher, which asks before opening another window.
    static string State()
    {
        lock (Gate)
        {
            lastSeen = DateTime.UtcNow; // whoever asked may open a window: give it time to connect
            if (closing) return "closing";
            if (sessions > 0) return "open";
            if ((DateTime.UtcNow - windowOpened).TotalSeconds < StartingSeconds) return "starting";
            windowOpened = DateTime.UtcNow;
            return "idle";
        }
    }

    static void Save(TcpClient client, Request request)
    {
        if (request.Method != "POST")
        {
            Text(client, request, 405, "POST only.");
            return;
        }
        // Only the game's own page may write here. A page from anywhere else sends its own Origin.
        if (request.Header("Origin") != "http://127.0.0.1:" + N(serverPort))
        {
            Text(client, request, 403, "Not yours.");
            return;
        }
        if (request.TooBig)
        {
            Text(client, request, 413, "Too big.");
            return;
        }
        string text = request.Body == null ? "" : Encoding.UTF8.GetString(request.Body);
        long at;
        if (!long.TryParse(request.Param("at"), NumberStyles.None, CultureInfo.InvariantCulture, out at) || at <= 0 || !LooksLikeObject(text))
        {
            Text(client, request, 400, "That isn't a save.");
            return;
        }
        KeepCopy(at, text);
        Send(client, request, 204, null, null, "no-store");
    }

    static void Ready(TcpClient client, Request request)
    {
        if (!testing)
        {
            Text(client, request, 404, "Nothing here.");
            return;
        }
        lock (Gate)
        {
            readyOk = request.Param("ok") == "1";
            readyWhat = request.Param("what");
        }
        Send(client, request, 204, null, null, "no-store");
    }

    static void Text(TcpClient client, Request request, int status, string text)
    {
        Send(client, request, status, "text/plain; charset=utf-8", Encoding.UTF8.GetBytes(text), "no-store");
    }

    static void Send(TcpClient client, Request request, int status, string type, byte[] body, string cache)
    {
        var head = new StringBuilder();
        head.Append("HTTP/1.1 ").Append(N(status)).Append(' ').Append(Reason(status)).Append("\r\n");
        if (status != 204)
        {
            head.Append("Content-Type: ").Append(type).Append("\r\n");
            head.Append("Content-Length: ").Append(N(body.Length)).Append("\r\n");
        }
        head.Append("Cache-Control: ").Append(cache).Append("\r\n");
        head.Append("X-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
        NetworkStream stream = client.GetStream();
        byte[] bytes = Encoding.ASCII.GetBytes(head.ToString());
        stream.Write(bytes, 0, bytes.Length);
        if (status != 204 && request.Method != "HEAD") stream.Write(body, 0, body.Length);
        stream.Flush();
        // Close politely: say we're done, then let the browser hang up first, so nothing is cut short.
        client.Client.Shutdown(SocketShutdown.Send);
        stream.ReadTimeout = 2000;
        var sink = new byte[512];
        try
        {
            while (stream.Read(sink, 0, sink.Length) > 0) { }
        }
        catch (IOException)
        {
            // The browser held the line open; closing it now is fine.
        }
    }

    static string Reason(int status)
    {
        switch (status)
        {
            case 200: return "OK";
            case 204: return "No Content";
            case 400: return "Bad Request";
            case 403: return "Forbidden";
            case 404: return "Not Found";
            case 405: return "Method Not Allowed";
            case 413: return "Payload Too Large";
            case 421: return "Misdirected Request";
            default: return "Error";
        }
    }

    static string TypeOf(string path)
    {
        switch (Path.GetExtension(path).ToLowerInvariant())
        {
            case ".html": return "text/html; charset=utf-8";
            case ".js": return "text/javascript; charset=utf-8";
            case ".css": return "text/css; charset=utf-8";
            case ".svg": return "image/svg+xml";
            case ".png": return "image/png";
            case ".json": return "application/json";
            case ".ico": return "image/x-icon";
            case ".woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    static void WaitUntilIdle()
    {
        DateTime start = DateTime.UtcNow;
        while (true)
        {
            Thread.Sleep(500);
            lock (Gate)
            {
                if (sessions > 0) continue;
                DateTime now = DateTime.UtcNow;
                bool quiet = (now - lastSeen).TotalSeconds >= IdleSeconds;
                bool waited = everConnected || (now - start).TotalSeconds >= StartupSeconds;
                if (quiet && waited)
                {
                    closing = true;
                    return;
                }
            }
        }
    }

    // ------------------------------------------------------------------------------------------------
    // The window
    // ------------------------------------------------------------------------------------------------

    /// Opens the game in an Edge or Chrome app window (no tabs, no address bar) with its own profile,
    /// which is where the browser keeps the saves. Falls back to a tab in the default browser.
    static Process OpenWindow(string url, string home, bool hidden)
    {
        lock (Gate) windowOpened = DateTime.UtcNow;
        string browser = FindBrowser();
        if (browser == null)
        {
            if (hidden) return null;
            Process.Start(url);
            return null;
        }
        var args = new StringBuilder();
        args.Append("--user-data-dir=\"").Append(Path.Combine(home, "Browser")).Append("\" ");
        args.Append("--no-first-run --no-default-browser-check --disable-search-engine-choice-screen ");
        var start = new ProcessStartInfo(browser);
        if (hidden)
        {
            args.Append("--headless=new --disable-gpu --mute-audio \"").Append(url).Append('"');
            start.UseShellExecute = false;
            start.CreateNoWindow = true;
            start.RedirectStandardOutput = true;
            start.RedirectStandardError = true;
        }
        else
        {
            args.Append(Placement()).Append(" --app=").Append(url);
            // Through the shell, so the browser inherits nothing from this process.
            start.UseShellExecute = true;
        }
        start.Arguments = args.ToString();
        Process process = Process.Start(start);
        if (hidden && process != null)
        {
            // Headless browsers talk on stderr. Read it so they never block on a full pipe, and drop it.
            process.OutputDataReceived += delegate { };
            process.ErrorDataReceived += delegate { };
            process.BeginOutputReadLine();
            process.BeginErrorReadLine();
        }
        return process;
    }

    /// 1280 × 860, or 90% of the screen if that's smaller, in the middle.
    static string Placement()
    {
        Rectangle area = Screen.PrimaryScreen.WorkingArea;
        int width = Math.Min(1280, area.Width * 9 / 10);
        int height = Math.Min(860, area.Height * 9 / 10);
        int left = area.Left + (area.Width - width) / 2;
        int top = area.Top + (area.Height - height) / 2;
        return "--window-size=" + N(width) + "," + N(height) + " --window-position=" + N(left) + "," + N(top);
    }

    static string FindBrowser()
    {
        foreach (string exe in new[] { "msedge.exe", "chrome.exe" })
        {
            foreach (RegistryHive hive in new[] { RegistryHive.CurrentUser, RegistryHive.LocalMachine })
            {
                foreach (RegistryView view in new[] { RegistryView.Registry64, RegistryView.Registry32 })
                {
                    try
                    {
                        using (RegistryKey root = RegistryKey.OpenBaseKey(hive, view))
                        using (RegistryKey key = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
                        {
                            string found = key == null ? null : key.GetValue("") as string;
                            if (!string.IsNullOrEmpty(found) && File.Exists(found.Trim('"'))) return found.Trim('"');
                        }
                    }
                    catch (Exception)
                    {
                        // No access to that part of the registry: try the next.
                    }
                }
            }
        }
        string x86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        string x64 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] guesses =
        {
            Path.Combine(x86, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(x64, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(local, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(x64, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(x86, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(local, @"Google\Chrome\Application\chrome.exe"),
        };
        foreach (string guess in guesses)
            if (File.Exists(guess)) return guess;
        return null;
    }

    /// Finds the open game window (an app window titled "Dungeon Landlord") and brings it to the front.
    static void BringForward()
    {
        IntPtr found = IntPtr.Zero;
        EnumWindows(delegate (IntPtr window, IntPtr data)
        {
            if (!IsWindowVisible(window)) return true;
            var text = new StringBuilder(256);
            GetWindowText(window, text, text.Capacity);
            if (text.ToString() != Title) return true;
            GetClassName(window, text.Clear(), text.Capacity);
            if (!text.ToString().StartsWith("Chrome_WidgetWin", StringComparison.Ordinal)) return true;
            found = window;
            return false;
        }, IntPtr.Zero);
        if (found == IntPtr.Zero) return;
        if (IsIconic(found)) ShowWindow(found, Restore);
        SetForegroundWindow(found);
    }

    delegate bool WindowVisitor(IntPtr window, IntPtr data);

    const int HandleFlagInherit = 1;
    const int Restore = 9;

    [DllImport("user32.dll")]
    static extern bool EnumWindows(WindowVisitor visit, IntPtr data);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int GetWindowText(IntPtr window, StringBuilder text, int size);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    static extern int GetClassName(IntPtr window, StringBuilder text, int size);

    [DllImport("user32.dll")]
    static extern bool IsWindowVisible(IntPtr window);

    [DllImport("user32.dll")]
    static extern bool IsIconic(IntPtr window);

    [DllImport("user32.dll")]
    static extern bool ShowWindow(IntPtr window, int command);

    [DllImport("user32.dll")]
    static extern bool SetForegroundWindow(IntPtr window);

    [DllImport("kernel32.dll")]
    static extern bool SetHandleInformation(IntPtr handle, int mask, int flags);

    // ------------------------------------------------------------------------------------------------
    // Self-test: a new game in a hidden browser, with its own throwaway profile and port
    // ------------------------------------------------------------------------------------------------

    static int SelfTest()
    {
        testing = true;
        string home = Path.Combine(Path.GetTempPath(), "DungeonLandlord-selftest-" + Guid.NewGuid().ToString("N").Substring(0, 8));
        Directory.CreateDirectory(home);
        copyFile = Path.Combine(home, "save-copy.txt");
        var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        StartServer(listener, ((IPEndPoint)listener.LocalEndpoint).Port);
        Process browser = OpenWindow(Url(serverPort) + "#self-test", home, true);
        string verdict = browser == null ? "no Edge or Chrome found" : null;
        bool ok = false;
        DateTime start = DateTime.UtcNow;
        while (verdict == null)
        {
            Thread.Sleep(250);
            lock (Gate)
            {
                if (readyWhat != null && (!readyOk || copyAt > 0))
                {
                    ok = readyOk;
                    verdict = readyOk ? readyWhat + ", and its save reached the launcher" : readyWhat;
                }
                else if ((DateTime.UtcNow - start).TotalSeconds > 60)
                {
                    verdict = readyWhat != null ? "the game started, but its save never reached the launcher"
                        : everConnected ? "the page loaded but never reported back"
                        : "the page never loaded";
                }
            }
        }
        listener.Stop();
        if (browser != null)
        {
            try
            {
                if (!browser.HasExited) browser.Kill();
                browser.WaitForExit(5000);
            }
            catch (Exception)
            {
                // Already gone.
            }
        }
        for (int i = 0; i < 10 && Directory.Exists(home); i++)
        {
            try
            {
                Directory.Delete(home, true);
            }
            catch (Exception)
            {
                Thread.Sleep(500); // the browser's helpers are still letting go of their files
            }
        }
        Console.WriteLine((ok ? "Self-test passed: " : "Self-test failed: ") + verdict + ".");
        return ok ? 0 : 1;
    }
}
