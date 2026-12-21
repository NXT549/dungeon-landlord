import type { Branch, UpgradeDef } from './types';

export const BRANCHES: { id: Branch; name: string; blurb: string }[] = [
  { id: 'property', name: 'Property', blurb: 'Walls, floors and what passes for safety.' },
  { id: 'hazards', name: 'Hazards', blurb: 'Sharp things, and the care of sharp things.' },
  { id: 'tenancy', name: 'Tenancy', blurb: 'Happy monsters hit harder.' },
  { id: 'retail', name: 'Retail', blurb: 'Sell it, recover it, sell it again.' },
  { id: 'marketing', name: 'Marketing', blurb: 'Getting people through the door the first time.' },
  { id: 'staff', name: 'Staff', blurb: 'People to do the things you used to do.' },
];

/**
 * `effects` are per level. `pct` adds up across levels, so +10% at level 3 is +30%.
 * `needs` decides when a permit becomes available. Until then it shows as a hint.
 */
export const UPGRADES: UpgradeDef[] = [
  // --- Property --------------------------------------------------------------------------------
  {
    id: 'shovels', branch: 'property', name: 'Better Shovels',
    blurb: 'The old one was a spoon.', desc: 'Digging costs 10% less.',
    cost: 60, growth: 2.1, max: 5, effects: [{ stat: 'digCost', pct: -0.1 }],
  },
  {
    id: 'rope', branch: 'property', name: 'Velvet Rope',
    blurb: 'Makes waiting feel like an achievement.', desc: 'Two more parties can queue, and they wait 15% longer.',
    cost: 120, growth: 2.6, max: 4, effects: [{ stat: 'queueCap', add: 2 }, { stat: 'patience', pct: 0.15 }],
    needs: { run: 'raids', gte: 8 },
  },
  {
    id: 'occupancy', branch: 'property', name: 'Fire Code Exemption',
    blurb: 'We told them there was no fire. Yet.', desc: 'One more party can raid each floor at once.',
    cost: 340, growth: 9, max: 3, effects: [{ stat: 'occupancy', add: 1 }],
    needs: { run: 'raids', gte: 12 },
  },
  {
    id: 'walls', branch: 'property', name: 'Load-Bearing Optimism',
    blurb: 'It has held so far.', desc: 'Building and renovating cost 6% less.',
    cost: 150, growth: 2.2, max: 6, effects: [{ stat: 'buildCost', pct: -0.06 }],
    needs: { run: 'built', gte: 6 },
  },
  {
    id: 'lift', branch: 'property', name: 'Express Lift',
    blurb: 'Skips the floor with the screaming.', desc: 'Heroes get around 8% faster, so raids turn over quicker.',
    cost: 520, growth: 3, max: 4, effects: [{ stat: 'walk', pct: 0.08 }],
    needs: { run: 'raids', gte: 60 },
  },
  {
    id: 'muzak', branch: 'property', name: 'Lift Music',
    blurb: 'Pan pipes. Endlessly. It calms the customers, if not the staff.', desc: 'Heroes wait 30% longer in the queue before giving up.',
    cost: 15000, growth: 3, max: 3, effects: [{ stat: 'patience', pct: 0.3 }],
    needs: { run: 'raids', gte: 330 },
  },
  {
    id: 'permits', branch: 'property', name: 'Renovation Permits',
    blurb: 'Signed by someone with a pen.', desc: 'Rooms can be upgraded two levels further.',
    cost: 900, growth: 7, max: 5, effects: [{ stat: 'roomLevel', add: 2 }],
    needs: { run: 'best.room', gte: 4 },
  },
  {
    id: 'rates', branch: 'property', name: 'Council Tax Dispute',
    blurb: 'Technically this is a garden.', desc: 'Upkeep falls by 12%.',
    cost: 1500, growth: 3.2, max: 5, effects: [{ stat: 'upkeep', pct: -0.12 }],
    needs: { run: 'built', gte: 28 },
  },
  // --- Hazards ---------------------------------------------------------------------------------
  {
    id: 'sharpen', branch: 'hazards', name: 'Sharper Everything',
    blurb: 'Including the banisters.', desc: 'Traps do 15% more damage.',
    cost: 80, growth: 1.95, max: 12, effects: [{ stat: 'trapDamage', pct: 0.15 }],
  },
  {
    id: 'spares', branch: 'hazards', name: 'Spare Parts Bin',
    blurb: 'Mostly springs. Some fingers.', desc: 'Re-arming costs 10% less.',
    cost: 100, growth: 2.2, max: 5, effects: [{ stat: 'rearmCost', pct: -0.1 }],
    needs: { run: 'trapsFired', gte: 12 },
  },
  {
    id: 'derek', branch: 'hazards', name: 'Maintenance Contract',
    blurb: 'A man called Derek comes round on Tuesdays.', desc: 'Re-arming costs 8% less.',
    cost: 6000, growth: 3, max: 4, effects: [{ stat: 'rearmCost', pct: -0.08 }],
    needs: { run: 'trapsFired', gte: 300 },
  },
  {
    id: 'sparkle', branch: 'hazards', name: 'Sparkle Polish',
    blurb: 'Makes anything look worth dying for.', desc: 'Treasure and signs lure heroes 15% harder, and refills cost 6% less.',
    cost: 260, growth: 2.5, max: 4, effects: [{ stat: 'lure', pct: 0.15 }, { stat: 'baitCost', pct: -0.06 }],
    needs: { run: 'baitTaken', gte: 5 },
  },
  {
    id: 'rugs', branch: 'hazards', name: 'Better Rugs',
    blurb: 'If they can’t see it, it isn’t a hazard. That is the law as we understand it.', desc: 'Heroes are 10% worse at spotting and disarming traps.',
    cost: 280, growth: 2.8, max: 4, effects: [{ stat: 'stealth', add: 0.1 }],
    needs: { run: 'disarmed', gte: 5 },
  },
  {
    id: 'springs', branch: 'hazards', name: 'Second-Hand Springs',
    blurb: 'One careful owner.', desc: 'Every trap holds one more charge.',
    cost: 650, growth: 8, max: 3, effects: [{ stat: 'trapCharges', add: 1 }],
    needs: { run: 'trapsFired', gte: 125 },
  },
  {
    id: 'showmanship', branch: 'hazards', name: 'Showmanship',
    blurb: 'A short drum roll before the spikes.', desc: 'Every trap a hero survives makes a better story, worth 0.08 stars.',
    cost: 900, growth: 3.2, max: 4, effects: [{ stat: 'spectacle', add: 0.08 }],
    needs: { run: 'trapsFired', gte: 220 },
  },
  {
    id: 'overkill', branch: 'hazards', name: 'Overkill',
    blurb: 'Kill was going fine, but there’s always room to grow.', desc: 'Traps do 35% more damage again.',
    cost: 60000, growth: 14, max: 3, effects: [{ stat: 'trapDamage', mul: 1.35 }],
    needs: { all: [{ floors: 3 }, { upgrade: 'sharpen', lvl: 6 }] },
  },
  // --- Tenancy ---------------------------------------------------------------------------------
  {
    id: 'deposits', branch: 'tenancy', name: 'Security Deposits',
    blurb: 'Non-refundable, in the small print.', desc: 'Rent is worth 8% more.',
    cost: 90, growth: 2, max: 8, effects: [{ stat: 'rent', pct: 0.08 }],
    needs: { run: 'hired', gte: 1 },
  },
  {
    id: 'noticeboard', branch: 'tenancy', name: 'Bigger Noticeboard',
    blurb: 'More room for the tear-off strips.', desc: 'One more applicant at a time, arriving 20% faster.',
    cost: 200, growth: 5, max: 3, effects: [{ stat: 'listingSlots', add: 1 }, { stat: 'listingSpeed', pct: 0.2 }],
    needs: { run: 'hired', gte: 2 },
  },
  {
    id: 'protein', branch: 'tenancy', name: 'Protein Deliveries',
    blurb: 'Don’t ask for the supplier’s name.', desc: 'Tenants have 12% more health.',
    cost: 220, growth: 2.05, max: 10, effects: [{ stat: 'tenantHp', pct: 0.12 }],
    needs: { run: 'kills.tenant', gte: 5 },
  },
  {
    id: 'claws', branch: 'tenancy', name: 'Claw-Sharpening Allowance',
    blurb: 'Receipts required. Posts provided.', desc: 'Tenants hit 10% harder.',
    cost: 240, growth: 2.05, max: 10, effects: [{ stat: 'tenantAtk', pct: 0.1 }],
    needs: { run: 'kills.tenant', gte: 8 },
  },
  {
    id: 'firstaid', branch: 'tenancy', name: 'Monster First Aid',
    blurb: 'A bucket, a stapler and a leaflet.', desc: 'Beaten tenants recover 18% faster.',
    cost: 260, growth: 2.3, max: 5, effects: [{ stat: 'recovery', pct: 0.18 }],
    needs: { run: 'tenantKOs', gte: 8 },
  },
  {
    id: 'gym', branch: 'tenancy', name: 'Communal Gym',
    blurb: 'Contains one dumbbell and a queue.', desc: 'Tenants learn 20% faster.',
    cost: 350, growth: 2.4, max: 5, effects: [{ stat: 'tenantXp', pct: 0.2 }],
    needs: { run: 'hired', gte: 3 },
  },
  {
    id: 'baskets', branch: 'tenancy', name: 'Welcome Baskets',
    blurb: 'Cheese, crackers, someone’s thumb.', desc: 'Every tenant is 5 points happier.',
    cost: 420, growth: 2.8, max: 4, effects: [{ stat: 'happiness', add: 5 }],
    needs: { run: 'hired', gte: 4 },
  },
  {
    id: 'soundproof', branch: 'tenancy', name: 'Egg-Box Soundproofing',
    blurb: 'Muffles the neighbours and their victims.', desc: 'Bad neighbours bother tenants 22% less.',
    cost: 700, growth: 3.4, max: 3, effects: [{ stat: 'hatred', pct: -0.22 }],
    needs: { run: 'hired', gte: 6 },
  },
  {
    id: 'screening', branch: 'tenancy', name: 'Tenant Screening',
    blurb: 'Have you ever been slain? If so, how often?', desc: 'Applicants arrive two levels higher.',
    cost: 3000, growth: 4.5, max: 4, effects: [{ stat: 'listingLevel', add: 2 }],
    needs: { run: 'hired', gte: 9 },
  },
  {
    id: 'watch', branch: 'tenancy', name: 'Neighbourhood Watch',
    blurb: 'Curtains twitch. Then the axes come out.', desc: 'Neighbours help in fights unless they actively hate each other.',
    cost: 8000, growth: 1, max: 1, effects: [{ stat: 'watch', add: 1 }],
    needs: { run: 'helps', gte: 10 },
  },
  // --- Retail ----------------------------------------------------------------------------------
  {
    id: 'patter', branch: 'retail', name: 'Sales Patter',
    blurb: '“It brings out your eyes. Bring both.”', desc: 'Heroes are 8% more likely to buy.',
    cost: 110, growth: 2.4, max: 5, effects: [{ stat: 'sales', add: 0.08 }],
    needs: { run: 'sold', gte: 3 },
  },
  {
    id: 'shelves', branch: 'retail', name: 'More Shelves',
    blurb: 'Some of them level.', desc: 'You can stock four more of everything.',
    cost: 130, growth: 2.3, max: 5, effects: [{ stat: 'stockCap', add: 4 }],
    needs: { run: 'sold', gte: 8 },
  },
  {
    id: 'haggle', branch: 'retail', name: 'Wholesale Contacts',
    blurb: 'A man with a cart. Several carts now.', desc: 'Stock costs 7% less.',
    cost: 180, growth: 2.3, max: 5, effects: [{ stat: 'wholesale', pct: -0.07 }],
    needs: { run: 'sold', gte: 12 },
  },
  {
    id: 'loyalty', branch: 'retail', name: 'Loyalty Cards',
    blurb: '“Ten stamps and your next funeral is free.”', desc: 'Heroes are a little keener to buy anything.',
    cost: 900, growth: 2.6, max: 4, effects: [{ stat: 'sales', add: 0.04 }],
    needs: { run: 'sold', gte: 150 },
  },
  {
    id: 'polish', branch: 'retail', name: 'Blood Remover',
    blurb: 'Also works on wine, if you ever get wine.', desc: 'Recovered gear loses 15% less condition.',
    cost: 320, growth: 2.6, max: 4, effects: [{ stat: 'wear', pct: -0.15 }],
    needs: { run: 'resold', gte: 20 },
  },
  {
    id: 'buyback', branch: 'retail', name: 'Buy-Back Scheme',
    blurb: 'We buy anything back. Mostly from the estate.', desc: 'Second-hand gear is worth 10% more.',
    cost: 7000, growth: 3, max: 4, effects: [{ stat: 'gearValue', pct: 0.1 }],
    needs: { run: 'resold', gte: 60 },
  },
  {
    id: 'catalogue2', branch: 'retail', name: 'The Spring Catalogue',
    blurb: 'Now with a second page.', desc: 'Stock tier 2: axes, jerkins, smoke bombs and lucky feet.',
    cost: 450, growth: 1, max: 1, needs: { floors: 2 },
  },
  {
    id: 'giftshop', branch: 'retail', name: 'Exit Through the Gift Shop',
    blurb: 'There is no other exit. There is a fire door. It’s locked.', desc: 'Survivors spend 8% of what’s left in their purse on mugs.',
    cost: 800, growth: 2.9, max: 6, effects: [{ stat: 'souvenirs', add: 0.08 }],
    needs: { run: 'survivors', gte: 350 },
  },
  {
    id: 'insurance', branch: 'retail', name: 'Life Insurance Desk',
    blurb: 'You’re insured. I’m the beneficiary. Sign here.', desc: 'Sell Life Insurance. It needs no stock, and it pays you when they die.',
    cost: 1200, growth: 1, max: 1, needs: { run: 'kills', gte: 100 },
  },
  {
    id: 'antiques', branch: 'retail', name: 'Antiques Appraisal',
    blurb: '“The bloodstain is original.”', desc: 'Infamous gear gains 30% more value per owner lost.',
    cost: 2500, growth: 3.4, max: 4, effects: [{ stat: 'infamy', pct: 0.3 }],
    needs: { run: 'infamous', gte: 1 },
  },
  {
    id: 'catalogue3', branch: 'retail', name: 'The Serious Catalogue',
    blurb: 'The models aren’t smiling.', desc: 'Stock tier 3: halberds, chainmail and protective rings.',
    cost: 9000, growth: 1, max: 1, needs: { all: [{ floors: 3 }, { upgrade: 'catalogue2' }] },
  },
  {
    id: 'catalogue4', branch: 'retail', name: 'The One Behind the Counter',
    blurb: 'You have to ask for it. Quietly.', desc: 'Stock tier 4: burning swords, fireproof plate and real medicine.',
    cost: 210000, growth: 1, max: 1, needs: { all: [{ floors: 4 }, { upgrade: 'catalogue3' }] },
  },
  {
    id: 'catalogue5', branch: 'retail', name: 'The Waterproof Catalogue',
    blurb: 'Pages may stick together. It’s the sea.', desc: 'Stock tier 5: harpoons and diving plate.',
    cost: 6e6, growth: 1, max: 1, needs: { all: [{ floors: 5 }, { upgrade: 'catalogue4' }] },
  },
  {
    id: 'catalogue6', branch: 'retail', name: 'The Last Catalogue',
    blurb: 'No prices printed. If you have to ask, good.', desc: 'Stock tier 6: the finest things anyone has died in.',
    cost: 3e8, growth: 1, max: 1, needs: { all: [{ floors: 6 }, { upgrade: 'catalogue5' }] },
  },
  // --- Marketing -------------------------------------------------------------------------------
  {
    id: 'flyers', branch: 'marketing', name: 'Flyers',
    blurb: '“You’ll never want to leave!”', desc: 'Parties arrive 10% more often.',
    cost: 100, growth: 2.1, max: 8, effects: [{ stat: 'demand', pct: 0.1 }],
  },
  {
    id: 'crier', branch: 'marketing', name: 'Town Crier',
    blurb: 'Paid by the decibel.', desc: 'Survivors spread 12% more fame.',
    cost: 160, growth: 2.1, max: 10, effects: [{ stat: 'fameGain', pct: 0.08 }],
    needs: { run: 'survivors', gte: 8 },
  },
  {
    id: 'brand', branch: 'marketing', name: 'Brand Guidelines',
    blurb: 'The skull must always face left.', desc: 'Tickets cost 10% more and nobody asks why.',
    cost: 300, growth: 2.15, max: 8, effects: [{ stat: 'fee', pct: 0.1 }],
    needs: { run: 'raids', gte: 20 },
  },
  {
    id: 'group', branch: 'marketing', name: 'Group Discount',
    blurb: 'Bring a friend. Bring a spare friend.', desc: 'Parties are bigger.',
    cost: 380, growth: 3.4, max: 4, effects: [{ stat: 'partySize', add: 0.3 }],
    needs: { run: 'raids', gte: 25 },
  },
  {
    id: 'reviews', branch: 'marketing', name: 'Review Management',
    blurb: 'We reply to every review. Usually with a shovel.', desc: 'Every review is worth 0.15 more stars.',
    cost: 700, growth: 3.1, max: 4, effects: [{ stat: 'stars', add: 0.15 }],
    needs: { run: 'reviews', gte: 170 },
  },
  {
    id: 'vouchers', branch: 'marketing', name: 'Gift Vouchers',
    blurb: '“For the adventurer who has everything, for now.”', desc: '6% more customers.',
    cost: 8000, growth: 3.2, max: 4, effects: [{ stat: 'demand', pct: 0.06 }],
    needs: { run: 'fivestar', gte: 40 },
  },
  {
    id: 'thrill', branch: 'marketing', name: 'Thrill Consultant',
    blurb: 'Measures screams per visit.', desc: 'The sweet spot on the Buzz dial gets wider on both sides.',
    cost: 2000, growth: 4, max: 3, effects: [{ stat: 'buzzWidth', add: 0.04 }],
    needs: { run: 'thrillMinutes', gte: 15 },
  },
  {
    id: 'vip', branch: 'marketing', name: 'VIP Lane',
    blurb: 'It’s the same lane. There’s a carpet.', desc: '5% more heroes turn up carrying four times the gold.',
    cost: 5000, growth: 3.4, max: 5, effects: [{ stat: 'vip', add: 0.05 }],
    needs: { fame: 400 },
  },
  // --- Staff -----------------------------------------------------------------------------------
  {
    id: 'doorman', branch: 'staff', name: 'Doorman',
    blurb: 'Says “mind the step” and means it.', desc: 'Opens the gates whenever there’s room.',
    cost: 240, growth: 1, max: 1, auto: 'gates', wage: 1, needs: { run: 'raids', gte: 13 },
  },
  {
    id: 'janitor', branch: 'staff', name: 'Janitor',
    blurb: 'Has seen everything. Has mopped most of it.', desc: 'Collects takings and gear. Each level makes the rounds quicker.',
    cost: 320, growth: 6, max: 3, auto: 'collect', wage: 1, needs: { run: 'kills', gte: 18 },
  },
  {
    id: 'technician', branch: 'staff', name: 'Trap Technician',
    blurb: 'Seven fingers, all of them experienced.', desc: 'Re-arms traps. Each level makes the rounds quicker.',
    cost: 450, growth: 6, max: 3, auto: 'rearm', wage: 1.3, needs: { run: 'trapsFired', gte: 30 },
  },
  {
    id: 'clerk', branch: 'staff', name: 'Shop Clerk',
    blurb: 'Can’t help you find anything, but will restock it.', desc: 'Keeps the shelves at the levels you set.',
    cost: 600, growth: 6, max: 2, auto: 'restock', wage: 1.3, needs: { run: 'sold', gte: 20 },
  },
  {
    id: 'baiter', branch: 'staff', name: 'Bait Manager',
    blurb: 'Refills the chests. Counts the coins. Counts them again.', desc: 'Refills empty treasure rooms.',
    cost: 700, growth: 6, max: 2, auto: 'bait', wage: 1.3, needs: { run: 'baitTaken', gte: 12 },
  },
  {
    id: 'overtime', branch: 'staff', name: 'Mort’s Overtime',
    blurb: 'He doesn’t sleep. He doesn’t have the eyelids.', desc: 'The dungeon earns 8% more while you’re away, for an hour longer.',
    cost: 1500, growth: 3, max: 5, effects: [{ stat: 'offlineRate', add: 0.08 }, { stat: 'offlineCap', add: 1 }],
    needs: { run: 'raids', gte: 280 },
  },
  {
    id: 'coffee', branch: 'staff', name: 'Staff Coffee',
    blurb: 'Load-bearing.', desc: 'Staff work 25% faster.',
    cost: 2200, growth: 3.6, max: 4, effects: [{ stat: 'staffSpeed', pct: 0.25 }],
    needs: { run: 'staff', gte: 3 },
  },
  {
    id: 'secretary', branch: 'staff', name: 'Secretary',
    blurb: 'Signs your name better than you do.', desc: 'Accepts contracts and files the finished ones.',
    cost: 4000, growth: 1, max: 1, auto: 'contracts', wage: 1.6, needs: { run: 'contracts', gte: 15 },
  },
  {
    id: 'agent', branch: 'staff', name: 'Letting Agent',
    blurb: '“Cosy” means small. “Characterful” means teeth.', desc: 'Fills empty lairs with the best match on the board.',
    cost: 12000, growth: 1, max: 1, auto: 'letting', wage: 2, needs: { all: [{ run: 'raids.f3', gte: 25 }, { run: 'hired', gte: 10 }] },
  },
  {
    id: 'foreman', branch: 'staff', name: 'Foreman',
    blurb: 'Sucks air through his teeth, then does it anyway.', desc: 'Upgrades rooms when the cost is under 4% of your gold.',
    cost: 90000, growth: 5, max: 2, auto: 'foreman', wage: 3, needs: { all: [{ floors: 3 }, { run: 'renovated', gte: 40 }] },
  },
];
