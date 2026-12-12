import { brandBoost } from './brand-directory'
/** New York City (all 5 boroughs) & Long Island (Nassau and Suffolk). Evenzo started in Kips Bay (our home neighborhood, always first). */
export const BOROUGHS = [
  { id: 'manhattan', name: 'Manhattan' },
  { id: 'brooklyn', name: 'Brooklyn' },
  { id: 'queens', name: 'Queens' },
  { id: 'bronx', name: 'The Bronx' },
  { id: 'staten-island', name: 'Staten Island' },
  { id: 'nassau', name: 'Long Island — Nassau' },
  { id: 'suffolk', name: 'Long Island — Suffolk' },
] as const
export type BoroughId = (typeof BOROUGHS)[number]['id']

export const NEIGHBORHOODS = [
  { id: "kips-bay", name: "Kips Bay", borough: 'manhattan', lat: 40.742, lng: -73.9786, status: 'live' },
  { id: "murray-hill", name: "Murray Hill", borough: 'manhattan', lat: 40.7479, lng: -73.9757, status: 'live' },
  { id: "gramercy", name: "Gramercy", borough: 'manhattan', lat: 40.7368, lng: -73.9845, status: 'live' },
  { id: "nomad", name: "NoMad", borough: 'manhattan', lat: 40.744, lng: -73.988, status: 'live' },
  { id: "flatiron", name: "Flatiron", borough: 'manhattan', lat: 40.741, lng: -73.9897, status: 'live' },
  { id: "stuy-town", name: "Stuyvesant Town", borough: 'manhattan', lat: 40.7316, lng: -73.9781, status: 'live' },
  { id: "turtle-bay", name: "Turtle Bay", borough: 'manhattan', lat: 40.7527, lng: -73.968, status: 'live' },
  { id: "east-village", name: "East Village", borough: 'manhattan', lat: 40.7265, lng: -73.9815, status: 'live' },
  { id: "west-village", name: "West Village", borough: 'manhattan', lat: 40.7358, lng: -74.0036, status: 'live' },
  { id: "soho", name: "SoHo", borough: 'manhattan', lat: 40.7233, lng: -74.003, status: 'live' },
  { id: "chelsea", name: "Chelsea", borough: 'manhattan', lat: 40.7465, lng: -74.0014, status: 'live' },
  { id: "hells-kitchen", name: "Hell's Kitchen", borough: 'manhattan', lat: 40.7638, lng: -73.9918, status: 'live' },
  { id: "midtown", name: "Midtown", borough: 'manhattan', lat: 40.7549, lng: -73.984, status: 'live' },
  { id: "upper-east-side", name: "Upper East Side", borough: 'manhattan', lat: 40.7736, lng: -73.9566, status: 'live' },
  { id: "upper-west-side", name: "Upper West Side", borough: 'manhattan', lat: 40.787, lng: -73.9754, status: 'live' },
  { id: "harlem", name: "Harlem", borough: 'manhattan', lat: 40.8116, lng: -73.9465, status: 'live' },
  { id: "washington-heights", name: "Washington Heights", borough: 'manhattan', lat: 40.8417, lng: -73.9393, status: 'live' },
  { id: "lower-east-side", name: "Lower East Side", borough: 'manhattan', lat: 40.715, lng: -73.9843, status: 'live' },
  { id: "tribeca", name: "Tribeca", borough: 'manhattan', lat: 40.7163, lng: -74.0086, status: 'live' },
  { id: "fidi", name: "Financial District (FiDi)", borough: 'manhattan', lat: 40.7075, lng: -74.0089, status: 'live' },
  { id: "williamsburg", name: "Williamsburg", borough: 'brooklyn', lat: 40.7081, lng: -73.9571, status: 'live' },
  { id: "greenpoint", name: "Greenpoint", borough: 'brooklyn', lat: 40.7304, lng: -73.9515, status: 'live' },
  { id: "dumbo", name: "DUMBO", borough: 'brooklyn', lat: 40.7033, lng: -73.9881, status: 'live' },
  { id: "brooklyn-heights", name: "Brooklyn Heights", borough: 'brooklyn', lat: 40.696, lng: -73.9936, status: 'live' },
  { id: "cobble-hill", name: "Cobble Hill", borough: 'brooklyn', lat: 40.686, lng: -73.9962, status: 'live' },
  { id: "fort-greene", name: "Fort Greene", borough: 'brooklyn', lat: 40.6892, lng: -73.9742, status: 'live' },
  { id: "park-slope", name: "Park Slope", borough: 'brooklyn', lat: 40.671, lng: -73.9777, status: 'live' },
  { id: "prospect-heights", name: "Prospect Heights", borough: 'brooklyn', lat: 40.6775, lng: -73.9692, status: 'live' },
  { id: "crown-heights", name: "Crown Heights", borough: 'brooklyn', lat: 40.6694, lng: -73.9442, status: 'live' },
  { id: "bed-stuy", name: "Bed-Stuy", borough: 'brooklyn', lat: 40.6872, lng: -73.9418, status: 'live' },
  { id: "bushwick", name: "Bushwick", borough: 'brooklyn', lat: 40.6944, lng: -73.9213, status: 'live' },
  { id: "sunset-park", name: "Sunset Park", borough: 'brooklyn', lat: 40.6454, lng: -74.0124, status: 'live' },
  { id: "bay-ridge", name: "Bay Ridge", borough: 'brooklyn', lat: 40.6264, lng: -74.0299, status: 'live' },
  { id: "coney-island", name: "Coney Island", borough: 'brooklyn', lat: 40.5755, lng: -73.9707, status: 'live' },
  { id: "astoria", name: "Astoria", borough: 'queens', lat: 40.7644, lng: -73.9235, status: 'live' },
  { id: "long-island-city", name: "Long Island City", borough: 'queens', lat: 40.7447, lng: -73.9485, status: 'live' },
  { id: "sunnyside", name: "Sunnyside", borough: 'queens', lat: 40.7433, lng: -73.9196, status: 'live' },
  { id: "ridgewood", name: "Ridgewood", borough: 'queens', lat: 40.7043, lng: -73.9018, status: 'live' },
  { id: "jackson-heights", name: "Jackson Heights", borough: 'queens', lat: 40.7557, lng: -73.8831, status: 'live' },
  { id: "forest-hills", name: "Forest Hills", borough: 'queens', lat: 40.7185, lng: -73.8448, status: 'live' },
  { id: "flushing", name: "Flushing", borough: 'queens', lat: 40.7675, lng: -73.833, status: 'live' },
  { id: "jamaica", name: "Jamaica", borough: 'queens', lat: 40.7027, lng: -73.789, status: 'live' },
  { id: "rockaway", name: "Rockaway", borough: 'queens', lat: 40.5795, lng: -73.8372, status: 'live' },
  { id: "mott-haven", name: "Mott Haven", borough: 'bronx', lat: 40.8089, lng: -73.9229, status: 'live' },
  { id: "fordham", name: "Fordham", borough: 'bronx', lat: 40.861, lng: -73.8905, status: 'live' },
  { id: "morris-park", name: "Morris Park", borough: 'bronx', lat: 40.8541, lng: -73.86, status: 'live' },
  { id: "pelham-bay", name: "Pelham Bay", borough: 'bronx', lat: 40.8506, lng: -73.8286, status: 'live' },
  { id: "riverdale", name: "Riverdale", borough: 'bronx', lat: 40.89, lng: -73.9126, status: 'live' },
  { id: "st-george", name: "St. George", borough: 'staten-island', lat: 40.6437, lng: -74.0735, status: 'live' },
  { id: "new-dorp", name: "New Dorp", borough: 'staten-island', lat: 40.5736, lng: -74.1165, status: 'live' },
  { id: "great-kills", name: "Great Kills", borough: 'staten-island', lat: 40.5543, lng: -74.15, status: 'live' },
  { id: "tottenville", name: "Tottenville", borough: 'staten-island', lat: 40.5106, lng: -74.2437, status: 'live' },
  { id: "garden-city", name: "Garden City", borough: 'nassau', lat: 40.7268, lng: -73.6343, status: 'live' },
  { id: "mineola", name: "Mineola", borough: 'nassau', lat: 40.7493, lng: -73.6407, status: 'live' },
  { id: "great-neck", name: "Great Neck", borough: 'nassau', lat: 40.8007, lng: -73.7285, status: 'live' },
  { id: "manhasset", name: "Manhasset", borough: 'nassau', lat: 40.7979, lng: -73.6996, status: 'live' },
  { id: "port-washington", name: "Port Washington", borough: 'nassau', lat: 40.8257, lng: -73.6982, status: 'live' },
  { id: "long-beach", name: "Long Beach", borough: 'nassau', lat: 40.5884, lng: -73.6579, status: 'live' },
  { id: "hempstead", name: "Hempstead", borough: 'nassau', lat: 40.7062, lng: -73.6187, status: 'live' },
  { id: "rockville-centre", name: "Rockville Centre", borough: 'nassau', lat: 40.6587, lng: -73.641, status: 'live' },
  { id: "massapequa", name: "Massapequa", borough: 'nassau', lat: 40.6807, lng: -73.4743, status: 'live' },
  { id: "hicksville", name: "Hicksville", borough: 'nassau', lat: 40.7684, lng: -73.5251, status: 'live' },
  { id: "syosset", name: "Syosset", borough: 'nassau', lat: 40.8262, lng: -73.5002, status: 'live' },
  { id: "valley-stream", name: "Valley Stream", borough: 'nassau', lat: 40.6643, lng: -73.7085, status: 'live' },
  { id: "huntington", name: "Huntington", borough: 'suffolk', lat: 40.8682, lng: -73.4257, status: 'live' },
  { id: "babylon", name: "Babylon", borough: 'suffolk', lat: 40.6957, lng: -73.3257, status: 'live' },
  { id: "bay-shore", name: "Bay Shore", borough: 'suffolk', lat: 40.7251, lng: -73.2454, status: 'live' },
  { id: "islip", name: "Islip", borough: 'suffolk', lat: 40.7295, lng: -73.2104, status: 'live' },
  { id: "patchogue", name: "Patchogue", borough: 'suffolk', lat: 40.7657, lng: -73.0151, status: 'live' },
  { id: "port-jefferson", name: "Port Jefferson", borough: 'suffolk', lat: 40.9465, lng: -73.0693, status: 'live' },
  { id: "smithtown", name: "Smithtown", borough: 'suffolk', lat: 40.8559, lng: -73.2007, status: 'live' },
  { id: "stony-brook", name: "Stony Brook", borough: 'suffolk', lat: 40.9257, lng: -73.1409, status: 'live' },
  { id: "ronkonkoma", name: "Ronkonkoma", borough: 'suffolk', lat: 40.8154, lng: -73.1123, status: 'live' },
  { id: "riverhead", name: "Riverhead", borough: 'suffolk', lat: 40.917, lng: -72.662, status: 'live' },
  { id: "southampton", name: "Southampton", borough: 'suffolk', lat: 40.8843, lng: -72.3895, status: 'live' },
  { id: "montauk", name: "Montauk", borough: 'suffolk', lat: 41.0359, lng: -71.9545, status: 'live' },
] as const

export function getBorough(id: string) {
  return BOROUGHS.find((b) => b.id === id)
}

export type NeighborhoodId = (typeof NEIGHBORHOODS)[number]['id']

interface MicroDef {
  id: string
  name: string
  words: readonly string[]
}

function micro(id: string, name: string, words: string) {
  return { id, name, words: words.split(' ') } satisfies MicroDef
}

