import type { CallerDef, CallerId } from './types';

/**
 * People who come to the Hall wanting an answer. They wait outside until you've time for them, and go away with the last
 * answer if you never do.
 *
 * Marks and goods are what they'd come to in a colony of ten, and grow with yours. Whatever an answer costs, or does that can
 * be counted, is written on its button from the figures here, so `text` never says so. `says` is what there is to say about it
 * afterwards. {who} is one of your settlers.
 */
export const CALLERS: Record<CallerId, CallerDef> = {
  // --- Anybody, any time ------------------------------------------------------------------------------------------------
  landlord: {
    id: 'landlord', name: 'The last landlord', weight: 0, once: true, waits: 6,
    text: 'He had this island before you did. He’s come back for his boots, he says, and he keeps looking at the floor.',
    choices: [
      { label: 'Buy him a drink', text: 'And ask what’s under it.', pays: { marks: 10 }, then: { goods: { tools: 4, cloth: 1 }, says: 'It was a box, and he’d forgotten the half of it: tools, a good coat, and a letter from the Crown that he said not to open.' } },
      {
        label: 'Take up the floor yourself', text: 'It’s your floor.', then: { marks: 70, says: 'There was a purse under the third board. There’s also a hole in the Hall now, but it’s by the filing.' },
        risk: { odds: 0.5, or: { mood: -3, says: 'There was nothing under it but the ground. Everybody’s been in to look at the hole.' } },
      },
      { label: 'Give him his boots', text: 'He’ll tell people you were decent about it.', then: { standing: 4, says: 'He went off happy, and he’s told everybody at court about the boots. There’s a draught under your desk.' } },
    ],
  },
  bard: {
    id: 'bard', name: 'A bard', weight: 3, when: [{ settlers: 10 }], waits: 5,
    text: 'He’s written a song about you. It has forty verses, and he’d like to know whether you want them to be kind.',
    choices: [
      { label: 'Pay for kind ones', text: 'It’s cheaper than being taller.', pays: { marks: 30 }, then: { standing: 3, starts: 'ballad', says: 'They’re singing it in the fields. You’re taller in it.' } },
      {
        label: 'Tell him to be honest', text: 'It’s an island. They know you already.', then: { starts: 'ballad', says: 'It’s rude about the Baron and very good about the bread. By Friday, everybody had it by heart.' },
        risk: { odds: 0.5, or: { standing: -4, mood: 3, says: 'Verse nineteen is about your knees. They sing that one twice.' } },
      },
      { label: 'Have the herald look it over', text: 'He has views on metre.', needs: { officer: 'herald' }, then: { standing: 6, starts: 'ballad', says: 'It’s down to twelve verses, it scans, and it’s being sung at court.' } },
      { label: 'Send him to Ashby Fen', text: 'They’ve nothing else to do.', then: { says: 'He’s gone. You can still hear him if the wind’s right.' } },
    ],
  },
  pardoner: {
    id: 'pardoner', name: 'A pardoner, with a box', weight: 3, when: [{ settlers: 12 }], waits: 5,
    text: 'It’s the big toe of St Osric. It comes with a certificate, and the certificate is excellent.',
    choices: [
      {
        label: 'Buy the toe', text: 'People walk for miles to look at one, if it’s real.', pays: { marks: 45 }, then: { starts: 'pilgrims', says: 'They’ve come from three towns to see it. They’ve also bought lunch.' },
        risk: { odds: 0.6, or: { favour: { abbess: -1 }, says: 'St Osric was buried in his boots, says the Abbess, with both toes in them. You own a toe.' } },
      },
      { label: 'Tell the Abbess', text: 'People were looking forward to the toe.', then: { favour: { abbess: 2 }, mood: -3, says: 'She’s taken it as evidence. She’s taken him as well.' } },
      { label: 'Say you’ve ten already', text: 'He’ll check, but not at once.', then: { says: 'He counted your boots, blessed you at half price, and went.' } },
    ],
  },
  alchemist: {
    id: 'alchemist', name: 'An alchemist', weight: 3, when: [{ rank: 1 }], waits: 5,
    text: 'She can turn firewood into gold, or very nearly. What she’s short of is the firewood.',
    choices: [
      {
        label: 'Give her the firewood', text: 'Most of it turns into smoke. It’s the rest that people talk about.', pays: { goods: { firewood: 16 } },
        then: { marks: 130, says: 'It isn’t gold, but the Goldsmiths have looked at it and stopped asking questions.' },
        risk: { odds: 0.35, or: { starts: 'smoke', says: 'It’s ash. It’s very good ash. The smoke has settled in, and so have the coughs.' } },
      },
      { label: 'Buy her recipe for blue', text: 'She thinks nothing of it. She found it in a boot.', needs: { built: 'weaver' }, pays: { marks: 35 }, then: { starts: 'blue', says: 'The cloth comes out the colour of the sea in a story. Merrowport wants to know who’s dead, and where to buy it.' } },
      { label: 'Point her away from the thatch', text: 'It’s dry, and it’s all you have.', then: { says: 'She’s gone, and she took the smell with her. Most of it.' } },
    ],
  },
  wreck: {
    id: 'wreck', name: 'A fisherman, out of breath', weight: 3, when: [{ built: 'fishery' }], waits: 3,
    text: 'There’s a ship on the rocks with nobody aboard. It’s carrying cloth and ale, he says, and nobody’s asked about it yet.',
    choices: [
      {
        label: 'Carry it home quietly', text: 'It’s nobody’s until somebody asks.', then: { goods: { cloth: 4, ale: 12 }, says: 'By morning it was a ship with nothing in it either.' },
        risk: { odds: 0.6, or: { goods: { cloth: 2, ale: 6 }, favour: { harbour: -2 }, standing: -4, says: 'The Harbourmaster has asked. He described the cloth, and looked at your coat.' } },
      },
      { label: 'Tell the Harbourmaster', text: 'He likes to be told.', then: { marks: 20, favour: { harbour: 2 }, says: 'He’s sent a small reward, and a form about the reward.' } },
      { label: 'Break it up for the timber', text: 'It’s only a ship if it floats.', then: { goods: { timber: 18, firewood: 12 }, says: 'It took two days. Half the village has a bed with a porthole.' } },
    ],
  },
  spokesman: {
    id: 'spokesman', name: '{who}, with a list', weight: 3, when: [{ settlers: 18 }], waits: 4,
    text: 'The hands have picked {who} to speak for them. It’s a list of what they want, and it says “more”.',
    choices: [
      { label: 'Give them some', text: 'It’s hard to argue with the drafting.', pays: { marks: 45 }, then: { mood: 9, says: '{who} read it back to them as “more, thank you”, which wasn’t on the list.' } },
      {
        label: 'Promise to think about it', text: 'You’ve been promised that yourself, by the Crown.', then: { mood: 5, says: 'They’ve decided that’s a yes, and they’re very pleased with it.' },
        risk: { odds: 0.5, or: { starts: 'goslow', says: 'They’re thinking about it as well. They’re doing it at work, slowly.' } },
      },
      { label: 'Send the almoner out to them', text: 'He listens for a living.', needs: { officer: 'almoner' }, then: { mood: 9, says: 'He listened until they’d finished, and then for a bit longer. Everybody went home.' } },
      { label: 'Say no', text: 'The Crown likes a landlord with a backbone.', then: { standing: 4, starts: 'goslow', says: 'They’ve gone back to work, and are now doing exactly as much as they’re paid for.' } },
    ],
  },
  census: {
    id: 'census', name: 'A clerk from the Exchequer', weight: 3, when: [{ settlers: 14 }], waits: 4,
    text: 'He’s here to count everybody, so that the dues come out right. So far he’s counted himself, and put you down as two.',
    choices: [
      {
        label: 'Send half of them up the hill', text: 'With sandwiches.', then: { starts: 'undercount', says: 'He makes it eleven people and a great many chimneys.' },
        risk: { odds: 0.6, or: { marks: -30, standing: -6, says: 'He went up the hill as well, for the view.' } },
      },
      { label: 'Leave him with your own clerk', text: 'They were at school together.', needs: { officer: 'clerk' }, then: { standing: 2, starts: 'undercount', says: 'They were in there until dusk. There was laughing.' } },
      { label: 'Let him count', text: 'It’s a small island. He’ll find them.', then: { standing: 4, favour: { exchequer: 1 }, says: 'There were exactly as many as you’d told him. He found that very suspicious.' } },
    ],
  },
  tinkers: {
    id: 'tinkers', name: 'Three families of tinkers', weight: 3, when: [{ settlers: 9 }], waits: 4,
    text: 'They’d like the use of the meadow for a week. They mend things, they say, and they find things.',
    choices: [
      {
        label: 'Let them stay', text: 'Everything here leaks.', then: { goods: { tools: 3 }, mood: 4, says: 'Everything that leaked has been mended. So has one thing that was meant to.' },
        risk: { odds: 0.7, or: { goods: { cloth: -2, ale: -4 }, mood: 2, says: 'They’ve gone. They found several things.' } },
      },
      { label: 'Buy what’s on the cart', text: 'Some of it looks familiar.', pays: { marks: 40 }, then: { goods: { tools: 4 }, says: 'You’ve a good set of tools for the money. One’s got your name on it.' } },
      { label: 'Not this week', text: 'They’ve heard that before. They’ve heard it here.', then: { mood: -2, says: 'They’ve gone on to Wether Down. Your pans leak, and they knew it.' } },
    ],
  },
  pot: {
    id: 'pot', name: '{who}, with a pot', weight: 3, when: [{ settlers: 10 }], waits: 4,
    text: '{who} was digging a drain, and hit a pot of old money. By law, it’s the King’s. By luck, he doesn’t know.',
    choices: [
      {
        label: 'Put it in the treasury', text: 'It spends like any other, once you’ve got the earth off.', then: { marks: 90, says: 'It went in with the rest, and by Tuesday you couldn’t tell which was which.' },
        risk: { odds: 0.65, or: { standing: -7, says: 'Somebody told somebody. The King has it now, and he’d like to know about the drain.' } },
      },
      { label: 'Send it to the King', text: 'He keeps a list of people who send him things.', then: { standing: 6, says: 'He’s kept the money and sent back the pot, which he says is charming.' } },
      { label: 'Let {who} keep it', text: 'It was their drain.', then: { mood: 8, says: '{who} has bought everybody a drink, and the scarecrow a hat.' } },
    ],
  },
  players: {
    id: 'players', name: 'A company of players', weight: 3, when: [{ settlers: 12 }], waits: 4,
    text: 'They’re doing Noah’s Flood tonight, in the square. They’ve brought the animals. What they haven’t got is an ark.',
    choices: [
      { label: 'Give them the timber', text: 'They say they’ll bring it back.', pays: { goods: { timber: 14 } }, then: { mood: 11, says: 'It floated. That wasn’t in the script, and it’s still out on the mere.' } },
      { label: 'Suggest one with fewer planks', text: 'There’s Adam and Eve.', then: { mood: 4, favour: { abbess: -1 }, says: 'They did Adam and Eve. It was a cold night, and people felt for them. The Abbess has written.' } },
      { label: 'No plays', text: 'It’s a working square.', then: { mood: -3, says: 'They did it in Ashby Fen. Everybody walked over to see it, and walked back late.' } },
    ],
  },
  couple: {
    id: 'couple', name: '{who}, holding somebody’s hand', weight: 3, when: [{ settlers: 12 }], waits: 6,
    text: '{who} is getting married, and would like the day off for it. They’d like everybody else to have it as well.',
    choices: [
      { label: 'Give them a feast', text: 'You only get married once, or you try to.', pays: { goods: { ale: 8, bread: 8 } }, then: { mood: 14, starts: 'holiday', says: 'Everybody danced. There’s a new dent in the Hall, at about head height.' } },
      { label: 'Give them the day', text: 'They’ll bring their own ale.', then: { mood: 6, starts: 'holiday', says: 'It was a very quiet wedding, until about noon.' } },
      { label: 'Point out that evenings are free', text: 'So are you, as it happens.', then: { mood: -4, says: 'They were married at nine at night, in the rain. They say it was lovely. They say it quite often.' } },
    ],
  },
  comet: {
    id: 'comet', name: 'Brother Wilfrid, looking up', weight: 2, when: [{ settlers: 10 }], once: true, waits: 3,
    text: 'There’s a comet. He says it means something, and that he could find out what for the price of the candles.',
    choices: [
      { label: 'Buy the candles', text: 'People aren’t sleeping.', pays: { marks: 20 }, then: { mood: 6, says: 'It means a good year, for anybody who bought candles.' } },
      {
        label: 'Tell the King it’s for him', text: 'It’s got to be for somebody.', then: { standing: 6, says: 'He agrees that it’s his. He’d like another.' },
        risk: { odds: 0.6, or: { standing: -4, says: 'Somebody’s told him that it means the end of a king. He’s asked who said it was his.' } },
      },
      { label: 'Have it explained in class', text: 'It’s a ball of dirty ice, she says.', needs: { officer: 'teacher' }, then: { mood: 3, starts: 'philosophy', says: 'The children are furious. They’ve all drawn it, and they’ve started asking about the moon.' } },
      { label: 'Say it’s a star with a cold', text: 'It’ll pass.', then: { mood: -4, says: 'That’s what frightened them.' } },
    ],
  },
  map: {
    id: 'map', name: 'An old woman with a map', weight: 3, when: [{ count: 'deeds', n: 1 }], waits: 4,
    text: 'It’s a map of your island. It has rather more island on it than you do. It also has a dragon on it, twice.',
    choices: [
      {
        label: 'Buy it', text: 'The lease was drawn up by somebody who’d never been here.', pays: { marks: 25 }, then: { land: 1, says: 'There it was, behind some trees. The lease had missed it. There’s no dragon, or not at the moment.' },
        risk: { odds: 0.6, or: { says: 'It’s a map of Cragfast. The dragon is Cragfast.' } },
      },
      { label: 'Ask why there are two dragons', text: 'She’s been hoping somebody would.', then: { mood: 3, says: 'It’s the same one, she says. It moved while she was drawing it.' } },
    ],
  },
  philosopher: {
    id: 'philosopher', name: 'A philosopher', weight: 2, when: [{ settlers: 16 }], waits: 5,
    text: 'He’ll live here for nothing, he says, and think. He’s already started. He’d want feeding.',
    choices: [
      { label: 'Let him think', text: 'Somebody ought to.', pays: { goods: { bread: 10 } }, then: { starts: 'philosophy', says: 'He walks about at work asking people why. Some of them have begun to know.' } },
      { label: 'Ask him what the point is', text: 'It’s a fair question.', then: { mood: 2, says: 'He said that was the best one he’d heard all year, and left at once to work on it.' } },
    ],
  },
  barber: {
    id: 'barber', name: 'A barber', weight: 2, when: [{ settlers: 12 }], waits: 4,
    text: 'He cuts hair, pulls teeth and lets blood. He does all three with the same face, and mostly with the same knife.',
    choices: [
      {
        label: 'Let him set up', text: 'He says it’s good for you.', pays: { marks: 20 }, then: { starts: 'barber', says: 'People feel much better, or say so while he’s near.' },
        risk: { odds: 0.65, or: { ill: 2, mood: -3, says: 'He let rather a lot of it. The ones lying down were customers, and he’s gone to Ashby Fen.' } },
      },
      { label: 'Have the herbalist watch him', text: 'She’ll boil the knife. She may boil him.', needs: { officer: 'herbalist' }, then: { starts: 'barber', mood: 3, says: 'She boiled the knife, held the bucket, and corrected his Latin. He’s asked if she’d marry him.' } },
      { label: 'Just the hair', text: 'It’s been a long winter, whatever time of year it is.', then: { mood: 3, says: 'Everybody has the same haircut. It’s the only one he knows.' } },
    ],
  },
  glazier: {
    id: 'glazier', name: 'A glazier', weight: 2, when: [{ settlers: 16 }], once: true, waits: 5,
    text: 'He sells windows. You can see through them, which is more than can be said for him.',
    choices: [
      { label: 'Windows all round', text: 'One for every home.', pays: { marks: 70 }, then: { starts: 'windows', says: 'People have started looking out of them. Then they noticed people looking in, and started washing.' } },
      { label: 'One, for the Hall', text: 'You could see the whole yard from your desk.', pays: { marks: 15 }, then: { standing: 3, says: 'You can see the whole yard from your desk. So can the yard.' } },
      { label: 'Not today', text: 'There’s the door. People look through that.', then: { says: 'He held one up on his way out, to show you what you were missing. It was him, waving.' } },
    ],
  },
  almanac: {
    id: 'almanac', name: 'A man with an almanac', weight: 3, when: [{ season: 2 }], waits: 4,
    text: 'He knows what’s coming, he says, and to the day. He’d like to be paid before it does.',
    choices: [
      { label: 'Buy one', text: 'He’s drawn little pictures.', pays: { marks: 30 }, then: { starts: 'almanac', says: 'It says to expect frost, fire or a wedding, and gives the dates.' } },
      { label: 'Ask him about this afternoon', text: 'It’s only fair.', then: { says: 'He looked it up, went a funny colour, and left by the back.' } },
    ],
  },
  archery: {
    id: 'archery', name: 'The Castellan’s sergeant', weight: 2, when: [{ rank: 1 }], waits: 5,
    text: 'Everybody’s to practise with the bow on Sundays, by order. The Castellan would like to know how that’s going.',
    choices: [
      { label: 'Start on Sunday', text: 'Bandits hate it when people practise.', then: { favour: { castellan: 2 }, starts: 'drill', says: 'So far they’ve hit the target, the tavern, and the Baron’s best duck.' } },
      {
        label: 'Say it’s going very well', text: 'It could be. Nobody’s looked.', then: { favour: { castellan: 1 }, standing: 2, says: 'He’s written that down. He’d like to be able to write that down everywhere.' },
        risk: { odds: 0.5, or: { favour: { castellan: -2 }, standing: -3, says: 'He asked to be shown. It took a while to find the bow.' } },
      },
      { label: 'Say Sundays are for sleeping', text: 'It’s in the Bible, more or less.', then: { favour: { castellan: -1 }, says: 'He’s put you down as “asleep”.' } },
    ],
  },
  smuggler: {
    id: 'smuggler', name: 'A man who isn’t here', weight: 3, when: [{ rank: 1 }], waits: 3,
    text: 'He’d like to borrow the beach, on nights without a moon. He wouldn’t be there, and neither would you.',
    choices: [
      {
        label: 'Lend him the beach', text: 'You sleep very well. Everybody says so.', then: { marks: 70, says: 'It was a quiet night. It was quiet for everybody on the beach as well.' },
        risk: { odds: 0.65, or: { favour: { exchequer: -2 }, standing: -5, says: 'The Exchequer had borrowed the beach as well, as it turns out. It was quite crowded.' } },
      },
      { label: 'Tell the Exchequer', text: 'They’ve a special hat for it.', then: { favour: { exchequer: 2, harbour: -1 }, standing: 2, says: 'They caught him, two boats and a cousin of the Harbourmaster. They wore the hat.' } },
      { label: 'Agree that he isn’t here', text: 'It’s easily said.', then: { goods: { ale: 6 }, says: 'He never was. He’s left a small barrel where you weren’t looking.' } },
    ],
  },
  basket: {
    id: 'basket', name: 'Nobody, and a basket', weight: 2, when: [{ settlers: 16 }], once: true, waits: 3,
    text: 'There’s a baby on the step. There’s a note as well, addressed to the landlord. It says “sorry”.',
    choices: [
      { label: 'Bring it up at the Hall', text: 'There’s a drawer it would fit in.', pays: { marks: 25 }, then: { mood: 8, later: { who: 'mother', days: 100 }, says: 'It’s called Step, after the step. It sleeps in the drawer marked Pending.' } },
      { label: 'Take it to the Abbess', text: 'The sisters are used to it.', then: { favour: { abbess: 2 }, says: 'The sisters have it. It’s already louder than Matins.' } },
    ],
  },
  mother: {
    id: 'mother', name: 'A lady in a very good coat', weight: 0, waits: 5,
    text: 'She’s come about a basket. It would be two years ago now. She’d just like to see how it turned out.',
    choices: [
      { label: 'Fetch Step', text: 'They’ve the same ears.', then: { marks: 160, standing: 8, says: 'They went home together, by way of every puddle. She’s a countess. She’s left something for the drawer.' } },
      { label: 'Say Step lives here', text: 'You’ve got quite used to the noise.', then: { mood: 15, favour: { abbess: 1 }, says: 'She watched from the gate for a long time, and said yes, she could see that. A rocking horse has come. The mule hates it.' } },
    ],
  },

  // --- Trades -----------------------------------------------------------------------------------------------------------
  miller: {
    id: 'miller', name: '{who}, rather pale', weight: 3, when: [{ built: 'mill' }], waits: 5,
    text: 'There’s a ghost in the mill, says {who}. It isn’t a frightening one. It comes at night, and corrects the weights.',
    choices: [
      { label: 'Let it work nights', text: 'It hasn’t asked for wages.', then: { starts: 'ghost', says: 'There’s a third as much flour again every morning. Nobody will go in after dark, or say why.' } },
      { label: 'Have it blessed', text: 'The Abbess does a rate for mills.', pays: { marks: 20 }, then: { favour: { abbess: 2 }, says: 'It’s gone. People have begun making mistakes with the weights again, and they miss it.' } },
      {
        label: 'Say it’s an owl', text: 'It’s generally an owl.', then: { mood: 3, says: 'It was an owl. It can’t count, but nobody had liked to say so.' },
        risk: { odds: 0.5, or: { starts: 'sleepless', says: 'It isn’t an owl. The owl has moved out, and is sleeping at the Hall.' } },
      },
    ],
  },
  ram: {
    id: 'ram', name: 'A man with a ram', weight: 3, when: [{ built: 'sheepfold' }], waits: 4,
    text: 'The ram is called Magnificence. He’s won three ribbons, and he knows which shelf they’re on.',
    choices: [
      { label: 'Buy him', text: 'He’ll want his own field, and to be told about it.', pays: { marks: 65 }, then: { starts: 'ram', says: 'He’s met the flock. He’d been hoping for more of a crowd.' } },
      {
        label: 'Hire him for the weekend', text: 'It’s generally enough.', pays: { marks: 25 }, then: { starts: 'ram', says: 'It was a good weekend. He’s left a ribbon.' },
        risk: { odds: 0.45, or: { says: 'He didn’t care for the hill. He spent it looking at himself in the trough.' } },
      },
      { label: 'Let the reeve do the talking', text: 'She knew his mother.', needs: { officer: 'reeve' }, pays: { marks: 20 }, then: { starts: 'ram', says: 'She walked round him once, said nothing, and got him for a third of the money.' } },
      { label: 'Just admire him', text: 'He’s expecting it.', then: { mood: 2, says: 'He took it as read.' } },
    ],
  },
  seedsman: {
    id: 'seedsman', name: 'A seed merchant', weight: 4, when: [{ built: 'farm' }], seasons: [0], waits: 4,
    text: 'He’s got a new sort of wheat. It’s shorter than the old sort, and very sure of itself.',
    choices: [
      {
        label: 'Sow it everywhere', text: 'It’s this or the usual.', pays: { marks: 30 }, then: { starts: 'newwheat', says: 'It’s up, it’s short, and there’s a great deal of it.' },
        risk: { odds: 0.65, or: { starts: 'thistles', says: 'It’s thistles. They’re short, and very sure of themselves.' } },
      },
      { label: 'Ask the reeve to bite one', text: 'She can tell.', needs: { officer: 'reeve' }, pays: { marks: 30 }, then: { starts: 'newwheat', says: 'She bit one, spat, and pointed at the other sack. It’s coming up beautifully.' } },
      { label: 'Stick with the old sort', text: 'You know where you are with it. It’s a field.', then: { says: 'He’ll be back, he says, when you’re hungry.' } },
    ],
  },
  rats: {
    id: 'rats', name: '{who}, on a chair', weight: 3, when: [{ built: 'storehouse' }], waits: 3,
    text: 'Something’s been living in the grain. It’s had children there, and they’ve all done well for themselves.',
    choices: [
      { label: 'Buy some cats', text: 'It’s the usual thing.', pays: { marks: 25 }, then: { says: 'There aren’t any rats now. There are a lot of cats.' } },
      { label: 'Call the ratcatcher', text: 'He’s downstairs. He’s been hoping.', needs: { officer: 'ratcatcher' }, then: { mood: 4, says: 'He was in there for an hour, with a pipe. Nobody’s to ask, but he’s in a very good mood.' } },
      { label: 'Share', text: 'There’s plenty, today.', then: { goods: { grain: -20, bread: -8, flour: -10 }, says: 'They’ve moved out. There was nothing left to stay for.' } },
    ],
  },
  bear: {
    id: 'bear', name: 'A bear', weight: 3, when: [{ stock: 'bread', n: 15 }], seasons: [2, 3], waits: 2,
    text: 'There’s a bear in the stores. It’s had the pies, and now it’s asleep across the door.',
    choices: [
      {
        label: 'Wake it up', text: 'Somebody will have to.', then: { mood: 8, says: 'It left by the window. There wasn’t a window. People are still telling each other about it.' },
        risk: { odds: 0.55, or: { ill: 2, goods: { bread: -8 }, says: 'It woke up. It’s gone, and so’s the door. Whoever knocked is in bed with their boots on.' } },
      },
      { label: 'Sell tickets', text: 'It’s asleep. It’ll never know.', needs: { built: 'market' }, then: { marks: 40, goods: { bread: -12, fish: -10 }, says: 'People came from all over. Nobody asked the bear, who’s had a very good week.' } },
      { label: 'Send for the marshal', text: 'He has a way with bears. He has a scar about it.', needs: { officer: 'marshal' }, then: { mood: 8, favour: { castellan: 1 }, says: 'They looked at each other for some time. The bear blinked.' } },
      { label: 'Wait until it’s finished', text: 'It can’t eat for ever.', then: { goods: { bread: -12, fish: -10 }, says: 'It finished on Tuesday. It was very thorough.' } },
    ],
  },
  shipwright: {
    id: 'shipwright', name: 'A shipwright, in a hurry', weight: 3, when: [{ stock: 'timber', n: 45 }], waits: 2,
    text: 'She’ll give a very good price for timber tonight. She won’t be here tomorrow, and she’d rather not say why.',
    choices: [
      { label: 'Sell her the timber', text: 'You weren’t doing anything with it.', pays: { goods: { timber: 28 } }, then: { marks: 125, says: 'It was a ship by Thursday. It was even pointing the right way.' } },
      {
        label: 'Ask for a little more', text: 'She did say a hurry.', pays: { goods: { timber: 28 } }, then: { marks: 185, says: 'She paid it. She said something about you to the mule, and it agreed with her.' },
        risk: { odds: 0.5, or: { goods: { timber: 28 }, says: 'She’s bought it in Cragfast, and sent yours back. She didn’t say goodbye.' } },
      },
      { label: 'You need it yourself', text: 'There’s always something to build.', then: { says: 'She’s gone down to the beach, to look at it in a certain way.' } },
    ],
  },
  well: {
    id: 'well', name: '{who}, with a bucket', weight: 3, when: [{ built: 'well' }], waits: 3,
    text: 'There’s something the matter with the well. It’s the smell, mostly, and the way nobody will say what fell in.',
    choices: [
      { label: 'Have it dug out', text: 'It’ll be a hat.', pays: { marks: 25 }, then: { says: 'It was a hat. Nobody’s come for it.' } },
      { label: 'Ask the herbalist', text: 'She’s already got her sleeves up.', needs: { officer: 'herbalist' }, then: { mood: 3, says: 'She tasted it, named it, and put something in. It’s the best water on the island now.' } },
      { label: 'Drink ale until it clears', text: 'It’s safer. Everybody says so.', pays: { goods: { ale: 12 } }, then: { mood: 6, starts: 'holiday', says: 'Nobody was ill, and nobody was a great deal of use.' } },
      { label: 'Leave it to settle', text: 'Things do.', then: { says: 'It settled. Nobody’s looked at what.' }, risk: { odds: 0.35, or: { starts: 'foulwater', says: 'It hasn’t settled.' } } },
    ],
  },
  guild: {
    id: 'guild', name: 'A delegation from the guild', weight: 3, when: [{ count: 'stalls', n: 1 }], waits: 5,
    text: 'They’ve paid for their stall, and they like it. What they don’t like is anybody else having one.',
    choices: [
      { label: 'Let them have the square', text: 'For a consideration.', then: { marks: 80, starts: 'closedshop', says: 'It’s very quiet out there. That’s how you can tell it’s working, they say.' } },
      { label: 'Let the chapman sort them out', text: 'He owes most of them lunch.', needs: { officer: 'chapman' }, then: { marks: 35, says: 'He’s sold each of them the other’s stall. They’re delighted.' } },
      {
        label: 'Explain what a market is', text: 'Slowly.', then: { mood: 3, says: 'They’d always wondered.' },
        risk: { odds: 0.65, or: { starts: 'closedshop', says: 'They’ve taken it badly. They’ve taken it out into the square, and are standing round it.' } },
      },
    ],
  },
  knight: {
    id: 'knight', name: 'A knight, on foot', weight: 3, when: [{ built: 'yard' }], waits: 4,
    text: 'He’s lost a bet, and he’s selling the horse. He’d sooner not talk about the armour either.',
    choices: [
      { label: 'Buy the horse', text: 'It’s used to better, but so’s he.', pays: { marks: 55 }, then: { starts: 'horse', says: 'It’s been introduced to the mule. The mule isn’t speaking to anybody.' } },
      { label: 'Buy the armour', text: 'It’s mostly iron.', pays: { marks: 35 }, then: { goods: { tools: 4 }, says: 'It’s made some very good hinges. The kitchen door looks ready for anything.' } },
      { label: 'Give him a lift home', text: 'He knows the Castellan. He owes him, in fact.', then: { favour: { castellan: 2 }, says: 'He rode the whole way on the mule, waving. The Castellan has written to thank you, and to ask if it’s true.' } },
    ],
  },
  beekeeper: {
    id: 'beekeeper', name: 'A beekeeper', weight: 3, when: [{ built: 'farm' }], seasons: [0, 1], waits: 4,
    text: 'Her bees are looking for somewhere new. She’s asked them, and they say here.',
    choices: [
      { label: 'Make room for them', text: 'They’ll want the good wall.', pays: { marks: 20 }, then: { starts: 'bees', says: 'There’s honey, there’s clover, and nobody sits on the wall any more.' } },
      { label: 'Not near the Hall', text: 'You’ve just got the chair right.', then: { says: 'She told the bees. They took it quite well.' } },
    ],
  },
  pepper: {
    id: 'pepper', name: 'A man with one sack', weight: 2, when: [{ built: 'market' }], once: true, waits: 4,
    text: 'It’s pepper. Nobody here knows what it’s for, but it costs more than the mule, so it must be good.',
    choices: [
      { label: 'Buy the sack, to sell on', text: 'Somebody will know what it’s for.', pays: { marks: 60 }, then: { later: { who: 'spice', days: 16 }, says: 'It’s in the strongroom. Everybody’s been in to have a look, and come out sneezing.' } },
      { label: 'Buy a pinch', text: 'For science.', pays: { marks: 10 }, then: { mood: 5, says: 'Everybody’s had some. Nobody’s been able to speak since. They want more.' } },
      { label: 'Decline', text: 'You’ve got salt.', then: { says: 'He’s gone to Merrowport, where they put it on eggs.' } },
    ],
  },
  spice: {
    id: 'spice', name: 'A spice merchant', weight: 0, waits: 5, silence: 0,
    text: 'He’s come from Merrowport about the pepper. He’s trying to look as though he’s come about something else.',
    choices: [
      { label: 'Take what he offers', text: 'It’s still more than the mule.', then: { marks: 105, says: 'He counted it out quite fast, and asked whether you’d any more.' } },
      {
        label: 'Show him the door, slowly', text: 'He keeps looking at the strongroom.', then: { marks: 180, says: 'He came back twice. The second time he was running.' },
        risk: { odds: 0.55, or: { marks: 35, says: 'The pepper ship’s come in. There are forty sacks of it on the quay, and people are gritting the steps with it.' } },
      },
    ],
  },

  // --- People who matter ------------------------------------------------------------------------------------------------
  hedge: {
    id: 'hedge', name: 'The Baron’s agent', weight: 3, when: [{ count: 'deeds', n: 2 }], waits: 5,
    text: 'One’s grandfather’s hedge has moved, says the Baron. It’s gone about forty yards, and it’s taken a field with it.',
    choices: [
      { label: 'Say sorry, with money', text: 'It’s cheaper than a field.', pays: { marks: 40 }, then: { favour: { baron: 2 }, says: 'One is gratified. One has bought a hat with it.' } },
      {
        label: 'Go to law', text: 'The judge will want to walk the hedge.', pays: { marks: 30 }, then: { land: 1, favour: { baron: -1 }, says: 'The judge walked it, got wet, and gave you a field. It’s not even the same field.' },
        risk: { odds: 0.5, or: { marks: -35, favour: { baron: -1 }, says: 'The judge is his cousin. They have the same hat.' } },
      },
      { label: 'Say that hedges do that', text: 'They’re alive, after all.', then: { favour: { baron: -2 }, says: 'One is not amused. One has written it down.' } },
    ],
  },
  monk: {
    id: 'monk', name: 'A monk, running', weight: 3, when: [{ settlers: 12 }, { not: { officer: 'clerk' } }], once: true, waits: 3,
    text: 'It’s Brother Anselm. He’s left the Abbey. He can read, write and keep accounts, and he’d rather not discuss it.',
    choices: [
      { label: 'Give him a seat at the Hall', text: 'You could do with somebody who can add.', needs: { seat: true }, then: { hires: 'clerk', favour: { abbess: -2 }, says: 'He’s behind the third pillar, with the books. If anybody from the Abbey calls, he’s a coat.' } },
      { label: 'Find him a bed', text: 'He says he can dig.', then: { settlers: 1, favour: { abbess: -1 }, says: 'He’s got a bed and a new name. It’s the old one, said more quietly.' } },
      { label: 'Walk him home', text: 'They’ll have kept his supper.', then: { favour: { abbess: 3 }, says: 'The Abbess has him back. He’s doing the stairs until Easter.' } },
    ],
  },
  surveyor: {
    id: 'surveyor', name: 'The King’s surveyor', weight: 3, when: [{ rank: 1 }], once: true, waits: 6,
    text: 'The King’s having a new road. It could go by Ashby Fen, or it could come past you. He hasn’t been bribed yet today.',
    choices: [
      { label: 'Have it come past here', text: 'Other people’s caravans would find it as well.', pays: { marks: 85 }, then: { starts: 'kingsroad', says: 'It’s straight, it’s dry, and by some accident it goes right past the market.' } },
      { label: 'Ask what else he measures', text: 'He has a very long chain.', pays: { marks: 30 }, then: { land: 1, says: 'He’s gone round the edge again, more generously. It turns out there’s a bit extra.' } },
      { label: 'Let Ashby Fen have it', text: 'They’ll only sink it.', then: { says: 'Ashby Fen has a road. It goes in at one end of the fen, and it hasn’t come out.' } },
    ],
  },
  bishop: {
    id: 'bishop', name: 'The Bishop’s chaplain', weight: 3, when: [{ rank: 1 }], waits: 5,
    text: 'The Bishop’s coming to stay, with forty others. He eats very simply, says the chaplain, but a great deal of it.',
    choices: [
      { label: 'Do it properly', text: 'There’ll be speeches.', pays: { goods: { bread: 12, fish: 10, ale: 8 } }, then: { standing: 7, favour: { abbess: 1 }, says: 'He blessed everybody, including the ones who’d been asleep.' } },
      { label: 'Let the cook loose', text: 'She’s been waiting for a bishop.', needs: { officer: 'cook' }, pays: { goods: { bread: 6 } }, then: { standing: 8, favour: { abbess: 2 }, says: 'She did it all with one goose and some nerve. He’s asked for the recipe. She’s told him it’s a secret, and it is.' } },
      { label: 'Do it plainly', text: 'It’s good for the soul.', pays: { goods: { bread: 8 } }, then: { standing: 2, says: 'He said that it was very honest bread. He said it twice.' } },
      { label: 'Be out', text: 'It’s a big island, if you walk slowly.', then: { standing: -5, says: 'He sat in the Hall for an hour, and left a note. It’s in Latin, and it’s short.' } },
    ],
  },
  deserters: {
    id: 'deserters', name: 'Four soldiers, out of uniform', weight: 3, when: [{ season: 4 }], waits: 3,
    text: 'They’ve finished with the war early. They’d like honest work, and somewhere to put four helmets.',
    choices: [
      { label: 'Take them on', text: 'They’re good at digging. They’ve had practice.', then: { settlers: 4, standing: -4, favour: { castellan: -2 }, says: 'They’ve settled in. The helmets make very good buckets.' } },
      { label: 'Give them to the marshal', text: 'He’ll recognise them. He’ll say he doesn’t.', needs: { officer: 'marshal' }, then: { starts: 'drill', mood: 3, says: 'They’re on the road at night now, looking for people like themselves.' } },
      { label: 'Send word to the Castellan', text: 'He’s been a bit short.', then: { standing: 3, favour: { castellan: 2 }, mood: -5, says: 'He sent for them, and thanked you. People stood at their doors and watched them go.' } },
      { label: 'See nothing', text: 'It’s a dark evening.', then: { goods: { bread: -6 }, mood: 3, says: 'You saw nothing. It had a second helping.' } },
    ],
  },
  travellers: {
    id: 'travellers', name: 'Nine people and a goose', weight: 5, when: [{ settlers: 10 }], seasons: [3], waits: 2,
    text: 'The road’s gone under the snow. They’d like to stay until it comes back. The goose is with them, and isn’t for supper.',
    choices: [
      { label: 'Put them up', text: 'There’s room, if everybody breathes in.', pays: { goods: { firewood: 12, bread: 9 } }, then: { mood: 6, settlers: 1, says: 'They sang every night. The goose knew the tune. One of them liked it so much that they’re staying.' } },
      { label: 'Put them up, and charge', text: 'It’s an inn if you charge.', pays: { goods: { firewood: 12, bread: 9 } }, then: { marks: 65, says: 'They paid. They’ve told people what they paid, and people have asked if it’s true about the goose.' } },
      { label: 'Point at where the road was', text: 'It’ll be under there somewhere.', then: { mood: -7, says: 'They found it in the end. The goose went last, and looked back.' } },
    ],
  },
  birthday: {
    id: 'birthday', name: 'A royal messenger', weight: 3, when: [{ season: 4 }], waits: 6,
    text: 'The King’s going to be fifty, again. He wants no presents. He’s sent round a list of who gave him what last time.',
    choices: [
      { label: 'Send him some cloth', text: 'He’s difficult to buy for.', pays: { goods: { cloth: 3 } }, then: { standing: 7, says: 'He’s had it made up as a coat, for a horse. You’re on the good list.' } },
      { label: 'Send him some ale', text: 'He’ll share it.', pays: { goods: { ale: 10 } }, then: { standing: 4, says: 'He shared it with the horse.' } },
      { label: 'Take him at his word', text: 'He did say.', then: { standing: -5, says: 'You’re on the list.' } },
    ],
  },
  refugees: {
    id: 'refugees', name: 'Five people, and what they own', weight: 4, when: [{ season: 4 }], waits: 3,
    text: 'They’ve walked here from the war. What they own is mostly each other. They’d like to stop walking.',
    choices: [
      { label: 'Let them in', text: 'Beds or no beds.', then: { settlers: 5, standing: 3, says: 'They’ve stopped. One of them has started sweeping the yard, and nobody can get the broom off her.' } },
      { label: 'Give them a meal and a map', text: 'It’s a good map.', pays: { goods: { bread: 8 } }, then: { mood: -3, says: 'They ate it standing up, said thank you, and went where the map said.' } },
      { label: 'Send them on', text: 'You’ll hear about it, from your own people.', then: { mood: -9, says: 'They went. Nobody said anything at supper, and they said it quite loudly.' } },
    ],
  },

  // --- Whoever comes with the news --------------------------------------------------------------------------------------
  tax: {
    id: 'tax', name: 'The King’s collector', weight: 0, waits: 3, urgent: true, silence: 0,
    text: 'The King is having a war, and would like you to be part of it. He’s worked out which part.',
    choices: [
      { label: 'Pay it', text: 'It’s 8% of what the colony’s worth.', then: { levy: 0.08, standing: 2, says: 'He gave you a receipt, and a ribbon to say that you’d been asked nicely.' } },
      { label: 'Decline', text: 'He has a long memory, and a list to help it.', then: { standing: -15, says: 'The collector said he quite understood, and wrote for some time.' } },
    ],
  },
  plague: {
    id: 'plague', name: 'Your steward, from across the room', weight: 0, waits: 3, urgent: true, silence: 0,
    text: 'There’s plague. A fifth of them are down with it already. We could shut the gates until it’s passed, or we could not.',
    choices: [
      { label: 'Close the gates', text: 'It spreads half as fast. No caravan and no settler comes or goes until it’s over.', then: { starts: 'quarantine', says: 'The gates are shut. Somebody’s painted a cross on them, and somebody else has improved it.' } },
      { label: 'Carry on', text: 'Trade as usual. More will fall ill, and somebody may not get up.', then: { says: 'The gates are open. People are breathing in when they pass each other, and not out.' } },
    ],
  },
  newyear: {
    // What there is to choose from is drawn up on the night: see src/sim/resolve.ts.
    id: 'newyear', name: 'Your steward, with a clean sheet', weight: 0, waits: 11,
    text: 'It’s New Year. I’ve written down some resolutions for you. You’ll only keep one, so I’ve done three to choose from.',
    choices: [{ label: 'None of them', text: 'You’re perfect as you are.', then: { says: 'I’ll put them in the drawer, with last year’s.' } }],
  },
};

export const CALLER_LIST = Object.values(CALLERS);