export const CATEGORIES = [
  {
    id: 'cards',
    name: 'Collectible Toys, Action Figures, Funko Pop!, Dolls & Trading Cards',
    search: 'trading card shop',
    micros: [
      micro('funko', 'Funko Pop! (Pop Funko — Vinyl Figures, Chases, Exclusives & Sealed)', 'funko funko-pop funko-pops pop-vinyl pop-funko funko-pop-vinyl funko-soda bitty-pop pop-figure pop-figures funko-chase funko-exclusive'),
      micro('pokemon-cards', 'Pokémon Cards (Old & New — Single Cards, Decks & Sealed Packs/Boxes/ETBs)', 'pokemon pokemon-card pokemon-cards pokemon-deck pokemon-pack booster-pack etb elite-trainer-box vintage-pokemon wotc charizard pikachu holo-pokemon pokemon-trading-cards pokemon-tcg pokemon-collection pokemon-binder pokemon-lot'),
      micro('yugioh-cards', 'Yu-Gi-Oh! Cards (Single Cards, Decks & Sealed Packs/Boxes)', 'yugioh yu-gi-oh yugioh-card yugioh-cards yugioh-deck yugioh-pack structure-deck duel-monsters blue-eyes dark-magician yugioh-trading-cards yugioh-collection yugioh-binder yugioh-lot'),
      micro('mtg-cards', 'Magic: The Gathering / MTG (Single Cards, Decks & Sealed Packs/Boxes)', 'magic-the-gathering mtg mtg-card mtg-cards mtg-deck commander-deck mtg-pack draft-booster collector-booster magic-the-gathering-cards magic-cards mtg-collection mtg-binder mtg-lot'),
      micro('hero-figures', 'Marvel, DC, Batman, Spider-Man & Superhero Figures, Statues & Figurines', 'dc marvel batman superman spider-man spiderman avengers action-figure action-figures figurine figurines marvel-legends statue superhero superheroes superhero-figure superhero-figures superhero-statue superhero-statues hero-figure hero-figures iron-man captain-america hulk thor x-men deadpool wolverine joker justice-league dc-comics marvel-comics'),
      micro('dolls', 'Barbie & American Girl Dolls', 'barbie american-girl doll dolls dollhouse cabbage-patch bratz monster-high'),
      micro('lego', 'LEGO & Collector Sets', 'lego legos building-set building-blocks mega-bloks k-nex duplo lincoln-logs lego-set lego-sets collector-set collector-sets lego-star-wars lego-technic lego-ideas lego-creator'),
      micro('collectibles', 'Collectibles & Memorabilia', 'trading-cards collectible collectibles memorabilia pin pins stamp stamps souvenir keepsake'),
      micro('toys-figures', 'Vintage & Sealed Collector Toys & Action Figures', 'action-figure figure figures vintage-toy hot-wheels diecast lego-minifigure transformers transformer gi-joe sealed-toy sealed-toys moc mint-on-card carded vintage-toys he-man masters-of-the-universe tmnt ninja-turtles star-wars-figures kenner collector-toy collector-toys'),
      micro('sports-cards', 'Sports Cards & Full Card Collections (Binders, Lots, Graded Slabs — PSA/BGS/CGC, Baseball, Basketball, Football, Hockey, Soccer)', 'baseball basketball football hockey soccer topps panini prizm rookie sports-card sports-cards baseball-card baseball-cards basketball-card basketball-cards football-card football-cards hockey-card hockey-cards soccer-card soccer-cards rookie-card rookie-cards card-collection card-collections card-binder card-binders card-lot card-lots card-bundle card-bundles card-set card-sets full-set collection-lot graded-card graded-cards graded-slab graded-slabs psa bgs cgc sgc'),
      micro('tcg', 'One Piece, Lorcana & All Other TCGs (Single Cards, Decks, Lots & Sealed Packs/Boxes)', 'lorcana disney-lorcana one-piece one-piece-card one-piece-cards digimon flesh-and-blood dragon-ball-super star-wars-unlimited tcg ccg collectible-card-game tcg-collection tcg-lot tcg-binder booster'),
      micro('graded', 'Graded slabs (PSA / BGS / CGC)', 'psa bgs cgc sgc graded slab slabs graded-slab psa-graded'),
      micro('sealed', 'Sealed boxes & packs', 'booster-box elite-trainer-box etb display-box blister-pack'),
      micro('fig-capcom', 'Capcom, Anime & Gaming Figurines (Marvel vs. Capcom, Street Fighter, Resident Evil, Mega Man, Dragon Ball, Bandai)', 'capcom marvel-capcom marvel-vs-capcom street-fighter resident-evil mega-man monster-hunter anime-figure anime-figures anime-figurine anime-figurines gaming-figure gaming-figures bandai figuarts nendoroid good-smile dragon-ball-figure naruto-figure'),
      micro('fig-premium', 'Hot Toys, Sideshow, NECA, McFarlane & Premium Collector Figures', 'hot-toys sideshow sideshow-collectibles neca mcfarlane mcfarlane-toys gentle-giant prime-1 mezco sixth-scale 1-6-scale premium-figure collector-figure collector-figures'),
      micro('fig-plush', 'Plush & Limited Collector Editions', 'plush plushie plushies stuffed-animal stuffed-animals squishmallow squishmallows beanie-babies beanie-baby build-a-bear steiff limited-collector-edition collector-edition limited-collector-editions'),
    ],
  },
  {
    id: 'sports-memorabilia',
    name: 'Sports Memorabilia & Jerseys',
    search: 'sports memorabilia shop',
    micros: [
      micro('sm-nba', 'NBA Jerseys', 'nba nba-jersey nba-jerseys basketball-jersey basketball-jerseys swingman nba-swingman lakers celtics knicks nets bulls warriors lebron kobe nba-mitchell-ness'),
      micro('sm-nfl', 'NFL Jerseys', 'nfl nfl-jersey nfl-jerseys football-jersey football-jerseys cowboys eagles patriots chiefs packers steelers 49ers broncos nfl-mitchell-ness'),
      micro('sm-soccer', 'Soccer Jerseys', 'soccer-jersey soccer-jerseys soccer-kit soccer-kits football-kit futbol mls premier-league fifa barcelona real-madrid manchester-united arsenal liverpool inter-miami messi ronaldo world-cup'),
      micro('sm-lacrosse', 'Lacrosse Jerseys & Gear', 'lacrosse lacrosse-jersey lacrosse-jerseys lacrosse-stick lacrosse-sticks lacrosse-gloves lacrosse-helmet lacrosse-pads lacrosse-goalie lax crosse stick sticks'),
      micro('sm-mlb', 'MLB Jerseys', 'mlb mlb-jersey mlb-jerseys baseball-jersey baseball-jerseys yankees mets dodgers red-sox cubs braves mlb-mitchell-ness'),
      micro('sm-nhl', 'NHL Jerseys', 'nhl nhl-jersey nhl-jerseys hockey-jersey hockey-jerseys rangers islanders bruins blackhawks maple-leafs penguins nhl-mitchell-ness'),
      micro('sm-vintage', 'Vintage & Throwback Jerseys', 'throwback throwbacks throwback-jersey throwback-jerseys vintage-jersey vintage-jerseys retro-jersey retro-jerseys mitchell-ness mitchell-and-ness hardwood-classics starter-jersey champion-jersey'),
      micro('sm-gameworn', 'Game-Worn & Team-Issued Gear', 'game-worn game-used team-issued player-issued pro-cut authentic-jersey authentic-jerseys warm-up-jersey practice-jersey locker-room'),
      micro('sm-autographed', 'Autographed Memorabilia (COA / Authenticated)', 'autograph autographed autographs signed-memorabilia signed-photo signed-photos signed-jersey signed-jerseys coa certificate-of-authenticity authenticated jsa psa-dna beckett-authenticated fanatics-authentic steiner-sports upper-deck-authenticated'),
      micro('sm-signed-gear', 'Signed Balls, Helmets, Bats & Sticks', 'signed-ball signed-balls signed-baseball signed-football signed-basketball signed-helmet signed-helmets signed-bat signed-bats signed-puck signed-pucks signed-stick signed-sticks game-ball game-balls mini-helmet'),
      micro('sm-rings-banners', 'Championship Rings & Banners', 'championship-ring championship-rings super-bowl-ring world-series-ring stanley-cup championship-banner championship-banners championship pennant pennants trophy trophies'),
      micro('sm-tickets', 'Vintage Tickets, Programs & Bobbleheads', 'ticket-stub ticket-stubs vintage-ticket vintage-tickets game-program game-programs program programs bobblehead bobbleheads press-pass yearbook yearbooks'),
      micro('sm-fan', 'Other Team, College & Fan Gear', 'team-jersey college-jersey high-school-jersey fan-gear team-apparel team-hat team-hats pennant-flag foam-finger jersey jerseys'),
    ],
  },
  {
    id: 'furniture',
    name: 'Furniture',
    search: 'furniture store',
    micros: [
      micro('seating', 'Chairs & seating', 'chair chairs stool stools bench armchair recliner'),
      micro('sofas', 'Sofas & loveseats', 'sofa couch loveseat sectional futon'),
      micro('tables', 'Tables', 'table desk nightstand console-table coffee side dining'),
      micro('storage', 'Storage & shelving', 'shelf shelves bookcase dresser cabinet wardrobe drawers credenza'),
      micro('beds', 'Beds & frames', 'bed frame headboard mattress'),
    ],
  },
  {
    id: 'lighting',
    name: 'Lamps & little lights',
    search: 'lighting store',
    micros: [
      micro('table-lamps', 'Table & desk lamps', 'lamp lamps desk table bedside'),
      micro('floor-lamps', 'Floor lamps', 'floor arc torchiere'),
      micro('pendants', 'Pendants & ceiling', 'pendant chandelier ceiling sconce'),
      micro('little-lights', 'Little lights', 'string fairy neon nightlight led lantern'),
    ],
  },
  {
    id: 'art',
    name: 'Art, Portraits, Framed Art & Paintings',
    search: 'art and antiques shop',
    micros: [
      micro('art-portraits', 'Portraits & Custom / Framed Portraits', 'portrait portraits framed-portrait framed-portraits custom-portrait custom-portraits commissioned-portrait family-portrait portrait-painting portrait-drawing charcoal-portrait pet-portrait caricature self-portrait'),
      micro('art-fine-prints', 'Fine Art Prints & Canvases', 'fine-art-print fine-art-prints art-print art-prints canvas-print canvas-prints gallery-wrap wall-canvas stretched-canvas fine-art'),
      micro('paintings', 'Original Paintings (Oil, Acrylic, Watercolor)', 'painting paintings oil acrylic watercolor gouache original mural'),
      micro('statues', 'Sculptures, Statues & Ceramics', 'statue statues sculpture sculptures bust figurine bronze ceramic ceramics pottery marble carving'),
      micro('prints', 'Framed Prints & Lithographs', 'print prints lithograph lithographs framed etching serigraph giclee'),
      micro('art-signed', 'Signed & Numbered Editions', 'signed numbered edition limited-edition artist-proof signed-print'),
      micro('art-local', 'Local & Independent Artists', 'local independent indie handmade artisan emerging'),
      micro('art-photo', 'Photography & Vintage Posters', 'photography photograph photo poster posters vintage-poster'),
      micro('decor', 'Frames & Wall Decor', 'frame frames wall-art vase mirror rug clock decor tapestry planter'),
      micro('art-supplies', 'All Art Supplies (Paints, Canvases, Brushes, Easels, Sketchbooks, Clay & Craft Tools)', 'paint paints canvas canvases brush brushes easel easels sketchbook sketchbooks clay pastels charcoal palette craft'),
    ],
  },
  {
    id: 'bags-luggage',
    name: 'Bags, Wallets, Backpacks, Handbags, Luggage & Travel Gear',
    search: 'handbag and luggage store',
    micros: [
      micro('bag-wallets', 'Wallets & Cardholders (Men\'s & Women\'s)', 'wallet wallets cardholder cardholders card-holder card-case billfold bifold trifold coin-purse money-clip passport-holder wristlet mens-wallet womens-wallet'),
      micro('bag-designer', 'Handbags & Purses (Designer & Non-Designer)', 'handbag handbags purse purses louis-vuitton gucci prada chanel coach michael-kors kate-spade hermes birkin fendi burberry'),
      micro('bag-totes', 'Totes & Shoppers', 'tote totes tote-bag canvas-tote shopper shoppers'),
      micro('bag-backpacks', 'Backpacks & Laptop Bags', 'backpack backpacks rucksack laptop-bag messenger briefcase'),
      micro('bag-crossbody', 'Crossbody, Shoulder & Clutch Bags', 'crossbody shoulder-bag clutch clutches satchel hobo fanny-pack belt-bag'),
      micro('bag-luggage', 'Suitcases, Carry-Ons & Duffels', 'bag bags suitcase suitcases luggage carry-on duffel duffle duffels trolley rimowa samsonite'),
      micro('bag-luxury', 'Luxury Bags & Travel (Hermès, Goyard, Rimowa, Birkin & Kelly)', 'goyard rimowa hermes birkin kelly-bag luxury-bag luxury-bags designer-bag designer-bags'),
      micro('bag-travel', 'Travel Gear, Luggage Sets, Packing Cubes & Accessories', 'luggage-set luggage-sets travel-gear packing-cubes packing-cube travel-pillow luggage-tag luggage-tags garment-bag travel-organizer toiletry-bag weekender travel-bag'),
    ],
  },
  {
    id: 'footwear',
    name: 'Shoes, Sneakers, Boots & Every Kind of Footwear',
    search: 'shoe store',
    micros: [
      micro('shoe-sneakers', 'Sneakers & Limited Kicks', 'sneaker sneakers kicks trainers'),
      micro('sn-jordan', 'Jordans (Air Jordan & Retros — Old & New)', 'jordan jordans air-jordan air-jordans jordan-retro jordan-retros retro-jordans retro-jordan jordan-1 jordan-3 jordan-4 jordan-5 jordan-11 aj1 aj4'),
      micro('sn-af1', 'Air Force 1s (AF1 — Old & New)', 'air-force-1 air-force-1s air-force-ones air-force-one air-force air-forces af1 af1s nike-air-force'),
      micro('sn-nike', 'Nike Dunks, Air Max & Other Nike Sneakers', 'nike nikes dunk dunks sb-dunks air-max airmax air-max-90 air-max-95 air-max-97 vapormax cortez nike-blazer nike-sb'),
      micro('sn-adidas', 'Adidas Sneakers (Old & New — Samba, Superstar, Stan Smith, Gazelle, Yeezy, Ultraboost)', 'adidas samba sambas superstar superstars stan-smith gazelle gazelles yeezy yeezys ultraboost ultra-boost nmd three-stripes adidas-originals'),
      micro('sn-other-brands', 'Puma, New Balance, Vans, Converse, ASICS, Reebok & More', 'puma pumas new-balance nb-550 vans converse chuck-taylor chuck-taylors all-star asics gel-kayano reebok club-c saucony hoka skechers'),
      micro('sn-infant', 'Infant & Baby Sneakers (Crib Shoes, Newborn & Toddler Sneakers, Mini Jordans & AF1s)', 'infant-sneakers infant-sneaker baby-sneakers baby-sneaker crib-shoes crib-shoe newborn-shoes newborn-sneakers baby-shoes baby-shoe infant-shoes toddler-sneakers toddler-sneaker toddler-shoes mini-jordans mini-jordan toddler-jordans toddler-jordan baby-jordans infant-jordans toddler-air-force baby-booties'),
      micro('sn-kids', 'Children\'s & Youth Sneakers (Kids\', Grade-School / GS, Cleats & Everyday Kids\' Shoes)', 'kids-sneakers kids-sneaker childrens-sneakers childrens-sneaker youth-sneakers boys-sneakers girls-sneakers grade-school-sneakers grade-school gs-sneakers kids-shoes childrens-shoes youth-shoes boys-shoes girls-shoes school-shoes kids-cleats youth-cleats kids-soccer-cleats kids-jordans kids-air-force'),
      micro('sn-vintage-designer', 'Vintage, Retro & Designer Sneakers (Men\'s, Women\'s & Kids\')', 'vintage-sneakers retro-sneakers old-school-sneakers deadstock vintage-kicks vintage-adidas vintage-nike vintage-jordans'),
      micro('sh-mens-boots', 'Men\'s Boots (Timberland, Chelsea, Work, Combat, Winter/Snow, Cowboy & Dress)', 'mens-boots mens-boot combat-boots combat-boot mens-combat-boots'),
      micro('sh-womens-boots', 'Women\'s Boots (Ankle, Knee-High, Over-the-Knee, UGG & Shearling, Chelsea, Rain, Winter & Heeled)', 'womens-boots womens-boot ankle-boots ankle-boot knee-high-boots knee-high-boot over-the-knee-boots over-the-knee-boot thigh-high-boots womens-ankle-boots womens-combat-boots heeled-boots heeled-boot booties'),
      micro('sh-kids-boots', 'Children\'s & Toddler Boots (Rain, Snow, Winter & Everyday)', 'kids-boots kids-boot childrens-boots childrens-boot toddler-boots toddler-boot youth-boots boys-boots girls-boots kids-rain-boots kids-snow-boots kids-winter-boots childrens-rain-boots childrens-snow-boots childrens-winter-boots toddler-rain-boots toddler-snow-boots baby-boots infant-boots'),
      micro('shoe-boots', 'Chelsea & Dress Boots', 'chelsea-boots chelsea-boot dress-boots dress-boot mens-chelsea-boots womens-chelsea-boots mens-dress-boots paddock-boots riding-boots boot boots'),
      micro('shoe-dress', 'Dress Shoes & Oxfords (Derbys, Brogues, Monk Straps)', 'oxford oxfords dress-shoes dress-shoe mens-dress-shoes monk-strap derby derbys brogues wingtip wingtips cap-toe'),
      micro('shoe-sandals', 'Sandals, Slides & Flip-Flops', 'sandal sandals flip-flops slides slide birkenstock birkenstocks crocs gladiator-sandals sport-sandals'),
      micro('shoe-loafers', 'Loafers & Moccasins', 'loafer loafers moccasin moccasins penny-loafers driving-shoes boat-shoes boat-shoe slip-ons mules everyday-shoes shoe shoes'),
      micro('fw-ugg', 'UGG Boots & Shearling / Sheepskin Boots', 'ugg uggs ugg-boots ugg-classic ugg-tasman ugg-neumel ugg-ultra-mini ugg-tazz ugg-platform shearling-boots sheepskin-boots'),
      micro('fw-timberland', 'Timberland Boots (6-Inch, Premium & More)', 'timberland timberlands timbs timberland-boots timberland-6-inch wheat-timbs'),
      micro('fw-docs', 'Doc Martens / Dr. Martens', 'doc-martens doc-marten dr-martens dr-marten drmartens docs 1460 1461'),
      micro('fw-snow-rain', 'Snow, Winter & Rain Boots', 'snow-boots snow-boot winter-boots winter-boot rain-boots rain-boot duck-boots bean-boots hunter-boots wellies wellingtons sorel muck-boots galoshes mens-snow-boots mens-winter-boots mens-rain-boots womens-rain-boots womens-winter-boots womens-snow-boots'),
      micro('fw-work-hiking', 'Work & Hiking Boots', 'work-boots work-boot hiking-boots hiking-boot steel-toe steel-toe-boots trail-boots red-wing carhartt-boots wolverine merrell keen salomon mens-work-boots mens-hiking-boots'),
      micro('fw-western', 'Cowboy & Western Boots', 'cowboy-boots cowboy-boot western-boots western-boot cowgirl-boots ariat justin-boots lucchese roper-boots mens-cowboy-boots'),
      micro('fw-mens-sneakers', 'Men\'s Sneakers', 'mens-sneakers mens-sneaker mens-shoes mens-kicks mens-trainers mens-casual-shoes'),
      micro('fw-womens-sneakers', 'Women\'s Sneakers', 'womens-sneakers womens-sneaker womens-shoes womens-kicks womens-trainers womens-casual-shoes'),
      micro('fw-performance', 'Running, Basketball & Training Shoes', 'running-shoes running-shoe runners basketball-shoes basketball-shoe training-shoes training-shoe cross-trainers gym-shoes tennis-shoes court-shoes volleyball-shoes pickleball-shoes track-spikes'),
      micro('fw-luxury', 'Luxury & Designer Shoes', 'designer-shoes designer-shoe luxury-shoes luxury-shoe designer-sneakers luxury-sneakers designer-heels louboutin christian-louboutin red-bottoms jimmy-choo manolo-blahnik golden-goose common-projects ferragamo tods valentino-garavani'),
      micro('fw-heels', 'Heels & Pumps', 'heels heel pumps pump stilettos stiletto wedges womens-heels high-heels platform-heels block-heels kitten-heels'),
      micro('fw-flats', 'Flats & Ballet Shoes', 'flats flat ballet-flats ballet-shoes mary-janes d-orsay slingbacks'),
      micro('fw-slippers', 'Slippers & Clogs', 'slipper slippers house-slippers clog clogs mule-slippers indoor-shoes'),
      micro('fw-cleats-skate', 'Sports Cleats & Skate Shoes', 'cleats cleat soccer-cleats football-cleats baseball-cleats lacrosse-cleats skate-shoes skateboarding-shoes'),
    ],
  },
  {
    id: 'holiday',
    name: 'Party, Wedding, Event & Holiday Decor',
    search: 'party and seasonal store',
    micros: [
      micro('hol-christmas', 'Christmas Trees & Decor', 'holiday-decorations holiday-decoration holiday-decor christmas xmas tree trees santa nativity stockings advent'),
      micro('hol-halloween', 'Halloween Decor & Costumes', 'halloween pumpkin costume costumes spooky skeleton'),
      micro('hol-hanukkah', 'Hanukkah & Seasonal Decor', 'hanukkah menorah dreidel easter valentines thanksgiving diwali seasonal'),
      micro('hol-lights', 'String Lights & Wreaths', 'string-lights fairy-lights wreath wreaths garland lights'),
      micro('hol-ornaments', 'Ornaments', 'christmas-ornaments ornament ornaments bauble baubles'),
      micro('hol-party', 'Party & Event Decor', 'party balloons banner streamers centerpiece tablecloth confetti event-decor'),
      micro('hol-wedding', 'Wedding, Bridal & Reception Decor', 'wedding wedding-decor wedding-decorations bridal bridal-shower centerpieces arch wedding-arch table-numbers guest-book cake-topper favors wedding-favors'),
      micro('hol-events', 'Event Supplies, Backdrops & Photo Booth Props', 'backdrop backdrops photo-booth photo-booth-props event-supplies party-supplies tent-lights chair-covers table-runners'),
    ],
  },
  {
    id: 'clothing',
    name: 'Clothing & Wardrobe — Designer, Luxury & Streetwear, Vintage, Old & New',
    search: 'clothing store',
    micros: [
      micro('cl-luxury', 'Luxury, Designer & Streetwear Brands (Louis Vuitton, Gucci, Prada, Dior, Chanel, Moncler, Canada Goose, Supreme, Off-White, Fear of God, Stone Island, Arc\'teryx)', 'louis-vuitton lv gucci prada dior chanel balenciaga saint-laurent ysl bottega-veneta burberry fendi celine givenchy versace moncler canada-goose supreme off-white offwhite fear-of-god essentials stone-island arcteryx arc-teryx designer-clothing luxury-clothing streetwear luxury-apparel designer-apparel'),
      micro('cl-blazers', 'Blazers & Suits', 'blazer blazers suit suits tuxedo sport-coat suit-jacket three-piece'),
      micro('cl-dress-pants', 'Dress Pants & Trousers', 'dress-pants dress-pant slacks trousers chinos khakis dress-trousers'),
      micro('cl-dresses', 'Dresses & Skirts', 'dress dresses gown gowns skirt skirts sundress maxi cocktail-dress prom jumpsuit jumpsuits womens-romper formal-dress evening-dress evening-gown maxi-dress'),
      micro('cl-jeans', 'Jeans & Denim (Vintage, Old & New)', 'jeans jean denim levis wrangler'),
      micro('cl-fur', 'Fur Coats & Fur / Faux-Fur Jackets (Real & Faux)', 'fur-coat fur-coats fur-jacket fur-jackets faux-fur faux-fur-coat faux-fur-jacket mink sable fox-fur rabbit-fur fur-vest fur-stole fur-collar real-fur'),
      micro('cl-peacoats', 'Pea Coats, Wool Overcoats & Trench Coats', 'pea-coat pea-coats peacoat peacoats overcoat overcoats wool-coat wool-coats wool-overcoat topcoat topcoats trench-coat trench-coats trenchcoat camel-coat duffle-coat'),
      micro('cl-womens-jackets', 'Women\'s Jackets & Coats', 'womens-jacket womens-jackets womens-coat womens-coats women-jacket women-jackets women-coat women-coats ladies-jacket ladies-jackets ladies-coat ladies-coats womens-outerwear'),
      micro('cl-mens-jackets', 'Men\'s Jackets & Coats', 'mens-jacket mens-jackets mens-coat mens-coats men-jacket men-jackets men-coat men-coats guys-jacket mens-outerwear'),
      micro('cl-leather-shearling', 'Leather, Shearling & Bomber Jackets', 'leather-jacket leather-jackets leather-coat shearling shearling-jacket shearling-coat suede-jacket moto-jacket biker-jacket bomber bombers bomber-jacket flight-jacket'),
      micro('cl-puffers', 'Puffer & Down Jackets, Parkas', 'puffer puffers puffer-jacket puffer-coat down-jacket down-jackets down-coat parka parkas quilted-jacket'),
      micro('cl-accessories', 'Scarves, Ties, Bow Ties, Belts, Hats & Gloves (Men\'s & Women\'s)', 'tie neckties necktie bow-tie bow-ties silk-tie silk-ties mens-ties pocket-square cufflinks suspenders belts leather-belt mens-belt womens-belt dress-belt hat hats baseball-cap snapback fedora bucket-hat headband bandana shawl'),
      micro('outerwear', 'Jackets & Coats (Old & New, Vintage & Designer)', 'jacket jackets coat coats vest windbreaker denim-jacket raincoat varsity denim-jackets jean-jacket'),
      micro('tops', 'Shirts & Tops', 'shirt shirts tee tees t-shirt t-shirts blouse blouses polo polos top tops tank henley jersey button-down dress-shirt button-up tunic camisole'),
      micro('cl-sweaters', 'Sweaters & Activewear', 'sweater sweaters sweatshirt sweatshirts hoodie hoodies cardigan pullover knit activewear sweatpants tracksuit yoga-pants athleisure workout cashmere turtleneck turtlenecks knitwear wool-sweater cashmere-sweater sweater-vest'),
      micro('bottoms', 'Shorts, Pants & Other Bottoms', 'pants shorts joggers cargo cargos leggings'),
      micro('shoes', 'Shoes & sneakers (older listings)', 'shoes sneakers boots jordan jordans dunks heels loafers'),
      micro('bags', 'Bags & accessories (older listings)', 'hat cap belt'),
      micro('cl-belts-mens-designer', 'Men\'s Designer Belts (Hermès, Gucci, Louis Vuitton, Salvatore Ferragamo, Burberry, Prada, Dior, Versace, Bottega Veneta, Saint Laurent, Fendi, Chrome Hearts, Goyard)', 'mens mens-designer-belt mens-designer-belts designer-belt designer-belts luxury-belt luxury-belts reversible-belt hermes-belt hermes-belts gucci-belt gucci-belts louis-vuitton-belt louis-vuitton-belts lv-belt lv-belts ferragamo-belt ferragamo-belts salvatore-ferragamo-belt salvatore-ferragamo-belts burberry-belt burberry-belts prada-belt prada-belts dior-belt dior-belts versace-belt versace-belts bottega-veneta-belt bottega-veneta-belts saint-laurent-belt saint-laurent-belts ysl-belt ysl-belts fendi-belt fendi-belts chrome-hearts-belt chrome-hearts-belts goyard-belt goyard-belts balenciaga-belt balenciaga-belts givenchy-belt givenchy-belts armani-belt armani-belts dolce-gabbana-belt dolce-gabbana-belts tom-ford-belt tom-ford-belts off-white-belt off-white-belts cartier-belt cartier-belts'),
      micro('cl-belts-mens', 'Men\'s Non-Designer & Everyday Belts (Leather, Dress, Casual, Braided, Work, Canvas)', 'mens-belt mens-belts mens-leather-belt mens-dress-belt mens-casual-belt mens-braided-belt mens-work-belt mens-canvas-belt mens belt belts leather-belt dress-belt braided-belt canvas-belt web-belt work-belt casual-belt'),
      micro('cl-belts-womens-designer', 'Women\'s Designer Belts (Chanel, Hermès, Gucci, Dior, Louis Vuitton, Celine, Prada, Saint Laurent, Bottega Veneta, Versace, Fendi, Ferragamo, Valentino)', 'womens womens-designer-belt womens-designer-belts designer-belt designer-belts luxury-belt luxury-belts chanel-belt chanel-belts hermes-belt hermes-belts gucci-belt gucci-belts dior-belt dior-belts louis-vuitton-belt louis-vuitton-belts lv-belt lv-belts celine-belt celine-belts prada-belt prada-belts saint-laurent-belt saint-laurent-belts ysl-belt ysl-belts bottega-veneta-belt bottega-veneta-belts versace-belt versace-belts fendi-belt fendi-belts ferragamo-belt ferragamo-belts salvatore-ferragamo-belt salvatore-ferragamo-belts valentino-belt valentino-belts miu-miu-belt miu-miu-belts chloe-belt chloe-belts givenchy-belt givenchy-belts balenciaga-belt balenciaga-belts burberry-belt burberry-belts'),
      micro('cl-belts-womens', 'Women\'s Non-Designer & Everyday Belts (Leather, Waist, Chain, Dress, Casual)', 'womens-belt womens-belts womens-leather-belt womens-waist-belt womens-chain-belt womens-dress-belt womens-casual-belt womens belt belts waist-belt chain-belt wide-belt skinny-belt'),
    ],
  },
  {
    id: 'gloves-winter',
    name: 'Gloves, Scarves & Winter Accessories',
    search: 'clothing store',
    micros: [
      micro('gl-mens', 'Men\'s Gloves', 'mens-gloves mens-glove men-gloves guys-gloves mens-mittens'),
      micro('gl-womens', 'Women\'s Gloves', 'womens-gloves womens-glove women-gloves ladies-gloves womens-mittens'),
      micro('gl-kids', 'Kids\' Gloves & Mittens', 'kids-gloves kids-glove childrens-gloves toddler-gloves youth-gloves kids-mittens baby-mittens toddler-mittens'),
      micro('gl-leather', 'Leather & Dress Gloves', 'leather-gloves leather-glove dress-gloves driving-gloves suede-gloves lambskin-gloves cashmere-lined-gloves opera-gloves'),
      micro('gl-winter', 'Winter, Snow & Ski Gloves', 'winter-gloves winter-glove snow-gloves ski-gloves snowboard-gloves insulated-gloves touchscreen-gloves thermal-gloves fleece-gloves'),
      micro('gl-work-sports', 'Work & Sports Gloves', 'work-gloves gardening-gloves batting-gloves golf-gloves football-gloves receiver-gloves goalie-gloves goalkeeper-gloves boxing-gloves mma-gloves cycling-gloves weightlifting-gloves gym-gloves'),
      micro('gl-winter-hats', 'Scarves, Beanies & Winter Hats', 'scarf scarves beanie beanies winter-hat winter-hats knit-hat earmuffs ear-muffs neck-warmer balaclava ski-mask pom-pom-hat'),
      micro('gl-all', 'Gloves & Mittens (All Kinds)', 'gloves glove mittens mitten'),
    ],
  },
  {
    id: 'electronics',
    name: 'Electronics & Tech',
    search: 'electronics store',
    micros: [
      micro('phones', 'Phones & Flip Phones (Old & New)', 'phone phones iphone android pixel smartphone galaxy oneplus flip-phone flip-phones razr nokia blackberry feature-phone'),
      micro('phone-cases', 'Phone Cases & Accessories (Any Phone, Old & New)', 'phone iphone android pixel galaxy case cases phone-case phone-cases popsocket magsafe phone-accessories phone-grip phone-stand phone-ring phone-holder wallet-case'),
      micro('device-cases', 'Screen Protectors & Device Cases (Phone, Tablet, iPad, Kindle, Laptop — Old & New)', 'screen-protector screen-protectors tempered-glass case cases tablet-case ipad-case kindle-case laptop-case laptop-sleeve macbook-case macbook-sleeve tablet-cover ipad-cover smart-folio device-case device-cases keyboard-case'),
      micro('ereaders', 'Kindles, E-Readers & Amazon Tablets (Fire, Old & New)', 'kindle kindles e-reader ereader e-readers kobo nook fire-tablet fire-hd amazon-tablet paperwhite oasis kindle-fire fire-stick fire-tv'),
      micro('tablets', 'Tablets & iPads', 'tablet tablets ipad ipads galaxy-tab samsung-galaxy-tab samsung-tab'),
      micro('ipods', 'iPods & Portable Music Players', 'ipod ipods ipod-classic ipod-nano ipod-mini ipod-shuffle ipod-touch ipod-video walkman discman mp3 mp3-player zune portable-music-player'),
      micro('wearables', 'Wearables & Fitness Trackers', 'wearable wearables fitness-tracker activity-tracker smart-ring vr-headset'),
      micro('computers', 'Laptops & Computers', 'laptop laptops macbook computer computers pc desktop chromebook  imac notebook-computer notebook-pc'),
      micro('pc-parts', 'PC Parts, GPUs, Hard Drives & Rebuilt PCs', 'gpu gpus graphics-card video-card nvidia geforce rtx gtx radeon amd ryzen intel cpu cpus ram motherboard hard-drive hard-drives hdd ssd nvme external-drive power-supply psu pc-case rebuilt rebuilt-pc custom custom-pc built-pc refurbished-pc'),
      micro('tvs', 'TVs & Monitors', 'tv tvs television televisions monitor monitors qled 4k smart-tv'),
      micro('peripherals', 'Keyboards, Mice, Apple Pencils & Peripherals', 'keyboard keyboards mouse mice trackpad magic-mouse magic-keyboard laptop-mouse computer-mouse laptop-keyboard computer-keyboard magic-trackpad apple-pencil stylus surface-pen webcam webcams hub hubs usb-hub usb-c-hub docking-station dock mousepad gaming-mouse gaming-keyboard'),
      micro('gaming-headsets', 'Gaming & Classic Headsets (Wired & Wireless, Old & New)', 'gaming-headset gaming-headsets headset headsets turtle-beach astro razer-kraken hyperx-cloud steelseries chat-headset'),
      micro('headphones', 'Earphones, Earbuds & Headphones (Wired & Wireless)', 'headphones headphone earphone earphones earbud earbuds in-ear wired wireless bluetooth-earbuds airpods beats bose sony sennheiser jbl skullcandy jabra'),
      micro('audio', 'Smart Speakers, Voice Assistants & Audio (Echo, Alexa, Google Nest, HomePod, Apple TV)', 'jbl-speaker bluetooth-speaker speaker speakers soundbar turntable record-player amp echo alexa smart-home google-home sonos smart-speaker echo-dot echo-show google-nest nest-hub nest-mini nest homepod homepod-mini apple-tv voice-assistant smart-display'),
      micro('chargers', 'Chargers, Outlet Plugs, Power Strips & Adapters', 'charger chargers cable cables power-bank powerbank adapter adapters usb usb-c lightning charging cord outlet-plug outlet-plugs plug plugs power-strip power-strips surge-protector extension-cord outlet-adapter travel-adapter wall-charger wall-plug charging-station phone-charger iphone-charger ipad-charger laptop-charger macbook-charger wireless-charger magsafe-charger'),
      micro('networking', 'Routers, Modems & Networking (Wi-Fi, Mesh, Switches)', 'router routers wifi wi-fi cable-modem modem modems mesh mesh-wifi network-switch ethernet-switch poe-switch access-point range-extender wifi-extender netgear linksys tp-link eero orbi ubiquiti ethernet ethernet-cable networking'),
      micro('gaming', 'Gaming PCs & gear', 'gaming-pc gaming-headset gaming-mouse gaming-keyboard'),
      micro('cameras', 'Cameras, Lenses & Film/Polaroid (older listings)', ''),
      micro('apple-ms', 'Apple & Microsoft Gear (Apple TV, HomePod, Surface, AirTag)', 'apple microsoft surface surface-pro surface-laptop surface-go airtag airtags apple-tv homepod imac-pro time-capsule'),
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen & Dining',
    search: 'kitchen supply store',
    micros: [
      micro('cookware', 'Pots & pans', 'pot pan skillet dutch wok cast-iron'),
      micro('appliances', 'Air Fryers & Small Kitchen Appliances (Air Fryers, Blenders, Instant Pots, Toasters, Stand Mixers, Microwaves)', 'blender blenders mixer mixers stand-mixer toaster toasters toaster-oven kettle airfryer air-fryer air-fryers fryer microwave microwaves instant instant-pot instantpot pressure-cooker slow-cooker crockpot rice-cooker waffle-maker juicer food-processor appliance appliances kitchenaid ninja cuisinart'),
      micro('coffee', 'Coffee Makers, Keurig, Nespresso (Old & New) & Espresso/Cappuccino Machines', 'espresso coffee coffee-maker coffee-makers coffeemaker maker keurig nespresso vertuo original-line cappuccino cappuccino-maker latte espresso-machine milk-frother frother drip-coffee grinder french-press moka teapot pour-over'),
      micro('kitchen-barware', 'Cocktail Bar Sets, Barware & Glassware', 'cocktail cocktails cocktail-set bar-set bar-cart barware shaker cocktail-shaker jigger muddler decanter wine-glass wine-glasses glassware whiskey-glasses tumbler tumblers coupe flute flutes bar-tools corkscrew ice-bucket'),
      micro('tableware', 'Plates, glasses & cutlery', 'plates bowls glasses mugs cutlery knives flatware dishes'),
    ],
  },
  {
    id: 'office',
    name: 'Office, School, Stationery & Desk Supplies',
    search: 'office supply store',
    micros: [
      micro('office-seating', 'Office chairs', 'aeron ergonomic task office-chair'),
      micro('office-desks', 'Desks & workstations', 'standing workstation sit-stand'),
      micro('office-tech', 'Printers & office tech', 'scanner projector whiteboard shredder'),
      micro('office-supplies', 'Filing & Office Supplies', 'filing file-cabinet supplies'),
      micro('office-school', 'School Supplies, Calculators & Classroom Gear', 'school-supplies calculator calculators graphing-calculator classroom lunchbox lunch-box pencil-case school-bag art-supplies-school'),
      micro('office-desk', 'Desk Accessories & Organizers', 'desk-pad desk-mat desk-accessories letter-tray pen-holder desk-caddy monitor-stand bookends paperweight name-plate'),
    ],
  },
  {
    id: 'restaurant-bar',
    name: 'Restaurant & bar pieces',
    search: 'restaurant supply store',
    micros: [
      micro('barware', 'Barware', 'shaker jigger barware cocktail decanter tap keg'),
      micro('bar-seating', 'Bar stools & booths', 'barstool barstools booth banquette'),
      micro('commercial-kitchen', 'Commercial kitchen', 'commercial fryer griddle range hood walk-in prep'),
      micro('signage', 'Signs & menus', 'sign signage menu chalkboard'),
    ],
  },
  {
    id: 'hotel',
    name: 'Hotel pieces',
    search: 'hotel liquidation furniture',
    micros: [
      micro('hotel-linens', 'Linens & towels', 'linens duvet robe robes'),
      micro('hotel-room', 'Room furniture', 'luggage-rack armoire minibar'),
      micro('hotel-lobby', 'Lobby pieces', 'lobby reception planter'),
    ],
  },
  {
    id: 'movies',
    name: 'Vinyl Records, CDs, DVDs, Blu-Rays, VHS & Physical Media',
    search: 'record and video store',
    micros: [
      micro('mov-dvd', 'DVDs & Rare/Out-of-Print DVDs', 'dvd dvds out-of-print oop rare-dvd'),
      micro('mov-bluray', 'Blu-ray & 4K UHD', 'blu-ray bluray blu-rays blurays 4k-uhd uhd 4k-blu-ray'),
      micro('mov-vhs', 'VHS Tapes & Rare/Sealed VHS', 'vhs vhs-tape vhs-tapes betamax videotape videotapes'),
      micro('mov-boxsets', 'Box Sets, Steelbooks & Collector Editions', 'box-set boxset steelbook steelbooks collector collectors collectors-edition criterion limited-edition-set'),
      micro('mov-vinyl', 'Classic Vinyl Records (All Artists & Eras)', 'vinyl record records lp lps 45 45s 12-inch first-pressing album-vinyl classic-vinyl'),
      micro('mov-cds', 'Music CDs & Box Sets', 'cd cds compact-disc cd-box-set music-cd music-cds album-cd'),
      micro('mov-music', 'Cassettes & Other Music Media', 'cassette cassettes tape-album 8-track minidisc mixtape'),
    ],
  },
  {
    id: 'media',
    name: 'Books, Stationery, Comics & Magazines',
    search: 'bookstore record store',
    micros: [
      micro('books', 'Books', 'book books novel hardcover paperback textbook cookbook'),
      micro('comics', 'Comics & Manga', 'comic comics book manga graphic-novel'),
      micro('magazines', 'Magazines & Zines', 'magazine magazines zine zines'),
      micro('stationery', 'Pens, Stationery, Notepads & Office Supplies (Pens, Notebooks, Planners, Desk Organizers)', 'spiral-notebook notebook-paper pen pens pencils marker markers notebook notebooks notepad notepads planner planners journal journals stationery sticky-notes post-it desk-organizer organizer binder binders stapler highlighter highlighters paper-clips envelope envelopes label-maker diary'),
      micro('vinyl', 'Vinyl & records', ''),
      micro('games', 'Board games & puzzles (older listings)', ''),
    ],
  },
  {
    id: 'video-games',
    name: 'Video Games & Retro Gaming',
    search: 'video game store',
    micros: [
      micro('vg-ps5-games', 'PS5 Games (PlayStation 5 Discs & Digital-Code Editions)', 'ps5 ps5-game ps5-games playstation-5-game playstation-5-games playstation5-games ps5-disc'),
      micro('vg-ps5-consoles', 'PS5 Consoles — PS5, PS5 Slim, PS5 Pro, Digital Edition & PlayStation Portal', 'ps5-console ps5-consoles ps5-system ps5-systems ps5-slim ps5-pro ps5-digital ps5-bundle playstation-5-console playstation-5-slim playstation-5-pro playstation-portal ps-portal ps5-disc-edition'),
      micro('vg-ps5-controllers', 'PS5 Controllers & Accessories (DualSense, DualSense Edge, Headsets, Docks)', 'dualsense dualsense-edge ps5-controller ps5-controllers ps5-headset pulse-3d ps5-charging-dock ps5-dock ps5-accessories playstation-5-controller ps5-camera'),
      micro('vg-ps4-games', 'PS4 Games', 'ps4 ps4-game ps4-games playstation-4-game playstation-4-games playstation4-games'),
      micro('vg-ps4-consoles', 'PS4 Consoles — PS4, PS4 Slim & PS4 Pro', 'ps4-console ps4-consoles ps4-system ps4-slim ps4-pro ps4-bundle playstation-4-console playstation-4-pro playstation-4-slim'),
      micro('vg-ps4-controllers', 'PS4 Controllers & Accessories (DualShock 4, Headsets, PSVR)', 'dualshock-4 dualshock4 ds4 ps4-controller ps4-controllers ps4-headset psvr ps4-camera playstation-4-controller'),
      micro('vg-ps3-games', 'PS3 Games', 'ps3 ps3-game ps3-games playstation-3-game playstation-3-games playstation3-games'),
      micro('vg-ps3-consoles', 'PS3 Consoles — Fat, Slim & Super Slim', 'ps3-console ps3-consoles ps3-system ps3-slim ps3-super-slim ps3-fat ps3-bundle playstation-3-console playstation-3-slim'),
      micro('vg-ps3-controllers', 'PS3 Controllers & Accessories (DualShock 3, Sixaxis, Move)', 'dualshock-3 dualshock3 sixaxis ps3-controller ps3-controllers ps3-move ps3-headset playstation-3-controller'),
      micro('vg-ps2-games', 'PS2 Games', 'ps2 ps2-game ps2-games playstation-2-game playstation-2-games playstation2-games'),
      micro('vg-ps2-consoles', 'PS2 Consoles — Fat & Slim', 'ps2-console ps2-consoles ps2-system ps2-slim ps2-fat ps2-bundle playstation-2-console playstation-2-slim'),
      micro('vg-ps2-controllers', 'PS2 Controllers & Accessories (DualShock 2, Memory Cards)', 'dualshock-2 dualshock2 ps2-controller ps2-controllers ps2-memory-card ps2-multitap playstation-2-controller'),
      micro('vg-ps1-games', 'PS1 Games (PlayStation 1 / PSX)', 'ps1 psx psone ps1-game ps1-games psx-game psx-games playstation-1-game playstation-1-games playstation-game playstation-games'),
      micro('vg-ps1-consoles', 'PS1 Consoles — PlayStation, PSone', 'ps1-console ps1-consoles ps1-system psone-console psx-console playstation-1-console playstation-console ps1-bundle'),
      micro('vg-ps1-controllers', 'PS1 Controllers & Accessories (DualShock, Memory Cards)', 'ps1-controller ps1-controllers psx-controller dual-analog dualshock-1 ps1-memory-card playstation-1-controller'),
      micro('vg-psp-games', 'PSP Games & UMD Discs', 'psp psp-game psp-games umd umd-game umd-games playstation-portable-game playstation-portable-games'),
      micro('vg-psp-consoles', 'PSP Consoles — PSP-1000, 2000, 3000, Go & Street', 'psp-console psp-consoles psp-system psp-1000 psp-2000 psp-3000 psp-go psp-street psp-bundle playstation-portable playstation-portable-console'),
      micro('vg-vita-games', 'PS Vita Games', 'vita vita-game vita-games ps-vita-game ps-vita-games psvita-game psvita-games psp-vita-game psp-vita-games playstation-vita-game playstation-vita-games'),
      micro('vg-vita-consoles', 'PS Vita Consoles — Vita 1000, 2000, Slim & PS TV', 'vita-console vita-consoles ps-vita-console psvita-console ps-vita ps-vita-1000 ps-vita-2000 ps-vita-slim psvita playstation-vita vita-system vita-oled psp-vita-console ps-tv'),
      micro('vg-xsx-games', 'Xbox Series X Games', 'xbox-series-x-game xbox-series-x-games series-x-game series-x-games xbox-series-xs-games xbox-series-x-s-games'),
      micro('vg-xss-games', 'Xbox Series S Games', 'xbox-series-s-game xbox-series-s-games series-s-game series-s-games'),
      micro('vg-xone-games', 'Xbox One X & Xbox One Games', 'xbox-one-game xbox-one-games xbox-one-x-game xbox-one-x-games xbox-one-s-game xbox-one-s-games one-x-game one-x-games'),
      micro('vg-x360-games', 'Xbox 360 Games', 'xbox-360 xbox360 x360 xbox-360-game xbox-360-games 360-game 360-games x360-game x360-games'),
      micro('vg-xog-games', 'Original Xbox Games', 'original-xbox-game original-xbox-games og-xbox-game og-xbox-games xbox-classic-game xbox-classic-games xbox-1st-gen-game'),
      micro('vg-xsx-consoles', 'Xbox Series X Consoles', 'xbox-series-x xbox-series-x-console series-x-console xbox-series-x-digital xbox-series-x-bundle xbox-series-x-1tb xbox-series-x-2tb'),
      micro('vg-xss-consoles', 'Xbox Series S Consoles', 'xbox-series-s xbox-series-s-console series-s-console xbox-series-s-512gb xbox-series-s-1tb xbox-series-s-bundle'),
      micro('vg-xone-consoles', 'Xbox One X, One S & Xbox One Consoles', 'xbox-one-x xbox-one-x-console xbox-one-s xbox-one-s-console xbox-one-console xbox-one-system xbox-one-bundle one-x-console one-s-console'),
      micro('vg-x360-consoles', 'Xbox 360 Consoles — Fat, Slim (S), E, Elite & Arcade', 'xbox-360-console xbox-360-consoles xbox-360-system xbox-360-slim xbox-360-s xbox-360-e xbox-360-elite xbox-360-arcade xbox-360-bundle 360-console 360-consoles x360-console'),
      micro('vg-xog-consoles', 'Original Xbox Consoles', 'original-xbox original-xbox-console og-xbox-console xbox-classic-console xbox-og xbox-1st-gen original-xbox-system'),
      micro('vg-xbox-controllers', 'Xbox Controllers & Accessories (Wireless, Elite, Adaptive, Expansion Cards, Headsets)', 'xbox-controller xbox-wireless-controller xbox-elite xbox-elite-controller xbox-elite-series-2 xbox-adaptive-controller xbox-one-controller xbox-series-controller series-x-controller series-s-controller xbox-expansion-card storage-expansion-card seagate-expansion-card xbox-headset xbox-play-and-charge xbox-charging-station'),
      micro('vg-x360-controllers', 'Xbox 360 & Original Xbox Controllers & Accessories', 'xbox-360-controller xbox-360-controllers xbox-360-wireless-controller xbox-360-headset xbox-360-kinect kinect xbox-360-memory-card og-xbox-controller xbox-duke xbox-s-controller'),
      micro('vg-gamecube', 'Nintendo GameCube (Games, Consoles & Controllers)', 'gamecube nintendo-gamecube gamecube-game gamecube-games gamecube-console gamecube-controller gc'),
      micro('vg-sega', 'Sega Genesis, Saturn, Master System, Game Gear & Sega CD', 'genesis sega-genesis mega-drive megadrive saturn sega-saturn master-system sega-master-system game-gear sega-game-gear sega-cd 32x sega'),
      micro('vg-steamdeck', 'Steam Deck & Handheld Gaming PCs (ROG Ally, Legion Go)', 'steam-deck steamdeck steam-deck-oled rog-ally rog-ally-x legion-go handheld-pc'),
      micro('vg-ps5', 'PS5 — General (Mixed Consoles, Games & Controllers)', 'playstation-5 playstation5'),
      micro('vg-xbox-classic', 'Original Xbox & Xbox 360 — General (Mixed Consoles, Games & Controllers)', 'legacy-xbox'),
      micro('vg-xbox', 'Xbox One & Xbox Series X|S — General (Mixed Consoles, Games & Controllers)', 'xbox'),
      micro('vg-switch', 'Nintendo Switch Games & Consoles', 'switch joy-con'),
      micro('vg-switch2', 'Nintendo Switch 2 Games & Consoles', 'switch-2 switch2 switch'),
      micro('vg-ds', 'Nintendo DS, 2DS & 3DS', 'ds 2ds 3ds nintendo-ds dsi ds-lite new-3ds'),
      micro('vg-gameboy', 'Game Boy / GBC / Game Boy Advance (GBA)', 'game-boy gameboy gba gbc gb game-boy-color game-boy-advance gameboy-advance gameboy-color'),
      micro('vg-n64', 'Nintendo 64 (N64)', 'n64 nintendo-64 nintendo64'),
      micro('vg-dreamcast', 'Sega Dreamcast', 'dreamcast'),
      micro('vg-ps', 'PlayStation 1–4, PSP & Vita — General (Mixed Consoles, Games & Controllers)', 'playstation'),
      micro('vg-wii', 'Nintendo Wii & Wii U (Games, Consoles & Controllers)', 'wii wii-u wiiu nintendo-wii nintendo-wii-u wiimote wii-remote nunchuk wii-fit wii-sports gamepad'),
      micro('vg-retro', 'Retro Classics (NES, SNES, GameCube, Sega Genesis, Saturn, Atari)', 'nes snes super-nintendo gamecube genesis saturn atari master-system retro'),
      micro('vg-controllers', 'Controllers', 'controller controllers joystick gamepad'),
      micro('vg-cases', 'Console & Handheld Cases (Nintendo Switch, Game Boy, DS/3DS, Carrying Cases) & Gaming Headsets', 'switch-case nintendo-switch-case game-boy-case gameboy-case ds-case 3ds-case console-case handheld-case carrying-case travel-case game-case game-cases controller-case console-bag xbox-headset ps5-headset playstation-headset nintendo-headset console-headset case'),
      micro('vg-oldcarts', 'Old & Rare Video Game Cartridges', 'cartridge cartridges cart carts rare loose-cart retro-game sealed-game'),
      micro('vg-collectibles', 'Accessories & CIB Collectibles', 'cib disc discs memory-card amiibo complete-in-box'),
    ],
  },
  {
    id: 'hair-beauty',
    name: 'Hair, Beauty & Personal Care',
    search: 'beauty supply store',
    micros: [
      micro('hair-dryers', 'Blow Dryers & Hair Dryers', 'blow-dryer blowdryer hair-dryer dryer dryers dyson hair-diffuser'),
      micro('hair-styling', 'Flat Irons, Curling Irons & Styling Tools', 'flat-iron straightener straighteners curling-iron curling-wand wand curler curlers styling crimper hot-comb'),
      micro('hair-clippers', 'Clippers, Trimmers & Brushes', 'clippers clipper trimmer trimmers shaver hairbrush hair-brush brush comb detangler'),
      micro('hair-products', 'Hair Products & Supplies (Sealed/Unused)', 'shampoo conditioner gel hairspray hair-spray pomade mousse serum hair-oil hair-products hair-dye extensions wig wigs scrunchie hair-ties'),
      micro('skincare', 'Skincare & Personal Care (Untouched / Factory-Sealed)', 'skincare moisturizer sunscreen cleanser razor toothbrush'),
      micro('hb-makeup', 'Makeup & Cosmetics (Untouched / Factory-Sealed)', 'makeup cosmetics cosmetic lipstick lipsticks foundation eyeshadow eyeshadow-palette palette palettes mascara blush concealer primer bronzer lip-gloss lipgloss makeup-brush makeup-brushes beauty-blender'),
      micro('hb-fragrance', 'Cologne, Perfumes & Fragrances (Unused / Sealed)', 'chanel-perfume chanel-fragrance dior-perfume dior-fragrance cologne-chanel perfume-chanel cologne colognes perfume perfumes fragrance fragrances eau-de-parfum eau-de-toilette parfum body-mist body-spray'),
      micro('hb-hygiene', 'Deodorant & Personal Hygiene (Untouched / Factory-Sealed)', 'deodorant deodorants antiperspirant antiperspirants body-wash shower-gel body-lotion lotion bath-products soap feminine-hygiene'),
    ],
  },
  {
    id: 'dog-supplies',
    name: 'Dog Supplies',
    search: 'pet supply store',
    micros: [
      micro('dog-bowls', 'Dog Bowls & Water Bowls', 'dog dogs puppy bowl bowls water-bowl feeder'),
      micro('dog-containers', 'Food Containers & Storage', 'dog dogs puppy container containers dog-storage-bin dog-bin dispenser'),
      micro('dog-food', 'Dog Food & Treats (Sealed)', 'dog dogs puppy food treats treat kibble chews'),
      micro('dog-toys', 'Unused & Clean Dog Toys', 'dog dogs puppy toy toys chew ball rope squeaky fetch'),
      micro('dog-clothes', 'Dog Clothes & Coats', 'dog dogs puppy clothes clothing coat coats sweater jacket raincoat hoodie costume'),
      micro('dog-leashes', 'Leashes, Collars & Harnesses', 'dog dogs puppy leash leashes collar collars harness harnesses lead'),
      micro('dog-beds', 'Dog Beds, Crates & Carriers', 'dog dogs puppy bed beds crate crates carrier carriers kennel cushion'),
      micro('dog-bags', 'Dog Bags, Poop Bags (Unused) & Travel/Carrier Bags', 'dog dogs puppy poop-bag poop-bags waste-bag waste-bags dog-bag dog-bags bag bags travel-bag carrier-bag pet-carrier-bag treat-pouch sling-carrier backpack-carrier'),
      micro('dog-grooming', 'Dog Grooming & Training Gear', 'dog dogs puppy grooming brush shampoo clippers training clicker deshedding'),
    ],
  },
  {
    id: 'cat-supplies',
    name: 'Cat Supplies',
    search: 'pet supply store',
    micros: [
      micro('cat-bowls', 'Cat Bowls & Water Fountains', 'cat cats kitten bowl bowls fountain water-fountain feeder'),
      micro('cat-food', 'Cat Food & Treats (Sealed)', 'cat cats kitten food treats treat kibble'),
      micro('cat-toys', 'Unused & Clean Cat Toys', 'cat cats kitten toy toys wand catnip laser'),
      micro('cat-scratchers', 'Scratchers & Cat Trees', 'cat cats kitten scratcher scratchers scratching tree trees tower condo'),
      micro('cat-beds', 'Cat Beds & Carriers', 'cat cats kitten bed beds carrier carriers cushion'),
      micro('cat-litter', 'Litter Boxes & Mats (Unused/Sanitized)', 'cat cats kitten litter litterbox litter-box litter-mat litter-mats'),
      micro('cat-grooming', 'Cat Grooming & Care', 'cat cats kitten grooming brush shampoo nail care'),
    ],
  },
  {
    id: 'food-snacks',
    name: 'Food, Drinks & Snacks',
    search: 'grocery store',
    micros: [
      micro('snacks', 'Snacks & Chips', 'snack snacks chips chip crackers pretzels popcorn cookies candy chocolate granola bar bars doritos cheetos oreo nuts jerky'),
      micro('drinks', 'Drinks', 'soda water juice seltzer sparkling energy drink drinks gatorade lemonade kombucha'),
      micro('coffee-tea', 'Unused/Sealed Coffee Pods (K-Cups, Nespresso Pods), Coffee Beans & Tea', 'coffee-pods coffee-pod k-cup k-cups kcup kcups nespresso-pods nespresso-pod pods pod coffee-beans ground-coffee tea teas tea-bags matcha roast beverage beverages'),
      micro('pantry', 'Pantry & Dry Goods', 'pasta rice flour sugar cereal oats beans canned soup noodles pantry grains'),
      micro('sauces', 'Sauces, Condiments & Baking', 'sauce sauces ketchup mustard mayo dressing hot-sauce syrup honey baking vanilla spice spices seasoning condiment condiments vinegar'),
      micro('multipacks', 'Multipacks & Unreturnable Grocery Finds', 'multipack multipacks bulk variety-pack grocery groceries unreturnable costco'),
      micro('specialty-food', 'Specialty & Organic Foods', 'organic specialty gluten-free vegan keto gourmet imported protein'),
    ],
  },
  {
    id: 'baby-kids',
    name: 'Baby & Kids Supplies',
    search: 'baby supply store',
    micros: [
      micro('baby-car-seats', 'Car Seats & Boosters', 'car-seat car-seats carseat booster boosters infant-seat seat'),
      micro('baby-strollers', 'Strollers & Wagons', 'stroller strollers wagon wagons pram jogger'),
      micro('baby-cribs', 'Cribs, Bassinets & High Chairs', 'crib cribs bassinet bassinets high-chair highchair playpen changing-table'),
      micro('baby-gear', 'Baby Monitors & Gear', 'baby-monitor baby-carrier swing playmat activity-gym bouncer'),
      micro('baby-feeding', 'Feeding Gear & Sealed Baby Food', 'bottle bottles breast-pump formula baby-food puree pouch pouches sippy feeding'),
      micro('baby-clothes', 'Baby Clothes (Newborn, Infant & Toddler)', 'onesie onesies toddler baby-clothes baby-clothing newborn-clothes infant-clothes toddler-clothes romper bodysuit sleeper sleepers baby-sleeper baby-outfit baby-outfits baby-jacket baby-jackets swaddle swaddles baby-socks bib bibs baby-hat baby-bodysuit footie footies layette toddler-outfit toddler-jacket'),
      micro('baby-kids-clothes', 'Children\'s & Youth Clothes (All Ages)', 'kids-clothes childrens-clothes childrens-clothing kids-clothing youth-clothes boys-clothes girls-clothes boys-shirt boys-shirts girls-shirt girls-shirts girls-dress girls-dresses boys-pants girls-pants boys-jeans girls-jeans kids-sweater kids-sweaters kids-coat kids-coats kids-jacket kids-jackets boys-jacket girls-jacket boys-coat girls-coat school-uniform school-uniforms kids-pajamas childrens-pajamas boys-pajamas girls-pajamas boys-hoodie girls-hoodie kids-hoodie kids-shirt kids-shirts kids-dress kids-pants kids-shorts youth-hoodie boys-shorts girls-skirt kids-tshirt'),
      micro('baby-essentials', 'Baby Items & Essentials (Diaper Bags, Diapers, Wipes, Pacifiers, Blankets, Gates & More)', 'diaper-bag diaper-bags diaper diapers baby-wipes pacifier pacifiers teether teethers baby-blanket baby-blankets baby-bath baby-bathtub nursery diaper-pail baby-gate baby-gates rattle rattles burp-cloth burp-cloths nursing-pillow baby-essentials baby-items baby-supplies'),
      micro('baby-toys', 'Clean Toys & Books', 'baby-toys kids-toys storybook picture-book picture-books board-books plush stuffed'),
    ],
  },
  {
    id: 'car-auto',
    name: 'Car & Auto Supplies',
    search: 'auto parts store',
    micros: [
      micro('auto-tires', 'Tires & Wheels/Rims', 'tire tires wheel wheels rim rims hubcap hubcaps'),
      micro('auto-mats', 'Interior & Floor Mats', 'floor-mat floor-mats car-mat car-mats seat-cover seat-covers weathertech sunshade'),
      micro('auto-dashcam', 'Dash Cams', 'dash-cam dashcam dash-cams dashcams'),
      micro('auto-tech', 'Mounts & Auto Tech', 'mount mounts car-charger car-mount obd-scanner'),
      micro('auto-care', 'Car Care & Detailing', 'detailing wax polish car-wash microfiber buffer'),
      micro('auto-tools', 'Tools, Jacks & Jump Starters', 'jack jacks jump-starter jumper-cables'),
      micro('auto-racks', 'Roof Racks & Cargo', 'roof-rack roof-racks cargo-box cargo-carrier bike-rack hitch'),
      micro('auto-parts', 'Parts & Unopened Fluids', 'part parts brake-pads filter filters wiper wipers oil-filter motor-oil coolant antifreeze fluid fluids battery'),
    ],
  },
  {
    id: 'bedding',
    name: 'Bedding, Bath & Linens',
    search: 'home goods store',
    micros: [
      micro('bed-sheets', 'Brand-New Sheet Sets', 'bed-sheets bed-sheet sheet sheets sheet-set pillowcase pillowcases fitted'),
      micro('bed-comforters', 'Comforters & Duvets', 'comforter comforters duvet-insert quilt bedspread'),
      micro('bed-duvet-covers', 'Duvet Covers & Shams', 'duvet-cover cover covers sham shams'),
      micro('bed-blankets', 'Blankets & Throws', 'blanket blankets throw throws fleece afghan'),
      micro('bed-towels', 'Towels, Bath Mats & Bath Linens', 'towel towels bath-towel hand-towel washcloth bath-mat bath-mats bathmat bath-rug bath-linens shower-curtain bath-sheet'),
      micro('bed-candles', 'Candles & Home Fragrance', 'candle candles scented-candle diffuser diffusers candle-holder candle-holders incense wax-melts yankee-candle bath-body-works home-fragrance room-spray'),
      micro('bed-pillows', 'New/Sealed Pillows & Mattress Toppers', 'pillow pillows mattress-topper topper toppers memory-foam'),
    ],
  },
  {
    id: 'jewelry',
    name: 'Jewelry, Watches & Eyewear',
    search: 'jewelry store',
    micros: [
      micro('jw-lux-haute', 'Patek Philippe, Audemars Piguet, Vacheron Constantin, Richard Mille & Haute Horlogerie', 'patek patek-philippe nautilus aquanaut calatrava audemars-piguet ap royal-oak royal-oak-offshore vacheron vacheron-constantin richard-mille jaeger-lecoultre jlc reverso breguet a-lange-sohne haute-horlogerie'),
      micro('jw-lux-sport', 'Rolex, Omega, TAG Heuer, Breitling, Tudor, IWC, Hublot, Panerai, Grand Seiko & Cartier Watches', 'rolex submariner datejust daytona gmt-master explorer omega speedmaster seamaster tag-heuer tag heuer carrera monaco aquaracer breitling navitimer tudor black-bay iwc portugieser hublot big-bang panerai luminor radiomir grand-seiko cartier-tank cartier-santos cartier-watch ballon-bleu'),
      micro('jw-lux-everyday', 'Longines, Tissot, Seiko, Casio / G-Shock, Citizen, Hamilton & Everyday Watches', 'longines tissot seiko casio g-shock gshock baby-g citizen hamilton timex bulova orient movado fossil swatch'),
      micro('jw-lux-jewelry', 'Tiffany & Co., Cartier, Van Cleef & Arpels, Bulgari, David Yurman, Chopard, Harry Winston, Graff, Chrome Hearts & Mikimoto', 'tiffany tiffanys tiffany-co tiffany-and-co cartier love-ring love-bracelet juste-un-clou trinity van-cleef van-cleef-arpels alhambra bulgari bvlgari serpenti david-yurman chopard harry-winston graff chrome-hearts mikimoto hermes-bracelet hermes-clic fine-jewelry designer-jewelry'),
      micro('jw-rings', 'Rings (Men\'s, Women\'s, Diamond, Gold, Sterling Silver, Engagement, Wedding & Signet)', 'ring rings mens-ring mens-rings womens-ring womens-rings diamond-ring diamond-rings gold-ring gold-rings silver-ring sterling-silver-ring sterling-silver-rings engagement-ring engagement-rings wedding-ring wedding-rings wedding-band wedding-bands signet-ring signet-rings gemstone-ring promise-ring class-ring pinky-ring'),
      micro('jw-bracelets', 'Bracelets (Men\'s & Women\'s — Cuban, Tennis, Bangle, Cuff, Charm, Gold & Sterling Silver)', 'bracelet bracelets mens-bracelet mens-bracelets womens-bracelet womens-bracelets cuban-bracelet cuban-link-bracelet tennis-bracelet bangle bangles cuff-bracelet charm-bracelet gold-bracelet silver-bracelet sterling-silver-bracelet beaded-bracelet'),
      micro('jw-pendants', 'Pendants & Tag Pendants (Dog Tags, Medallions, Charms, Lockets)', 'pendant pendants tag-pendant tag-pendants dog-tag dog-tags dog-tag-pendant medallion medallions charm charms locket lockets gold-pendant silver-pendant diamond-pendant cross-pendant name-pendant'),
      micro('jw-gold', 'Gold Jewelry (10k, 14k, 18k & 24k)', '10k 14k 18k 22k 24k gold gold-jewelry gold-chain gold-chains gold-necklace gold-earrings solid-gold'),
      micro('jw-silver', 'Sterling Silver (925) Jewelry & Silverware', '925 sterling sterling-silver silver-jewelry silver-chain silver-necklace silverware silver-flatware sterling-flatware'),
      micro('jw-bullion', 'Gold & Silver Bars, Rounds & Bullion', 'bullion gold-bar gold-bars silver-bar silver-bars silver-round silver-rounds gold-round gold-rounds ingot ingots troy-ounce troy-oz'),
      micro('jw-jewelry', 'Rings, Necklaces, Bracelets & Earrings (Fine, Sterling, Gold & Everyday)', 'ring rings necklace necklaces bracelet bracelets earring earrings pendant chain chains bangle anklet brooch gold sterling silver diamond jewelry jewellery fine-jewelry estate-jewelry gemstone gemstones emerald ruby sapphire pearl pearls stud-earrings hoop-earrings'),
      micro('jw-vintage', 'Vintage & Estate Jewelry', 'estate vintage-jewelry antique-jewelry heirloom costume-jewelry'),
      micro('jw-watches', 'Luxury, Automatic & Quartz Watches', 'watch watches wristwatch rolex omega seiko casio citizen tissot timex hamilton automatic quartz chronograph luxury-watch bulova g-shock gshock movado fossil swatch submariner datejust daytona dress-watch vintage-watch mechanical-watch automatic-watch'),
      micro('jw-digital-watches', 'Digital, Pocket & Retro Watches', 'watch watches digital-watch digital-watches pocket-watch pocket-watches led-watch calculator-watch timex-digital casio-digital'),
      micro('jw-apple', 'Apple Watches (All Series, SE & Ultra)', 'apple apple-watch apple-watches iwatch series ultra'),
      micro('jw-android', 'Android & Fitness Smartwatches (Samsung, Pixel, Garmin, Fitbit)', 'smartwatch smartwatches samsung galaxy galaxy-watch pixel pixel-watch garmin fitbit wear-os android-watch amazfit huawei smart-watch smart-watches'),
      micro('jw-eyewear', 'Sunglasses & Eyewear (older listings)', ''),
      micro('jw-bands', 'Watch Bands & Accessories', 'apple-watch-band watch-band watch-bands band bands strap straps watch-strap watch-accessories watch-winder watch-box'),
    ],
  },
  {
    id: 'eyewear',
    name: 'Eyewear, Sunglasses & Designer Frames',
    search: 'optical and sunglass shop',
    micros: [
      micro('ey-sunglasses', 'Sunglasses (All Brands & Unisex)', 'sunglasses sunglass shades polarized aviators wayfarers designer-sunglasses ray-ban oakley maui-jim gentle-monster tom-ford persol oliver-peoples costa ray-ban-aviator'),
      micro('ey-frames', 'Eyeglasses & Frames (All Brands & Unisex)', 'eyeglasses eyeglass glasses eyewear spectacles designer-frames eyeglass-frames glasses-frames optical-frames oliver-peoples persol tom-ford warby-parker garrett-leight moscot linda-farrow mykita lindberg silhouette gentle-monster ray-ban oakley'),
      micro('ey-mens-designer-glasses', 'Men\'s Designer Glasses & Eyeglasses (Cartier, Gucci, Prada, Tom Ford, Dior, Versace, Burberry, Saint Laurent, Celine, Chrome Hearts, Oliver Peoples, Persol, Gentle Monster, Ray-Ban, Oakley)', 'mens mens-designer-glasses mens-designer-eyeglasses mens-designer-frames cartier-glasses cartier-eyeglasses cartier-frames gucci-glasses gucci-eyeglasses gucci-frames prada-glasses prada-eyeglasses prada-frames dior-glasses dior-eyeglasses dior-frames versace-glasses versace-eyeglasses versace-frames burberry-glasses burberry-eyeglasses burberry-frames saint-laurent-glasses saint-laurent-eyeglasses saint-laurent-frames ysl-glasses ysl-eyeglasses ysl-frames celine-glasses celine-eyeglasses celine-frames chrome-hearts-glasses chrome-hearts-eyeglasses chrome-hearts-frames fendi-glasses fendi-eyeglasses fendi-frames bottega-veneta-glasses bottega-veneta-eyeglasses bottega-veneta-frames miu-miu-glasses miu-miu-eyeglasses miu-miu-frames chloe-glasses chloe-eyeglasses chloe-frames chanel-glasses chanel-eyeglasses chanel-frames givenchy-glasses givenchy-eyeglasses givenchy-frames balenciaga-glasses balenciaga-eyeglasses balenciaga-frames louis-vuitton-glasses louis-vuitton-eyeglasses louis-vuitton-frames hermes-glasses hermes-eyeglasses hermes-frames armani-glasses armani-eyeglasses armani-frames dolce-gabbana-glasses dolce-gabbana-eyeglasses dolce-gabbana-frames coach-glasses coach-eyeglasses coach-frames michael-kors-glasses michael-kors-eyeglasses michael-kors-frames ralph-lauren-glasses ralph-lauren-eyeglasses ralph-lauren-frames tiffany-glasses tiffany-eyeglasses tiffany-frames bulgari-glasses bulgari-eyeglasses bulgari-frames jimmy-choo-glasses jimmy-choo-eyeglasses jimmy-choo-frames valentino-glasses valentino-eyeglasses valentino-frames marc-jacobs-glasses marc-jacobs-eyeglasses marc-jacobs-frames kate-spade-glasses kate-spade-eyeglasses kate-spade-frames tom-ford-glasses tom-ford-eyeglasses tom-ford-frames oliver-peoples-glasses oliver-peoples-eyeglasses oliver-peoples-frames persol-glasses persol-eyeglasses persol-frames gentle-monster-glasses gentle-monster-eyeglasses gentle-monster-frames ray-ban-glasses ray-ban-eyeglasses ray-ban-frames oakley-glasses oakley-eyeglasses oakley-frames maui-jim-glasses maui-jim-eyeglasses maui-jim-frames warby-parker-glasses warby-parker-eyeglasses warby-parker-frames garrett-leight-glasses garrett-leight-eyeglasses garrett-leight-frames moscot-glasses moscot-eyeglasses moscot-frames linda-farrow-glasses linda-farrow-eyeglasses linda-farrow-frames mykita-glasses mykita-eyeglasses mykita-frames lindberg-glasses lindberg-eyeglasses lindberg-frames silhouette-glasses silhouette-eyeglasses silhouette-frames tom-ford oliver-peoples persol gentle-monster ray-ban oakley maui-jim'),
      micro('ey-mens-everyday-glasses', 'Men\'s Non-Designer Glasses & Everyday Frames', 'mens-glasses mens-eyeglasses mens-frames mens-reading-glasses mens mens-everyday-glasses non-designer-glasses everyday-frames basic-frames zenni foster-grant flexon lenscrafters costco-frames mens-glasses-frames'),
      micro('ey-mens-sunglasses', 'Men\'s Designer & Non-Designer Sunglasses', 'mens-sunglasses mens-sunglass mens-shades mens-aviators mens-polarized mens-designer-sunglasses mens-everyday-sunglasses mens-non-designer-sunglasses mens knockaround goodr costa quay diff-eyewear sunglass-hut cartier-sunglasses cartier-shades gucci-sunglasses gucci-shades prada-sunglasses prada-shades dior-sunglasses dior-shades versace-sunglasses versace-shades burberry-sunglasses burberry-shades saint-laurent-sunglasses saint-laurent-shades ysl-sunglasses ysl-shades celine-sunglasses celine-shades chrome-hearts-sunglasses chrome-hearts-shades fendi-sunglasses fendi-shades bottega-veneta-sunglasses bottega-veneta-shades miu-miu-sunglasses miu-miu-shades chloe-sunglasses chloe-shades chanel-sunglasses chanel-shades givenchy-sunglasses givenchy-shades balenciaga-sunglasses balenciaga-shades louis-vuitton-sunglasses louis-vuitton-shades hermes-sunglasses hermes-shades armani-sunglasses armani-shades dolce-gabbana-sunglasses dolce-gabbana-shades coach-sunglasses coach-shades michael-kors-sunglasses michael-kors-shades ralph-lauren-sunglasses ralph-lauren-shades tiffany-sunglasses tiffany-shades bulgari-sunglasses bulgari-shades jimmy-choo-sunglasses jimmy-choo-shades valentino-sunglasses valentino-shades marc-jacobs-sunglasses marc-jacobs-shades kate-spade-sunglasses kate-spade-shades tom-ford-sunglasses tom-ford-shades oliver-peoples-sunglasses oliver-peoples-shades persol-sunglasses persol-shades gentle-monster-sunglasses gentle-monster-shades ray-ban-sunglasses ray-ban-shades oakley-sunglasses oakley-shades maui-jim-sunglasses maui-jim-shades warby-parker-sunglasses warby-parker-shades garrett-leight-sunglasses garrett-leight-shades moscot-sunglasses moscot-shades linda-farrow-sunglasses linda-farrow-shades mykita-sunglasses mykita-shades lindberg-sunglasses lindberg-shades silhouette-sunglasses silhouette-shades'),
      micro('ey-womens-designer-sunglasses', 'Women\'s Designer Sunglasses (Chanel, Dior, Gucci, Prada, Celine, Saint Laurent, Versace, Fendi, Bottega Veneta, Tom Ford, Cartier, Miu Miu, Chloé, Ray-Ban, Maui Jim, Gentle Monster)', 'womens womens-designer-sunglasses womens-designer-shades designer-womens-sunglasses oversized-sunglasses cat-eye-sunglasses cartier-sunglasses cartier-shades gucci-sunglasses gucci-shades prada-sunglasses prada-shades dior-sunglasses dior-shades versace-sunglasses versace-shades burberry-sunglasses burberry-shades saint-laurent-sunglasses saint-laurent-shades ysl-sunglasses ysl-shades celine-sunglasses celine-shades chrome-hearts-sunglasses chrome-hearts-shades fendi-sunglasses fendi-shades bottega-veneta-sunglasses bottega-veneta-shades miu-miu-sunglasses miu-miu-shades chloe-sunglasses chloe-shades chanel-sunglasses chanel-shades givenchy-sunglasses givenchy-shades balenciaga-sunglasses balenciaga-shades louis-vuitton-sunglasses louis-vuitton-shades hermes-sunglasses hermes-shades armani-sunglasses armani-shades dolce-gabbana-sunglasses dolce-gabbana-shades coach-sunglasses coach-shades michael-kors-sunglasses michael-kors-shades ralph-lauren-sunglasses ralph-lauren-shades tiffany-sunglasses tiffany-shades bulgari-sunglasses bulgari-shades jimmy-choo-sunglasses jimmy-choo-shades valentino-sunglasses valentino-shades marc-jacobs-sunglasses marc-jacobs-shades kate-spade-sunglasses kate-spade-shades tom-ford-sunglasses tom-ford-shades oliver-peoples-sunglasses oliver-peoples-shades persol-sunglasses persol-shades gentle-monster-sunglasses gentle-monster-shades ray-ban-sunglasses ray-ban-shades oakley-sunglasses oakley-shades maui-jim-sunglasses maui-jim-shades warby-parker-sunglasses warby-parker-shades garrett-leight-sunglasses garrett-leight-shades moscot-sunglasses moscot-shades linda-farrow-sunglasses linda-farrow-shades mykita-sunglasses mykita-shades lindberg-sunglasses lindberg-shades silhouette-sunglasses silhouette-shades tom-ford oliver-peoples persol gentle-monster ray-ban oakley maui-jim'),
      micro('ey-womens-everyday-sunglasses', 'Women\'s Non-Designer Sunglasses & Everyday Shades', 'womens-sunglasses womens-sunglass womens-shades womens-polarized womens-everyday-sunglasses womens-non-designer-sunglasses womens knockaround goodr quay diff-eyewear sunglass-hut ladies-sunglasses'),
      micro('ey-womens-glasses', 'Women\'s Designer & Non-Designer Eyeglasses & Frames', 'womens-glasses womens-eyeglasses womens-frames womens-designer-glasses womens-designer-eyeglasses womens-designer-frames womens-reading-glasses womens ladies-glasses ladies-eyeglasses cat-eye-glasses cat-eye-frames cartier-glasses cartier-eyeglasses cartier-frames gucci-glasses gucci-eyeglasses gucci-frames prada-glasses prada-eyeglasses prada-frames dior-glasses dior-eyeglasses dior-frames versace-glasses versace-eyeglasses versace-frames burberry-glasses burberry-eyeglasses burberry-frames saint-laurent-glasses saint-laurent-eyeglasses saint-laurent-frames ysl-glasses ysl-eyeglasses ysl-frames celine-glasses celine-eyeglasses celine-frames chrome-hearts-glasses chrome-hearts-eyeglasses chrome-hearts-frames fendi-glasses fendi-eyeglasses fendi-frames bottega-veneta-glasses bottega-veneta-eyeglasses bottega-veneta-frames miu-miu-glasses miu-miu-eyeglasses miu-miu-frames chloe-glasses chloe-eyeglasses chloe-frames chanel-glasses chanel-eyeglasses chanel-frames givenchy-glasses givenchy-eyeglasses givenchy-frames balenciaga-glasses balenciaga-eyeglasses balenciaga-frames louis-vuitton-glasses louis-vuitton-eyeglasses louis-vuitton-frames hermes-glasses hermes-eyeglasses hermes-frames armani-glasses armani-eyeglasses armani-frames dolce-gabbana-glasses dolce-gabbana-eyeglasses dolce-gabbana-frames coach-glasses coach-eyeglasses coach-frames michael-kors-glasses michael-kors-eyeglasses michael-kors-frames ralph-lauren-glasses ralph-lauren-eyeglasses ralph-lauren-frames tiffany-glasses tiffany-eyeglasses tiffany-frames bulgari-glasses bulgari-eyeglasses bulgari-frames jimmy-choo-glasses jimmy-choo-eyeglasses jimmy-choo-frames valentino-glasses valentino-eyeglasses valentino-frames marc-jacobs-glasses marc-jacobs-eyeglasses marc-jacobs-frames kate-spade-glasses kate-spade-eyeglasses kate-spade-frames tom-ford-glasses tom-ford-eyeglasses tom-ford-frames oliver-peoples-glasses oliver-peoples-eyeglasses oliver-peoples-frames persol-glasses persol-eyeglasses persol-frames gentle-monster-glasses gentle-monster-eyeglasses gentle-monster-frames ray-ban-glasses ray-ban-eyeglasses ray-ban-frames oakley-glasses oakley-eyeglasses oakley-frames maui-jim-glasses maui-jim-eyeglasses maui-jim-frames warby-parker-glasses warby-parker-eyeglasses warby-parker-frames garrett-leight-glasses garrett-leight-eyeglasses garrett-leight-frames moscot-glasses moscot-eyeglasses moscot-frames linda-farrow-glasses linda-farrow-eyeglasses linda-farrow-frames mykita-glasses mykita-eyeglasses mykita-frames lindberg-glasses lindberg-eyeglasses lindberg-frames silhouette-glasses silhouette-eyeglasses silhouette-frames'),
      micro('ey-reading', 'Prescription-Ready Frames, Blue-Light & Reading Glasses', 'prescription-glasses prescription-frames prescription-ready rx-frames rx-glasses reading-glasses reading-glass blue-light blue-light-glasses readers progressive-lenses transition-lenses'),
      micro('ey-sport', 'Sports, Polarized & Goggle Eyewear (Ski, Swim & Safety)', 'sports-glasses sport-glasses sports-eyewear sport-sunglasses polarized-sunglasses polarized-glasses goggles ski-goggles swim-goggles snow-goggles safety-glasses cycling-glasses running-sunglasses'),
      micro('ey-cases', 'Cases, Chains & Eyewear Accessories', 'glasses-case sunglass-case eyeglass-case glasses-chain lens-cloth cleaning-kit'),
    ],
  },
  {
    id: 'medical',
    name: 'Medical Equipment & Unused Hospital Supplies',
    search: 'medical supply store',
    micros: [
      micro('med-mobility', 'Mobility & Home Care Equipment (Wheelchairs, Walkers, Crutches, Canes, Shower Chairs)', 'shower wheelchair wheelchairs walker walkers rollator crutches crutch cane canes shower-chair commode transfer-bench mobility-scooter hospital-bed'),
      micro('med-braces', 'Braces & Orthopedic Supports', 'brace braces orthopedic support splint knee-brace ankle-brace compression sling'),
      micro('med-monitors', 'Health Monitors & Devices (Blood Pressure Monitors, Thermometers, Pulse Oximeters)', 'heart-monitor heart-monitors blood-pressure thermometer thermometers pulse-oximeter oximeter glucometer nebulizer cpap monitor stethoscope'),
      micro('med-supplies', 'Unused & Factory-Sealed Hospital/First-Aid Supplies (Sterile Gauze, Gloves, Bandages, Care Kits)', 'medical-supplies medical-supply medical-gloves gauze gloves bandage bandages band-aid first-aid care-kit sterile masks wipes'),
    ],
  },
  {
    id: 'sports',
    name: 'Sports, Fitness, Outdoor, Golf & Fishing Gear',
    search: 'sporting goods store',
    micros: [
      micro('sports-team', 'Team Sports & Equipment', 'baseball bat glove basketball football soccer-ball hockey helmet cleats'),
      micro('sports-fitness', 'Fitness & Gym Equipment', 'treadmill dumbbell dumbbells kettlebell barbell weights yoga yoga-mat peloton bench resistance-bands'),
      micro('sports-outdoor', 'Camping, Hiking & Outdoor', 'camping tent sleeping-bag hiking backpacking cooler lantern trekking'),
      micro('sports-winter', 'Ski, Snow & Water Sports', 'ski skis snowboard surfboard wetsuit'),
      micro('sports-golf', 'Golf Clubs, Bags & Gear', 'golf golf-club golf-clubs golf-bag golf-bags golf-balls driver putter irons wedges golf-cart golf-shoes'),
      micro('sports-fishing', 'Fishing Rods, Reels & Tackle', 'fishing fishing-rod fishing-rods fishing-reel fishing-reels tackle tackle-box lures waders fly-fishing'),
      micro('sports-court', 'Tennis, Pickleball, Racquet & Court Sports', 'tennis tennis-racket tennis-racquet racquet racket pickleball paddle badminton squash ping-pong table-tennis'),
      micro('sports-combat-bike', 'Cycling, Skate, Boxing & Martial Arts Gear', 'cycling bike-helmet skateboard skateboards scooter-helmet roller-skates rollerblades inline-skates boxing martial-arts punching-bag heavy-bag'),
    ],
  },
  {
    id: 'music',
    name: 'Musical Instruments, DJ, Studio & Pro Audio Gear',
    search: 'music store',
    micros: [
      micro('music-strings', 'Guitars & Basses (Acoustic, Electric, Old & New)', 'guitar guitars bass basses acoustic electric ukulele banjo mandolin fender gibson ibanez epiphone martin taylor'),
      micro('music-drums', 'Drums, Percussion & Drum Kits', 'drum drums drumset drum-kit drumkit percussion snare cymbal cymbals bongo bongos conga congas cajon tambourine xylophone marimba'),
      micro('music-amps', 'Amps, Pedals & Audio Effects', 'guitar-amp guitar-amps bass-amp bass-amps marshall amp amps amplifier amplifiers pedal pedals effects effect distortion overdrive reverb delay looper multi-effects pedalboard'),
      micro('music-keys', 'Keyboards, Pianos & Synths', 'piano pianos keyboard keyboards synthesizer synth synths organ midi yamaha casio roland korg'),
      micro('music-studio', 'DJ, Studio & Recording Gear', 'dj dj-controller mixer microphone microphones audio-interface studio-monitors turntables turntable recording studio interface'),
      micro('music-band', 'Band, Strings, Brass & Woodwind Instruments', 'violin viola cello trumpet saxophone sax clarinet flute trombone harmonica oboe bassoon tuba horn recorder orchestra band brass woodwind'),
      micro('music-pa', 'PA Speakers, Pro Audio & Live Sound', 'pa-speaker pa-speakers pa-system subwoofer line-array stage-monitor powered-speaker live-sound pro-audio mixing-console'),
      micro('music-accessories', 'Instrument Accessories (Cases, Stands, Strings, Straps, Sheet Music)', 'guitar-case instrument-case music-stand guitar-strings guitar-strap guitar-picks drum-sticks sheet-music capo tuner'),
    ],
  },
  {
    id: 'home-improvement',
    name: 'Home Improvement, Tools & Hardware',
    search: 'hardware store',
    micros: [
      micro('hi-power', 'Power Tools & Drills', 'angle-grinder angle-grinders bench-grinder drill drills power-tool power-tools saw circular-saw jigsaw sander grinder impact-driver dewalt makita milwaukee ryobi bosch nailer'),
      micro('hi-hand', 'Hand Tools & Tool Sets', 'hammer hammers wrench wrenches screwdriver screwdrivers pliers tool-set tool-kit socket-set chisel hand-tools'),
      micro('hi-paint', 'Paint & Painting Supplies (Unopened/Fresh Paint, Rollers, Brushes, Tape)', 'paint-can paint-roller paint-rollers roller rollers painters-tape primer stain caulk paint-tray drop-cloth interior-paint exterior-paint wall-paint house-paint latex gallon'),
      micro('hi-hardware', 'Hardware, Fixtures & Lighting', 'hardware screws bolts nails hinge hinges faucet faucets fixture fixtures knob knobs doorknob light-fixture ceiling-fan'),
      micro('hi-ladders', 'Ladders, Toolboxes & Storage', 'ladder ladders toolbox toolboxes tool-chest tool-bag workbench step-stool tool-storage'),
      micro('hi-plumbing', 'Plumbing, Electrical & DIY Parts', 'plumbing pipe pipes fitting fittings valve wire wiring outlet outlets breaker conduit pvc light-switch diy'),
      micro('hi-garden', 'Garden & Outdoor Tools', 'garden gardening shovel rake hoe pruner shears hose lawnmower mower leaf-blower wheelbarrow sprinkler'),
    ],
  },
  {
    id: 'marine',
    name: 'Sailing, Boating & Marine Gear',
    search: 'marine supply store',
    micros: [
      micro('marine-sails', 'Sails & Rigging', 'sail sails rigging mainsail jib genoa spinnaker halyard shackle winch boom'),
      micro('marine-lines', 'Lines, Ropes & Cleats', 'dock-line mooring-line rope ropes cleat cleats sheet-line anchor-line'),
      micro('marine-safety', 'Life Jackets (PFDs) & Safety Gear', 'life life-jacket life-jackets jacket lifejacket pfd pfds life-vest flare flares tether throwable safety-gear'),
      micro('marine-electronics', 'Marine Electronics & Navigation', 'marine-radio vhf gps chartplotter fishfinder depth-sounder compass autopilot navigation marine-electronics'),
      micro('marine-anchors', 'Anchors, Fenders & Dock Gear', 'anchor anchors boat-fender boat-fenders fender fenders dock boat-hook bumper dock-gear'),
      micro('marine-paddle', 'Kayaks, Paddleboards & Water Gear', 'kayak kayaks paddleboard paddleboards sup paddle paddles canoe wetsuit water-gear'),
      micro('marine-hardware', 'Foul-Weather Gear & Boat Hardware', 'foul-weather jacket oilskins sailing-jacket boat-hardware stanchion bilge-pump hatch marine-hardware'),
    ],
  },
  {
    id: 'vehicles',
    name: 'Vehicles & Rides',
    search: 'vehicle dealer',
    micros: [
      micro('veh-exotic', 'Exotic & Luxury Cars (Ferrari, Bentley, Lamborghini, Rolls-Royce, Porsche, Mercedes, BMW, Audi, Range Rover, Tesla & More)', 'ferrari bentley lamborghini rolls-royce porsche aston-martin mclaren maserati bugatti lotus mercedes mercedes-benz amg bmw audi lexus range-rover land-rover jaguar cadillac lincoln genesis alfa-romeo tesla rivian lucid supercar supercars luxury-car luxury-cars exotic-car exotic-cars'),
      micro('veh-mid', 'Mid-Tier & Everyday Cars (Toyota, Nissan, Honda, Ford, Chevy, Dodge, Jeep, Subaru, Hyundai, Kia, VW & More)', 'toyota nissan honda acura infiniti mazda subaru mitsubishi hyundai kia ford chevrolet chevy gmc dodge ram-1500 ram-2500 dodge-ram jeep chrysler buick volkswagen vw volvo mini-cooper fiat civic accord corolla camry altima mustang'),
      micro('veh-classic', 'Classic, Vintage & Project Cars', 'classic-car classic-cars vintage-car vintage-cars project-car project-cars muscle-car muscle-cars hot-rod barn-find antique-car restoration-project'),
      micro('veh-cars', 'Cars & SUVs', 'car cars suv suvs sedan coupe hatchback minivan pickup truck vehicle automobile'),
      micro('veh-moto', 'Motorcycles & Mopeds', 'motorcycle motorcycles moped mopeds harley vespa yamaha ducati dirt-bike motorbike'),
      micro('veh-ebikes', 'Electric Bikes (E-Bikes)', 'e-bike ebike ebikes e-bikes electric-bike electric-bikes pedal-assist'),
      micro('veh-escooters', 'Electric Scooters (E-Scooters) & Scooters', 'e-scooter escooter scooter scooters electric-scooter xiaomi segway razor'),
      micro('veh-bicycles', 'Bicycles (Road, City, Mountain, Kids)', 'bicycle bicycles bike bikes road-bike mountain-bike trek specialized schwinn cannondale'),
      micro('veh-mobility', 'Skateboards & Personal Mobility', 'skateboard skateboards longboard hoverboard onewheel unicycle rollerblades skates'),
    ],
  },
  {
    id: 'coins',
    name: 'Collectible & Minted Coins',
    search: 'coin shop',
    micros: [
      micro('coin-us-mint', 'US Mint Sets, Proof Sets & Minted Coins', 'us-mint mint-set mint-sets proof-set proof-sets uncirculated-set minted-coin minted-coins minted american-eagle silver-eagle commemorative commemoratives'),
      micro('coin-dollars', 'Dollar Coins (Sacagawea, Morgan, Peace, Eisenhower & Susan B. Anthony)', 'sacagawea sacagawea-dollar sacagawea-dollars morgan-dollar morgan-dollars peace-dollar peace-dollars silver-dollar silver-dollars eisenhower-dollar ike-dollar susan-b-anthony susan-b-anthony-dollar sba-dollar presidential-dollar'),
      micro('coin-kennedy', 'John F. Kennedy (JFK) Half Dollars', 'jfk jfk-half jfk-half-dollar kennedy kennedy-half kennedy-half-dollar john-f-kennedy half-dollar half-dollars franklin-half walking-liberty'),
      micro('coin-vintage-us', 'Wheat Pennies, Buffalo Nickels, Mercury Dimes & State Quarters', 'wheat-penny wheat-pennies wheat-cent indian-head-cent buffalo-nickel buffalo-nickels mercury-dime mercury-dimes state-quarter state-quarters commemorative-quarters washington-quarter silver-quarter silver-dime barber-dime large-cent pennies'),
      micro('coin-world', 'World, Foreign & Ancient Coins', 'world-coins world-coin foreign-coins foreign-coin ancient-coin ancient-coins roman-coin roman-coins greek-coin byzantine-coin british-coin canadian-coin maple-leaf krugerrand medieval-coin'),
      micro('coin-graded', 'Graded Coins (PCGS, NGC & ANACS Slabs)', 'pcgs ngc anacs icg coin-slab coin-slabs graded-coin graded-coins slabbed-coin ms-65 ms-69 pr-69 ms65 ms70'),
      micro('coin-collections', 'Coin Collections, Albums & Folders', 'coin-collection coin-collections coin-album coin-albums coin-folder coin-folders coin-lot coin-lots coin-set coin-sets coin-binder coin-roll coin-rolls coin-book coin-display numismatic numismatics'),
      micro('coin-general', 'Collectible Coins (All Kinds)', 'coin coins collectible-coin collectible-coins rare-coin rare-coins old-coin old-coins silver-coin silver-coins gold-coin gold-coins bullion-coin bullion-coins commemorative-coin commemorative-coins error-coin challenge-coin challenge-coins'),
    ],
  },
  {
    id: 'printing',
    name: 'Printers & Printer Supplies (Ink, Toner, Paper, Labels & Print Supplies)',
    search: 'office supply store',
    micros: [
      micro('print-printers', 'Printers (Inkjet, Laser, Thermal, 3D, All-in-One & Photo)', 'printer printers inkjet inkjet-printer laser-printer laser-printers thermal-printer 3d-printer 3d-printers all-in-one all-in-one-printer photo-printer label-printer receipt-printer plotter'),
      micro('print-ink', 'Ink Cartridges, Toner & Refills', 'hp-ink canon-ink epson-ink brother-ink ink-cartridge ink-cartridges ink-refill ink-bottle ink-tank toner toner-cartridge toner-cartridges printer-ink drum-unit imaging-drum'),
      micro('print-paper', 'Copy, Printer & Photo Paper, Cardstock', 'copy-paper printer-paper photo-paper glossy-paper cardstock card-stock ream reams paper-ream sublimation-paper transfer-paper letter-paper legal-paper'),
      micro('print-labels', 'Shipping & Thermal Labels, Label Makers', 'shipping-labels shipping-label thermal-labels thermal-label label-maker label-makers label-tape dymo p-touch labels label-sheets address-labels barcode-labels'),
      micro('print-accessories', 'Printer Cables, Maintenance Kits & 3D Printer Filament', 'printer-cable printer-cables maintenance-kit maintenance-kits fuser fuser-kit printhead print-head printheads waste-ink 3d-printer-filament printer-filament filament pla petg resin printer-stand'),
      micro('print-office', 'Print & Office Supplies', 'print-supplies printing-supplies office-supplies laminator laminating-pouches envelopes envelope stapler staplers hole-punch binder-clips paper-clips sticky-notes'),
    ],
  },
  {
    id: 'digital',
    name: 'Digital & Virtual Creations',
    search: 'library',
    micros: [
      micro('dg-prints', 'Digital Prints & First-Edition Digital Prints', 'digital-print digital-prints first-edition-digital-print first-edition-digital-prints first-edition-print first-edition-prints 1st-edition-print 1st-edition-prints limited-edition-digital-print printable-art printable-prints print-file print-files downloadable-print giclee-file'),
      micro('dg-art', 'First-Edition Digital Artwork & Original Digital Art (Illustrations, 3D Renders & Models, Animations, Pixel Art, Posters, Digital Paintings)', 'digital-art digital-artwork digital-artworks first-edition-artwork first-edition-art first-edition-digital-art 1st-edition-artwork 1st-edition-art digital-image digital-images digital-photo digital-photos digital-photography digital-illustration digital-illustrations original-digital-art digital-painting digital-paintings art-pack photo-pack image-pack wallpaper-pack wallpapers illustration-pack 3d-render 3d-renders 3d-model 3d-models 3d-art digital-animation animated-art motion-graphics pixel-art graphic-poster graphic-posters digital-poster poster-design concept-art vector-art generative-art'),
      micro('dg-cards', 'First-Edition Digital & Collectible Cards (All Kinds)', 'first-edition-card first-edition-cards 1st-edition-card 1st-edition-cards first-edition-trading-card first-edition-trading-cards digital-card digital-cards digital-trading-card digital-trading-cards digital-collectible-card digital-collectible-cards card-art-pack custom-cards'),
      micro('dg-catalogs', 'Digital Catalogs, Lookbooks, Zines & eBooks', 'digital-catalog digital-catalogs digital-lookbook digital-lookbooks lookbook lookbooks digital-zine zine zines ebook ebooks e-book digital-book digital-magazine pdf-catalog digital-brochure digital-guide'),
      micro('dg-templates', 'Creative Templates, Presets & Fonts', 'template templates digital-template canva-template notion-template presets lightroom-presets lightroom-preset preset font fonts digital-font brush-pack procreate-brushes mockup mockups svg-bundle'),
      micro('dg-audio', 'Original Music, Beats & Audio Packs', 'digital-music original-music beat-pack beat-packs original-beats trap-beats instrumental-beats beat-tape sample-pack sample-packs audio-pack audio-packs stems loops sound-pack sound-effects'),
      micro('dg-tickets', 'Transferable Digital Event Tickets & Passes', 'digital-ticket digital-tickets transferable-ticket transferable-tickets event-ticket event-tickets concert-ticket concert-tickets mobile-ticket ticket-transfer digital-pass digital-passes season-pass day-pass festival-pass transferable-pass'),
      micro('dg-domains', 'Domains & Transferable Online Assets', 'domain domains domain-name domain-names website-domain website websites'),
      micro('dg-files', 'Other Owned Digital Files & Downloads', 'digital-file digital-files digital-download digital-downloads digital-asset digital-assets digital-goods digital-item digital-items digital-product digital-products digital-collectible digital-collectibles'),
    ],
  },
  {
    id: 'garden',
    name: 'Patio, Lawn, Garden & Plants',
    search: 'garden center',
    micros: [
      micro('gd-patio', 'Patio Furniture, Umbrellas & Hammocks', 'patio patio-furniture patio-set patio-chairs patio-table outdoor-furniture outdoor-chairs adirondack lawn-chairs umbrella-stand patio-umbrella hammock hammocks fire-pit'),
      micro('gd-plants', 'Houseplants, Garden Plants & Seeds', 'houseplant houseplants plant plants succulent succulents cactus monstera fern seeds seedlings bulbs herbs bonsai orchid'),
      micro('gd-planters', 'Planters, Pots, Trellises & Raised Beds', 'planter planters flower-pot flower-pots plant-pot plant-pots trellis raised-bed window-box hanging-planter'),
      micro('gd-lawn', 'Lawn, Yard & Outdoor Cooking Gear', 'lawn lawn-chair yard grill grills bbq barbecue smoker outdoor-cooking birdhouse bird-feeder garden-statue wind-chimes'),
    ],
  },
  {
    id: 'crafts',
    name: 'Crafts, Sewing, Fabrics, Yarn & DIY Supplies',
    search: 'craft store',
    micros: [
      micro('cr-sewing', 'Sewing Machines, Notions & Patterns', 'sewing sewing-machine sewing-machines serger thread bobbins sewing-patterns pattern-books needles notions quilting-ruler'),
      micro('cr-fabric', 'Fabrics, Quilting & Upholstery Material', 'fabric fabrics quilting-fabric cotton-fabric upholstery-fabric felt yardage remnants'),
      micro('cr-yarn', 'Yarn, Knitting & Crochet', 'yarn skein skeins knitting crochet knitting-needles crochet-hooks wool-yarn cross-stitch embroidery needlepoint'),
      micro('cr-diy', 'Craft Kits, Beads, Scrapbooking & DIY Supplies', 'craft-kit craft-kits beads beading scrapbooking cricut cutting-machine glue-gun paint-brushes diy-kit model-kit resin candle-making'),
    ],
  },
  {
    id: 'games-puzzles',
    name: 'Board Games, Puzzles & Tabletop Games',
    search: 'game store',
    micros: [
      micro('gp-board', 'Board Games (Family, Strategy & Classic)', 'board-game board-games boardgame boardgames monopoly scrabble risk catan clue ticket-to-ride carcassonne pandemic'),
      micro('gp-puzzles', 'Jigsaw Puzzles & Brain Teasers', 'puzzle puzzles jigsaw jigsaw-puzzle jigsaw-puzzles 1000-piece 500-piece rubiks-cube brain-teaser'),
      micro('gp-rpg', 'Tabletop RPGs, Miniatures & Dice', 'dungeons-dragons dnd d-d pathfinder tabletop-rpg warhammer miniatures dice dice-set battle-mat'),
      micro('gp-classic', 'Card Games, Chess, Mahjong & Classic Games', 'uno card-game card-games cards-against-humanity playing-cards chess chess-set checkers backgammon mahjong dominoes'),
    ],
  },
  {
    id: 'photography',
    name: 'Photography, Cameras, Lenses & Film Gear',
    search: 'camera store',
    micros: [
      micro('ph-cameras', 'Digital Cameras (DSLR, Mirrorless & Compact)', 'camera cameras dslr mirrorless digital-camera canon nikon sony-alpha fujifilm leica olympus panasonic-lumix point-and-shoot camcorder gopro action-camera'),
      micro('ph-lenses', 'Camera Lenses & Filters', 'lens lenses camera-lens zoom-lens prime-lens telephoto wide-angle lens-filter nd-filter 50mm 35mm-lens'),
      micro('ph-film', 'Film Cameras, Polaroid & Instant Cameras', 'film-camera film-cameras 35mm slr instant-camera polaroid instax medium-format film film-roll film-rolls disposable-camera'),
      micro('ph-gear', 'Tripods, Lighting, Gimbals, Drones & Camera Bags', 'tripod tripods monopod gimbal flash speedlight softbox ring-light camera-bag memory-card drone drones backdrop-stand light-stand'),
    ],
  },
  {
    id: 'antiques',
    name: 'Antiques, Estate Pieces & Vintage Curiosities',
    search: 'antique shop',
    micros: [
      micro('an-furniture', 'Antique Furniture & Estate Pieces', 'antique-furniture antique-chair antique-table antique-dresser estate-furniture mid-century-antique victorian art-deco'),
      micro('an-glass-china', 'Antique Glass, Crystal, China & Silver', 'depression-glass crystal fine-china porcelain china-set bone-china cut-glass antique-silver silver-plate sterling-flatware-set'),
      micro('an-clocks', 'Antique Clocks, Watches & Instruments', 'antique-clock grandfather-clock mantel-clock cuckoo-clock pocket-watch-antique barometer sextant compass-antique'),
      micro('an-curios', 'Vintage Curiosities, Ephemera & Oddities', 'curio curios curiosity curiosities ephemera apothecary-bottles vintage-signs tin-toys antique-books old-maps estate-lot'),
    ],
  },
  {
    id: 'trading-places',
    name: 'Trading Places',
    search: 'public library',
    /** Category-level legal metadata: the UI and the server both read this to know it is a Trading Places listing. */
    legalNotice: 'Reciprocal space swaps only — no cash, no rent, no subletting for money. You are solely responsible for ownership, lease / landlord / co-op / HOA permission and local housing law. Evenzo is a community matching platform, not a broker, landlord or insurer.',
    rules: ['Strictly reciprocal: your space for their space — zero cash, zero rent, zero subletting for money', 'You own it or have written landlord / HOA / co-op permission to swap it', 'Real photos of the actual space, the swap dates and your guest & pet rules', 'Keys change hands at a verified Evenzo Safe Trade Spot with I\u2019m Here check-ins'],
    micros: [
      micro('tp-apartments', 'Apartments & Lofts', 'apartment-swap apartment-swaps loft-swap loft-swaps apartment-exchange condo-swap condo-swaps studio-apartment-swap coop-swap co-op-swap'),
      micro('tp-houses', 'Houses & Townhomes', 'house-swap house-swaps home-swap home-swaps townhouse-swap townhome-swap townhouse-swaps brownstone-swap house-exchange home-exchange'),
      micro('tp-vacation', 'Vacation & Beach Stays', 'vacation-swap vacation-swaps vacation-home-swap beach-house-swap beach-house-swaps beach-stay-swap cottage-swap cabin-swap cabin-swaps lake-house-swap vacation-exchange'),
      micro('tp-weekend', 'Weekend & Short-Term Stays', 'weekend-swap weekend-swaps weekend-stay-swap short-term-swap short-term-stay-swap weekend-getaway-swap stay-swap stay-swaps'),
      micro('tp-seasonal', 'Seasonal & Extended Swaps', 'seasonal-swap seasonal-swaps summer-swap summer-swaps winter-swap winter-swaps extended-swap extended-stay-swap month-long-swap'),
      micro('tp-studios', 'Creative Studios & Workspaces', 'studio-swap studio-swaps workspace-swap workspace-swaps art-studio-swap music-studio-swap creative-studio-swap darkroom-swap workshop-swap'),
    ],
  },
  {
    id: 'other',
    name: 'Everything Else (Legal Trade) — Everyday Household Items & Anything Lawful',
    search: 'thrift store',
    micros: [
      micro('else-legal', 'Anything Else That Is Legal to Trade', 'oddity oddities misc miscellaneous assorted bundle bundles lot grab-bag'),
      micro('sports-gear', 'Sports & outdoors (older listings)', ''),
      micro('instruments', 'Instruments (older listings)', 'guitar bass piano keyboard-synth drum drums violin ukulele'),
      micro('kids', 'Kids & toys', 'toy toys kids'),
      micro('household', 'Everyday Household Items (Anything Usable Around the House)', 'vacuum broom mop iron fan heater humidifier curtains curtain basket hamper laundry rug-pad organizer dustpan bucket hanger hangers ironing-board drying-rack clothes-rack storage-bin storage-bins storage-container storage-containers food-storage trash-can garbage-can vase vases picture-frame picture-frames clock clocks umbrella umbrellas flashlight flashlights light-bulb light-bulbs doormat welcome-mat air-purifier cleaning-supplies sponges squeegee plunger rug rugs mirror'),
      micro('rare-finds', 'Rare & Unusual Finds', 'rare antique vintage unusual one-of-a-kind relic curio curiosity'),
      micro('everything-else', 'Everything Else (Legal Trade)', ''),
    ],
  },
] as const


/** Trading Places: reciprocal home, apartment, stay & studio swaps. Shared by the UI and the server. */
export const TRADING_PLACES_ID = 'trading-places'
export const isTradingPlaces = (category: string | null | undefined) => category === TRADING_PLACES_ID
export const PLACES_LEGAL_POINTS = [
  'Reciprocal trade only: your space for their space. No cash, no rent and no commercial subletting.',
  'You alone must verify ownership, your lease terms, written landlord / co-op / HOA permission and local & state housing laws (including NYC Local Law 18 and the NY Multiple Dwelling Law where they apply).',
  'Insurance, property care and personal liability stay between the two participating parties. Evenzo is a community matching platform, not a broker, landlord or insurer.',
] as const
export const PLACES_LEGAL_CHECKBOX = 'I confirm I have the legal right/permission to swap this space, comply with my lease/HOA and local laws, and understand Evenzo is a reciprocal trade platform only.'
export const PLACES_LEGAL_ERROR = 'Trading Places listings need the legal confirmation: confirm you have the legal right/permission to swap this space, comply with your lease/HOA and local laws, and that Evenzo is a reciprocal trade platform only (placesLegalAccepted must be true).'
export const PLACES_MONEY_ERROR = 'Trading Places is reciprocal space swaps only — no cash, rent, prices or subletting for money. Remove any dollar amounts, rent or payment details.'
const PLACES_MONEY = /\$\s?\d|\b\d[\d,]*\s?(usd|dollars|bucks)\b|\bper\s+(night|month|week)\b|\b(for rent|rent out|rent it|monthly rent|nightly rate|venmo|zelle|cash ?app|paypal)\b/i
export const placesMoneyProblem = (...texts: unknown[]) => (texts.some((t) => typeof t === 'string' && PLACES_MONEY.test(t)) ? PLACES_MONEY_ERROR : null)
export const TRADING_PLACES_STEPS = [
  { n: 1, title: 'Verify ID & Right to Swap', body: 'Verified Digital ID Tag, plus confirm you own the space or have written landlord / HOA / co-op permission.' },
  { n: 2, title: 'Post Real Photos & House Rules', body: 'Real photos of the space, your dates / window, guest & pet rules and your Item Story.' },
  { n: 3, title: 'Match & Agree on Dates', body: 'Reciprocal swap dates and house expectations confirmed in-app. Zero cash, zero rent.' },
  { n: 4, title: 'Safe Key Handoff & Check-In', body: 'Meet at a verified Evenzo Safe Trade Spot. I\u2019m Here check-ins for keys and the walkthrough.' },
  { n: 5, title: 'Mutual Return & Trade Stamp', body: 'Both traders confirm condition at checkout and earn their permanent EVZ Trade Stamp.' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']
export type MicroId = (typeof CATEGORIES)[number]['micros'][number]['id']

export function getMicro(id: string) {
  for (const c of CATEGORIES) {
    const m = c.micros.find((x) => x.id === id)
    if (m) return { ...m, category: c.id as CategoryId }
  }
  return undefined
}

/** 'mens' / 'womens' only add to a micro that already matched on a real keyword (so "Mens watch" never lands in belts). */
const GENDER_MODS = new Set(['mens', 'womens'])
const PERIPHERAL_WORDS = new Set(['mouse', 'mice', 'keyboard', 'keyboards', 'trackpad', 'stylus'])
const COMPUTER_WORDS = new Set(['laptop', 'laptops', 'computer', 'computers', 'macbook', 'pc', 'desktop', 'chromebook', 'imac'])
const CASE_WORDS = new Set(['case', 'cases', 'sleeve', 'sleeves', 'bag', 'bags', 'cover', 'skin', 'stand'])

const HOSPITALITY_KINDS: Record<string, CategoryId> = {
  bar: 'restaurant-bar',
  restaurant: 'restaurant-bar',
  cafe: 'restaurant-bar',
  hotel: 'hotel',
  office: 'office',
}

/** Beck's placement: fits a title into its category and micro category by keyword match. */
const GAMING_PLATFORM = /\b(ps ?[1-5]|psp|vita|playstation|xbox|series [xs]|nintendo switch|switch 2|3ds|nintendo ds|game ?boy|gamecube|n64|dreamcast|steam deck)\b/
export function classifyItem(title: string, kind?: string, hint?: string, microHint?: string) {
  if (microHint) {
    const hm = getMicro(microHint)
    if (hm && (!hint || hm.category === hint)) return { category: hm.category, micro: hm.id as MicroId, matched: true }
  }
  const words = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const joined = words.join(' ')
  const brandHit = brandBoost(title)
  let best: { category: CategoryId; micro: MicroId; score: number } | null = null
  const strict = hint && isCategoryId(hint) ? hint : null
  for (const c of CATEGORIES) {
    if (strict && c.id !== strict) continue
    for (const m of c.micros) {
      let score = 0
      const used = new Set<number>()
      for (const w of m.words) {
        if (!w || GENDER_MODS.has(w)) continue
        if (w.includes('-')) {
          const phrase = ' ' + w.replace(/-/g, ' ')
          const padded = ' ' + joined + ' '
          if (padded.includes(phrase + ' ') || padded.includes(phrase + 's ') || words.includes(w)) score += 3
          continue
        }
        const exact = words.findIndex((x, i) => !used.has(i) && x === w)
        if (exact >= 0) { used.add(exact); score += 2 }
      }
      for (const w of m.words) {
        if (!w || w.includes('-') || w.length <= 3) continue
        if (words.includes(w)) continue
        const sw = w.replace(/s$/, '')
        const near = words.findIndex((x, i) => !used.has(i) && (x.replace(/s$/, '') === sw || (w.length > 4 && x.startsWith(w))))
        if (near >= 0) { used.add(near); score += 1 }
      }
      if (score === 0) continue
      // Brand directory: a known brand/maker (DeWalt, Fender, Rimowa…) nudges Beck toward the categories that brand belongs to.
      score += brandHit.boost.get(c.id) ?? 0
      if (c.id === 'video-games' && GAMING_PLATFORM.test(joined)) score += 4
      for (const g of GENDER_MODS) if (m.words.includes(g) && words.includes(g)) score += 2
      // A mouse or keyboard "for" a laptop/computer is a peripheral, not the computer itself (unless it is a case, sleeve or bag).
      if (m.id === 'peripherals' && words.some((x) => PERIPHERAL_WORDS.has(x)) && words.some((x) => COMPUTER_WORDS.has(x)) && !words.some((x) => CASE_WORDS.has(x))) score += 2
      if (hint === c.id) score += 1
      if (kind && HOSPITALITY_KINDS[kind] === c.id) score += 1
      if (!best || score > best.score) best = { category: c.id, micro: m.id as MicroId, score }
    }
  }
  if (best) return { category: best.category, micro: best.micro, matched: true }
  // No keyword matched, but the title names a brand that lives in exactly one category: place it there.
  if (brandHit.strongCategory && (!strict || strict === brandHit.strongCategory)) {
    const bc = CATEGORIES.find((c) => c.id === brandHit.strongCategory)
    if (bc) return { category: bc.id as CategoryId, micro: bc.micros[0].id as MicroId, matched: true }
  }
  const fallbackCategory =
    (hint && isCategoryId(hint) ? hint : kind ? HOSPITALITY_KINDS[kind] : undefined) ?? 'other'
  const cat = CATEGORIES.find((c) => c.id === fallbackCategory)!
  const fallbackMicro = (cat.id === 'other' ? 'everything-else' : cat.micros[0].id) as MicroId
  return { category: cat.id as CategoryId, micro: fallbackMicro, matched: false }
}

export const TRADER_KINDS = [
  { id: 'individual', name: 'Individual Trader', business: false },
  { id: 'collector', name: 'Collector', business: false },
  { id: 'neighbor', name: 'Neighbor', business: false },
  { id: 'person', name: 'Person', business: false },
  { id: 'family', name: 'Family refresh', business: false },
  { id: 'mover', name: 'Moving out', business: false },
  { id: 'local-business', name: 'Local Business / Shop', business: true },
  { id: 'showroom', name: 'Showroom / Brand', business: true },
  { id: 'studio', name: 'Studio / Maker', business: true },
  { id: 'vintage-shop', name: 'Vintage / Thrift Shop', business: true },
  { id: 'office', name: 'Company / office', business: true },
  { id: 'cafe', name: 'Cafe', business: true },
  { id: 'bar', name: 'Bar', business: true },
  { id: 'restaurant', name: 'Restaurant', business: true },
  { id: 'hotel', name: 'Hotel', business: true },
  { id: 'shop', name: 'Shop / small business', business: true },
] as const

export type AccountType = 'individual' | 'business'
/** Kinds offered on Sign Up / Profile. Older kinds (person, cafe, shop...) stay valid for accounts that already exist. */
export const INDIVIDUAL_KIND_IDS = ['individual', 'collector', 'neighbor', 'family', 'mover'] as const
export const BUSINESS_KIND_IDS = ['local-business', 'showroom', 'studio', 'vintage-shop', 'cafe', 'bar', 'restaurant', 'hotel', 'office', 'shop'] as const
/** Backward compatible: every kind (old or new) maps to an account type, so existing stored traders need no migration. */
export function accountTypeOf(kind: string | undefined | null): AccountType {
  return TRADER_KINDS.find((k) => k.id === kind)?.business ? 'business' : 'individual'
}

export type TraderKind = (typeof TRADER_KINDS)[number]['id']

export function getTraderKind(id: string) {
  return TRADER_KINDS.find((k) => k.id === id)
}

export function isTraderKind(id: unknown): id is TraderKind {
  return typeof id === 'string' && TRADER_KINDS.some((k) => k.id === id)
}

/** Universal condition tiers offered on every listing form. */
export const CONDITIONS = ['New', 'Like New', 'Lightly Used', 'Used'] as const
/** Older condition values still found on existing listings; they map onto the universal tiers. */
export const LEGACY_CONDITIONS = ['Like new', 'Good', 'Well loved'] as const
export type Condition = (typeof CONDITIONS)[number] | (typeof LEGACY_CONDITIONS)[number]

const LEGACY_CONDITION_MAP: Record<string, (typeof CONDITIONS)[number]> = { 'Like new': 'Like New', Good: 'Lightly Used', 'Well loved': 'Used' }

/** Maps any stored or submitted condition (old or new) onto the four universal tiers; null when it is not a condition. */
export function normalizeCondition(value: unknown): (typeof CONDITIONS)[number] | null {
  if (typeof value !== 'string') return null
  const v = value.trim()
  const direct = CONDITIONS.find((c) => c === v)
  if (direct) return direct
  return LEGACY_CONDITION_MAP[v] ?? null
}

export const CONDITION_HELP: Record<(typeof CONDITIONS)[number], string> = {
  New: 'Unused, with tags or sealed',
  'Like New': 'Barely touched, no signs of wear',
  'Lightly Used': 'Used a little, in great shape',
  Used: 'Used and honest about it',
}

export const BRAND_TIERS_NOTE = 'Every brand tier—luxury, mid-tier, small, or unbranded—physical or digital. We have a category for you.'

export const NEW_ONLY_MESSAGE = 'Medical equipment, food, drinks, hygiene, and safety-sensitive items must be New & untouched (factory-sealed).'
export const NEW_ONLY_NOTE = 'Medical equipment, food, drinks, hygiene and safety-sensitive items must be New & untouched (factory-sealed), so New is the only choice here.'

const NEW_ONLY_CATEGORIES = new Set<string>(['medical', 'food-snacks'])
const NEW_ONLY_MICROS = new Set<string>(['hair-products', 'skincare', 'hb-makeup', 'hb-fragrance', 'hb-hygiene', 'dog-food', 'cat-food', 'baby-car-seats'])
const FOOD_TITLE = /\b(food|formula|puree|purée|pouch|pouches|cereal|snack|snacks|juice|soda|drink|drinks|beverage|beverages|water bottle|yogurt|biscuits?|candy|chocolate)\b/i
const BABY_CONSUMABLE = /\b(diapers?|wipes|pacifiers?|teethers?|nipples?|diaper cream|baby powder|baby lotion|ointment|formula)\b/i
const HYGIENE_TITLE = /\b(makeup|cosmetics?|lipstick|mascara|foundation|concealer|eyeshadow|perfume|cologne|fragrance|deodorant|antiperspirant|body wash|shampoo|conditioner|lotion|sunscreen|toothpaste|razor blades?|tampons?|pads|diapers?|wipes)\b/i
const HAZARD_TITLE = /\b(biohazard|bio-hazard|hazmat|hazardous|flammable|propane|butane|gasoline|kerosene|lighter fluid|pesticide|herbicide|insecticide|bleach|solvent|aerosol|ammunition|fireworks|fire extinguisher|smoke (alarm|detector)|carbon monoxide|motor oil|brake fluid|antifreeze|coolant|paint thinner|drain cleaner|e-liquid|vape juice|syringes?|sterile)\b/i

/**
 * Shared server + client rule: true when a listing must be New & untouched (factory-sealed) only.
 * Medical equipment & hospital supplies, food, snacks & drinks, makeup / fragrance / deodorant / hygiene consumables,
 * and safety / technical-hazard / bio-hazard consumables.
 */
export function requiresNewUntouchedCondition(categoryId: string | null | undefined, title = '', microId?: string | null): boolean {
  if (categoryId && NEW_ONLY_CATEGORIES.has(categoryId)) return true
  if (microId && NEW_ONLY_MICROS.has(microId)) return true
  const t = title.toLowerCase().replace(/['’]/g, '')
  if (HAZARD_TITLE.test(t)) return true
  if (microId === 'baby-feeding' && FOOD_TITLE.test(t)) return true
  if ((microId === 'baby-essentials' || microId === 'baby-feeding') && BABY_CONSUMABLE.test(t) && !/\b(bags?|pail|backpack|caddy|changing|organizer)\b/.test(t)) return true
  if (microId === 'hi-paint' && /\b(paint|primer|stain|caulk)\b/.test(t) && !/\b(rollers?|brush(es)?|trays?|tape|cloth)\b/.test(t)) return true
  if (categoryId === 'hair-beauty' && HYGIENE_TITLE.test(t) && !/\b(dryer|iron|wand|clipper|trimmer|brush)\b/.test(t)) return true
  return false
}

/** null when the condition is allowed for this listing; otherwise the safety message. */
export function conditionSafetyProblem(condition: unknown, categoryId: string | null | undefined, title = '', microId?: string | null): string | null {
  const c = normalizeCondition(condition)
  if (c && c !== 'New' && requiresNewUntouchedCondition(categoryId, title, microId)) return NEW_ONLY_MESSAGE
  return null
}

export function getNeighborhood(id: string) {
  return NEIGHBORHOODS.find((n) => n.id === id)
}

export function getCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id)
}

export function isNeighborhoodId(id: unknown): id is NeighborhoodId {
  return typeof id === 'string' && NEIGHBORHOODS.some((n) => n.id === id)
}

export function isCategoryId(id: unknown): id is CategoryId {
  return typeof id === 'string' && CATEGORIES.some((c) => c.id === id)
}

export function milesBetween(a: NeighborhoodId, b: NeighborhoodId) {
  const na = getNeighborhood(a)!
  const nb = getNeighborhood(b)!
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(nb.lat - na.lat)
  const dLng = toRad(nb.lng - na.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(na.lat)) * Math.cos(toRad(nb.lat)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

export function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/${encodeURIComponent(query)}`
}

// ---------- Category cleanliness, safety & freshness guidelines ----------
export interface Guideline {
  key: string
  title: string
  summary: string
  rules: string[]
  /** Expiration / Best-By date: required (must be today or later), optional (validated when given) or not asked. */
  expiry: 'required' | 'optional' | 'none'
  expiryLabel: string
}

const G: Record<string, Omit<Guideline, 'key' | 'expiry' | 'expiryLabel'>> = {
  'pet-gear': {
    title: 'Pet gear cleanliness',
    summary: 'Washed, sanitized & dry; no cracks or rust; toys unused or lightly used & washed; clothes, beds & harnesses freshly laundered; not heavily chewed or worn past safe use.',
    rules: ['Bowls & containers washed, sanitized & dry — no cracks or rust', 'Toys unused or lightly used and washed — no shredded fabric or loose parts', 'Clothes, beds & harnesses freshly laundered and clean', 'Not heavily chewed or worn past safe use'],
  },
  'sealed-food': {
    title: 'Sealed food freshness',
    summary: 'Factory-sealed & unopened (tamper seal intact), clean undamaged packaging, stored properly, and not expired.',
    rules: ['Factory-sealed / unopened — tamper seal intact', 'Clean, undamaged packaging', 'Stored properly (cool, dry, never frozen-thawed)', 'Not expired — you must give the Expiration / Best-By date'],
  },
  'baby-seat': {
    title: 'Baby car seat safety',
    summary: 'Never in a crash, straps & buckles intact, cleaned & sanitized; add the manufacturer expiration date if printed on the seat.',
    rules: ['Never been in a crash', 'Straps & buckles intact and working', 'Cleaned & sanitized', 'Manufacturer safety expiration date (recommended)'],
  },
  'baby-gear': {
    title: 'Baby gear safety',
    summary: 'Never in a crash or recalled, straps & buckles intact, cleaned & sanitized.',
    rules: ['Not recalled and never damaged in a crash or fall', 'Straps, buckles & locks intact', 'Cleaned & sanitized'],
  },
  'baby-clean': {
    title: 'Baby & kids cleanliness',
    summary: 'Freshly laundered or washed & sanitized, no stains, odors or loose parts.',
    rules: ['Clothes freshly laundered — no stains or odors', 'Toys & books washed or wiped down — no loose or broken parts'],
  },
  'vehicle-titled': {
    title: 'Vehicle honesty',
    summary: 'Honest year/make/model & mileage, clean title in your name with no liens, working brakes, tires & lights (or full mechanical disclosure), keys included.',
    rules: ['Honest year, make, model & mileage', 'Clean title in your name — no liens', 'Working brakes, tires & lights — or every issue disclosed', 'All keys included'],
  },
  'vehicle-light': {
    title: 'Ride honesty',
    summary: 'Honest year/make/model & mileage or battery health, working brakes, tires & lights (or full disclosure), charger and keys included.',
    rules: ['Honest year, make, model & mileage / battery health', 'Working brakes, tires & lights — or every issue disclosed', 'Charger and keys included'],
  },
  'car-auto': {
    title: 'Auto supplies safety',
    summary: 'Tires with safe usable tread and no sidewall bulges; tools & parts clean and working; fluids factory-sealed.',
    rules: ['Tires: safe usable tread, no sidewall bulges', 'Tools & parts clean and working', 'Fluids factory-sealed / unopened'],
  },
  'power-tools': {
    title: 'Power tool condition',
    summary: 'Working condition, intact cords and batteries (charger included), no cracked housings or missing guards.',
    rules: ['Tested and working', 'Cord, plug, battery & charger intact', 'No cracked housing or missing safety guard'],
  },
  'paint-sealed': {
    title: 'Paint & supplies freshness',
    summary: 'Paint, caulk and adhesives factory-sealed or fresh and properly sealed — never dried out or leaking; rollers, brushes and tape clean and usable.',
    rules: ['Paint / caulk / adhesive factory-sealed OR fresh and properly sealed', 'Never dried out, skinned over or leaking', 'Rollers, brushes & tape clean and usable'],
  },
  'hand-tools': {
    title: 'Clean & usable tools and hardware',
    summary: 'Clean, usable hand tools, hardware and parts — no heavy rust, cracks or missing pieces; electrical and plumbing parts new or tested.',
    rules: ['Clean and usable — no heavy rust, cracks or missing pieces', 'Sets complete or missing pieces noted', 'Electrical / plumbing parts new or tested'],
  },
  marine: {
    title: 'Seaworthy & usable',
    summary: 'Seaworthy, usable condition; intact stitching, straps & buckles on PFDs and sails; marine electronics working, with an honest condition note.',
    rules: ['Seaworthy and usable — no rot, cracks or failing hardware', 'PFDs & sails: stitching, straps & buckles intact', 'Marine electronics powered-on tested — honest condition note'],
  },
  music: {
    title: 'Instrument condition & safety',
    summary: 'Cleaned and wiped down, playable, with strings / skins / cables intact; electric gear tested working; no cracks or damage undisclosed.',
    rules: ['Wiped down and clean — instrument, case and mouthpieces sanitized', 'Plays and sounds as described; electric gear powers on and has its cable / adapter', 'Say what is worn, cracked, missing or needs new strings / skins / reeds'],
  },
  'kitchen-appliance': {
    title: 'Clean & working appliances',
    summary: 'Cleaned (and descaled for coffee / espresso machines), powers on and works, with its cord, carafe, pot or tray; nothing cracked or burnt-in.',
    rules: ['Cleaned inside and out — coffee, espresso and cappuccino machines descaled and flushed', 'Powers on and works, cord and key parts included (carafe, pod holder, frother, lid)', 'Say if it is Keurig / Nespresso Original or Vertuo and what is worn or missing'],
  },
  movies: {
    title: 'Playable & authentic media',
    summary: 'Playable and tested (no skipping or unreadable scratches), authentic — no bootlegs or burned copies; sealed, rare, slipcover and edition noted.',
    rules: ['Playable — tested, no skipping or unreadable scratches', 'Authentic — no bootlegs, burned or copied discs / tapes', 'Say if it is sealed, rare / out-of-print, has a slipcover, or which edition it is'],
  },
  'video-games': {
    title: 'Game authenticity',
    summary: 'Authentic discs & cartridges (no undisclosed repros), tested working, completeness noted (CIB / case / loose), consoles factory-reset.',
    rules: ['Authentic — no undisclosed reproductions', 'Tested working — no unreadable scratches', 'Completeness noted: CIB, case only or loose', 'Consoles factory-reset and account-signed-out'],
  },
  art: {
    title: 'Art attribution',
    summary: 'Honest attribution (original vs. print, artist or maker — major, branded or independent), signed/numbered status and frame/canvas condition noted.',
    rules: ['Original vs. print stated honestly', 'Artist / maker named — major, branded or independent/local', 'Signed / numbered status noted', 'Frame / canvas condition noted'],
  },
  bedding: {
    title: 'Bedding cleanliness',
    summary: 'Brand-new in package or freshly laundered, stain-free and odor-free; pillows must be brand-new / sealed.',
    rules: ['Brand-new in package OR freshly laundered', 'Stain-free and odor-free', 'Pillows & toppers brand-new / sealed only'],
  },
  clothing: {
    title: 'Clothing condition',
    summary: 'Clean, stain-free and odor-free with honest condition (new with tags, like new, worn or vintage). Designer pieces: say if authentic.',
    rules: ['Clean, stain-free and odor-free', 'Honest condition — new with tags, like new, worn or vintage', 'Designer pieces: authentic, with any proof noted (or say if unsure)'],
  },
  household: {
    title: 'Household items',
    summary: 'Clean, safe and usable — anything around the house you no longer use.',
    rules: ['Clean and usable', 'Honest note of any wear or missing parts', 'Safe to use — no recalled or broken-cord items'],
  },
  'hair-products': {
    title: 'Untouched & factory-sealed hair & beauty',
    summary: 'Makeup, deodorant, fragrance, skincare and beauty products must be untouched & factory-sealed (fragrances unused / sealed or a full bottle, boxed) and unexpired. No opened, used, swatched or partially used products.',
    rules: ['Untouched & factory-sealed — never opened, used, swatched or sampled (makeup, deodorant, personal hygiene, skincare and beauty products)', 'Fragrances: authentic, untouched / sealed, or a full bottle in its box', 'Unexpired — add the expiration date if printed on it'],
  },
  'hair-tools': {
    title: 'Hot tools & grooming',
    summary: 'Tested working, cleaned & sanitized, intact cords.',
    rules: ['Tested working', 'Cleaned & sanitized', 'Cord and plug intact'],
  },
  bags: {
    title: 'Bag condition',
    summary: 'Clean interior and exterior, working zippers and straps, and honest authentic-or-not disclosure for designer pieces.',
    rules: ['Clean inside and out — no mold, odor or heavy stains', 'Zippers, straps, handles and clasps working', 'Designer pieces: authentic, with any proof noted (or say if unsure)'],
  },
  footwear: {
    title: 'Footwear condition',
    summary: 'Clean soles and insoles, honest wear note, and authentic (no undisclosed fakes) for limited and designer pairs.',
    rules: ['Clean soles and insoles — no odor', 'Honest wear note (creasing, heel drag, sole wear)', 'Authentic — no undisclosed replicas; box / laces noted'],
  },
  holiday: {
    title: 'Holiday decor condition',
    summary: 'Lights tested working; decor clean and intact with no missing pieces.',
    rules: ['String lights and electrics tested working', 'Clean and intact — no breaks, mold or missing pieces', 'Sets complete, or missing pieces noted'],
  },
  'med-durable': {
    title: 'Medical equipment safety',
    summary: 'Thoroughly cleaned, sanitized and fully working. No prescription medications, controlled substances, or opened sterile / biohazard items.',
    rules: ['Thoroughly cleaned and sanitized', 'Fully working — batteries, cuffs, wheels, brakes and straps intact', 'NO prescription medications or controlled substances', 'NO opened sterile or biohazard items'],
  },
  'med-sealed': {
    title: 'Sealed hospital supplies',
    summary: 'Factory-sealed, unused and unexpired (Expiration date required). No prescription medications, controlled substances, or opened sterile / biohazard items.',
    rules: ['Factory-sealed and unused — packaging intact', 'Unexpired — give the Expiration date', 'NO prescription medications or controlled substances', 'NO opened sterile or biohazard items'],
  },
  candles: {
    title: 'Candles & fragrance',
    summary: 'Unused / unburned, or clean with plenty of wax left; diffusers and holders clean and intact; scent and size noted.',
    rules: ['Unused / unburned — or clean, no soot, with plenty of wax left', 'Diffusers and candle holders clean and intact', 'Scent and size noted'],
  },
  eyewear: {
    title: 'Eyewear condition',
    summary: 'Clean, honest lens condition (scratches, coatings, prescription or not) and intact frames and hinges; authentic disclosure for designer pairs.',
    rules: ['Lens condition stated honestly — scratches, coating, prescription or not', 'Frames, hinges and nose pads intact', 'Designer pairs: authentic, or say if unsure'],
  },
  jewelry: {
    title: 'Jewelry honesty',
    summary: 'Authentic, honest metal and stone disclosure (gold, sterling, plated, real or lab/simulated stones); clasps and settings intact.',
    rules: ['Metal stated honestly — gold karat, sterling, plated or unknown', 'Stones stated honestly — real, lab-grown or simulated', 'Clasps, settings and chains intact'],
  },
  watch: {
    title: 'Watch condition',
    summary: 'Authentic, with a working movement (or battery) noted; crystal, case and band condition described honestly.',
    rules: ['Authentic — no undisclosed replicas or aftermarket parts', 'Movement working (automatic / quartz) or battery condition noted', 'Crystal, case and band condition described'],
  },
  smartwatch: {
    title: 'Smartwatch reset',
    summary: 'Unpaired, unlocked and factory-reset (no Activation Lock / Google or Samsung account); battery and screen condition noted.',
    rules: ['Unpaired from your phone and account-unlocked (no Activation Lock)', 'Factory-reset', 'Battery health and screen condition noted'],
  },
  earphones: {
    title: 'Earphones hygiene',
    summary: 'Ear tips and pads sanitized and cleaned (or brand-new replacement tips included), both sides working, cables and cases intact.',
    rules: ['Ear tips / pads sanitized and cleaned — or fresh replacement tips included', 'Both sides tested working', 'Cable, plug, case and charging intact'],
  },
  tcg: {
    title: 'Trading card authenticity & condition',
    summary: 'Authentic, non-counterfeit cards only; condition (NM / LP / MP / HP / damaged) or grade stated honestly; unopened packs, boxes & ETBs must be factory-sealed.',
    rules: ['Authentic — no counterfeit, proxy or reprinted-as-real cards', 'Condition (Near Mint, Lightly Played, Played, Damaged) or grade stated honestly, with edge / surface wear noted', 'Sealed packs, boxes & ETBs are factory-sealed — never resealed or searched', 'Decks complete as described; sleeved or graded cards noted', 'Collections, binders & lots: list what is in them (count, sets, best cards) — single-for-single, multi-card lot, sealed pack/box and trade-up swaps all welcome'],
  },
  coins: {
    title: 'Coin authenticity',
    summary: 'Authentic coins only (no replicas sold as real), with date, mint mark and grade noted; graded slabs keep their original holder; handled by the edges.',
    rules: ['Authentic — no replicas, fantasy pieces or altered dates', 'Date, mint mark and condition or grade noted honestly', 'Graded slabs (PCGS / NGC / ANACS) stay in their original sealed holder', 'Sets, albums & collections: list what is in them'],
  },
  printing: {
    title: 'Printer & supplies honesty',
    summary: 'Printers power on and print (or an honest condition note); ink, toner and paper are the genuine item described, with any opened packaging noted.',
    rules: ['Printers power on and print — or an honest condition note', 'Ink & toner: model it fits noted, unexpired where a date is printed', 'Paper & labels: size, count and weight noted', '3D filament: material, diameter and spool condition noted'],
  },
  digital: {
    title: 'Digital & Virtual Creations: 100% legal, owned & transferable',
    summary: 'Every digital item must be 100% legal, genuinely owned by you and legally transferable from your phone: no pirated media, no unauthorized copies of copyrighted work, no illegal content and no shared account logins or passwords. Digital currencies and securities are not traded here; they belong to the Future Blueprint, pending licensing.',
    rules: ['100% legal: no pirated media, no unauthorized copies of copyrighted work, no illegal content', 'Genuinely owned by you, and you have the legal right to transfer it', 'It moves by phone: send, share or transfer it in the app it lives in', 'Never shared account logins, passwords or access codes', 'Tickets & passes must be genuinely transferable and still valid; original work: say so', 'Digital currencies and securities are NOT traded here; they are part of the Future Blueprint, pending licensing', 'Digital ↔ Digital and Digital ↔ Physical swaps are both welcome'],
  },
  electronics: {
    title: 'Electronics honesty',
    summary: 'Powers on or honest condition note; phones, tablets & computers account-unlocked and factory-reset.',
    rules: ['Powers on — or an honest condition note', 'Phones, tablets & computers: account-unlocked and factory-reset'],
  },
}

const FOODISH = /\b(food|formula|puree|purée|pouch|pouches|cereal|snack|snacks|juice|baby-food|yogurt|biscuits?)\b/i
const FOOD_MICROS = new Set(['dog-food', 'cat-food'])
const EXPIRY: Record<string, { expiry: Guideline['expiry']; label: string }> = {
  'sealed-food': { expiry: 'required', label: 'Expiration / Best-By date' },
  'baby-seat': { expiry: 'optional', label: 'Manufacturer expiration date' },
  'hair-products': { expiry: 'optional', label: 'Expiration date' },
  'med-sealed': { expiry: 'required', label: 'Expiration date' },
  'paint-sealed': { expiry: 'optional', label: 'Expiration / best-by date (if printed)' },
}

/** The guideline that applies to a category / micro category (null when none). The title only decides baby feeding gear vs. baby food. */
export function guidelineFor(category: string, micro: string, title = ''): Guideline | null {
  let key: string | null = null
  switch (category) {
    case 'dog-supplies':
    case 'cat-supplies':
      key = FOOD_MICROS.has(micro) ? 'sealed-food' : 'pet-gear'
      break
    case 'food-snacks':
      key = 'sealed-food'
      break
    case 'baby-kids':
      key = micro === 'baby-car-seats' ? 'baby-seat'
        : micro === 'baby-feeding' ? (FOODISH.test(title) ? 'sealed-food' : 'baby-clean')
        : micro === 'baby-clothes' || micro === 'baby-kids-clothes' || micro === 'baby-toys' ? 'baby-clean'
        : 'baby-gear'
      break
    case 'vehicles':
      key = ['veh-cars', 'veh-moto', 'veh-exotic', 'veh-mid', 'veh-classic'].includes(micro) ? 'vehicle-titled' : 'vehicle-light'
      break
    case 'car-auto': key = 'car-auto'; break
    case 'video-games': key = 'video-games'; break
    case 'movies': key = 'movies'; break
    case 'music': key = 'music'; break
    case 'kitchen': key = micro === 'appliances' || micro === 'coffee' ? 'kitchen-appliance' : null; break
    case 'marine': key = 'marine'; break
    case 'cards': key = ['pokemon-cards', 'yugioh-cards', 'mtg-cards', 'sports-cards', 'tcg', 'graded', 'sealed'].includes(micro) ? 'tcg' : null; break
    case 'medical': key = micro === 'med-supplies' ? 'med-sealed' : 'med-durable'; break
    case 'bags-luggage': key = 'bags'; break
    case 'clothing': key = 'clothing'; break
    case 'other': key = micro === 'household' ? 'household' : null; break
    case 'footwear': key = 'footwear'; break
    case 'holiday': key = 'holiday'; break
    case 'home-improvement': key = micro === 'hi-power' ? 'power-tools' : micro === 'hi-paint' ? 'paint-sealed' : 'hand-tools'; break
    case 'art': key = 'art'; break
    case 'bedding': key = micro === 'bed-candles' ? 'candles' : 'bedding'; break
    case 'hair-beauty': key = ['hair-products', 'skincare', 'hb-makeup', 'hb-fragrance', 'hb-hygiene'].includes(micro) ? 'hair-products' : 'hair-tools'; break
    case 'electronics': key = micro === 'headphones' ? 'earphones' : 'electronics'; break
    case 'coins': key = 'coins'; break
    case 'printing': key = 'printing'; break
    case 'digital': key = 'digital'; break
    case 'jewelry': key = micro === 'jw-eyewear' ? 'eyewear' : micro === 'jw-apple' || micro === 'jw-android' ? 'smartwatch' : micro === 'jw-watches' || micro === 'jw-digital-watches' || micro === 'jw-bands' ? 'watch' : 'jewelry'; break
  }
  if (!key) return null
  const ex = EXPIRY[key]
  return { key, ...G[key], expiry: ex?.expiry ?? 'none', expiryLabel: ex?.label ?? '' }
}

/** Today's date (YYYY-MM-DD) in New York, where Evenzo trades. */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** null when the Best-By date is a real YYYY-MM-DD that is today or later; otherwise the reason. */
export function expiryProblem(value: string, now = new Date()): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Enter the Expiration / Best-By date as YYYY-MM-DD'
  const d = new Date(value + 'T00:00:00Z')
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return 'That Expiration / Best-By date is not a real date'
  if (value < todayISO(now)) return 'That item is expired (Best-By ' + value + ') — Evenzo only takes unexpired food, drinks and sealed products'
  if (value > '2100-12-31') return 'That Expiration / Best-By date looks wrong'
  return null
}

export const isExpired = (expiresOn: string | null | undefined, now = new Date()) => !!expiresOn && expiresOn < todayISO(now)

/** Label for the make/brand field that adapts to what is being listed. */
export function brandLabel(category: string | null | undefined) {
  switch (category) {
    case 'art': return 'Artist / Brand'
    case 'vehicles': case 'car-auto': case 'electronics': case 'video-games': return 'Make / Brand'
    default: return 'Make / Brand'
  }
}

/** Flagship "keep it off the curb" categories for Before You Toss It — every piece trades in person at a Safe Trade Spot. */
export const CURB_FINDS = [
  { category: 'art', label: 'Art & Paintings', example: 'Oil painting' },
  { category: 'video-games', label: 'Video games & retro', example: 'Nintendo 64 console' },
  { category: 'movies', label: 'Movies, VHS & rare media', example: 'Rare VHS tape' },
  { category: 'dog-supplies', label: 'Dog supplies', example: 'Dog bowl' },
  { category: 'cat-supplies', label: 'Cat supplies', example: 'Cat tree' },
  { category: 'food-snacks', label: 'Sealed food & snacks', example: 'Sealed granola bars' },
  { category: 'vehicles', label: 'Vehicles & rides', example: 'E-bike' },
  { category: 'marine', label: 'Sailing & marine gear', example: 'Life jacket' },
  { category: 'electronics', label: 'iPods & old electronics', example: 'iPod Classic' },
  { category: 'jewelry', label: 'Jewelry & watches', example: 'Apple Watch' },
  { category: 'medical', label: 'Medical equipment & unused supplies', example: 'Walker' },
  { category: 'bags-luggage', label: 'Bags & luggage', example: 'Designer handbag' },
  { category: 'footwear', label: 'Shoes & sneakers', example: 'Nike sneakers' },
  { category: 'holiday', label: 'Holiday decor', example: 'Christmas tree' },
  { category: 'home-improvement', label: 'Tools & home improvement', example: 'Cordless drill' },
  { category: 'cards', label: 'Funko Pops, figures, dolls & LEGO', example: 'Funko Pop' },
  { category: 'media', label: 'Books, pens & stationery', example: 'Notebooks' },
  { category: 'bedding', label: 'Bedding, bath & linens', example: 'Bath mat' },
  { category: 'clothing', label: 'Clothing & wardrobe', example: 'Vintage jeans' },
  { category: 'other', label: 'Everyday household items', example: 'Towels' },
  { category: 'hair-beauty', label: 'Hair & beauty', example: 'Blow dryer' },
] as const
