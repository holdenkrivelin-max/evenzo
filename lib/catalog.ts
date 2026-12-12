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
    name: 'Collectibles, Toys, Dolls & Trading Cards',
    search: 'trading card shop',
    micros: [
      micro('funko', 'Funko Pops', 'funko funko-pop funko-pops pop-vinyl'),
      micro('pokemon-cards', 'Pokémon Cards (Old & New — Single Cards, Decks & Sealed Packs/Boxes/ETBs)', 'pokemon pokemon-card pokemon-cards pokemon-deck pokemon-pack booster-pack etb elite-trainer-box vintage-pokemon wotc charizard pikachu holo-pokemon pokemon-trading-cards pokemon-tcg pokemon-collection pokemon-binder pokemon-lot'),
      micro('yugioh-cards', 'Yu-Gi-Oh! Cards (Single Cards, Decks & Sealed Packs/Boxes)', 'yugioh yu-gi-oh yugioh-card yugioh-cards yugioh-deck yugioh-pack structure-deck duel-monsters blue-eyes dark-magician yugioh-trading-cards yugioh-collection yugioh-binder yugioh-lot'),
      micro('mtg-cards', 'Magic: The Gathering / MTG (Single Cards, Decks & Sealed Packs/Boxes)', 'magic-the-gathering mtg mtg-card mtg-cards mtg-deck commander-deck mtg-pack draft-booster collector-booster magic-the-gathering-cards magic-cards mtg-collection mtg-binder mtg-lot'),
      micro('hero-figures', 'DC & Marvel Action Figures & Figurines', 'dc marvel batman superman spider-man spiderman avengers action-figure action-figures figurine figurines marvel-legends statue'),
      micro('dolls', 'Barbie & American Girl Dolls', 'barbie american-girl doll dolls dollhouse cabbage-patch bratz monster-high'),
      micro('lego', 'LEGO & Building Sets', 'lego legos building-set building-blocks mega-bloks k-nex duplo lincoln-logs'),
      micro('collectibles', 'Collectibles & Memorabilia', 'trading-cards collectible collectibles memorabilia autograph autographed pin pins coin coins stamp stamps souvenir keepsake'),
      micro('toys-figures', 'Vintage Toys & Action Figures', 'action-figure figure figures vintage-toy hot-wheels diecast lego-minifigure transformers transformer gi-joe'),
      micro('sports-cards', 'Sports Cards & Full Card Collections (Binders, Lots, Graded Slabs — PSA/BGS/CGC, Baseball, Basketball, Football, Hockey, Soccer)', 'baseball basketball football hockey soccer topps panini prizm rookie sports-card sports-cards baseball-card baseball-cards basketball-card basketball-cards football-card football-cards hockey-card hockey-cards soccer-card soccer-cards rookie-card rookie-cards card-collection card-collections card-binder card-binders card-lot card-lots card-bundle card-bundles card-set card-sets full-set collection-lot graded-card graded-cards graded-slab graded-slabs psa bgs cgc sgc'),
      micro('tcg', 'One Piece, Lorcana & All Other TCGs (Single Cards, Decks, Lots & Sealed Packs/Boxes)', 'lorcana disney-lorcana one-piece one-piece-card one-piece-cards digimon flesh-and-blood dragon-ball-super star-wars-unlimited tcg ccg collectible-card-game tcg-collection tcg-lot tcg-binder booster'),
      micro('graded', 'Graded slabs (PSA / BGS / CGC)', 'psa bgs cgc sgc graded slab slabs graded-slab psa-graded'),
      micro('sealed', 'Sealed boxes & packs', 'booster-box elite-trainer-box etb display-box blister-pack'),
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
    name: 'Art & Paintings',
    search: 'art and antiques shop',
    micros: [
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
    name: 'Bags, Wallets, Backpacks, Handbags & Luggage',
    search: 'handbag and luggage store',
    micros: [
      micro('bag-wallets', 'Wallets & Cardholders (Men\'s & Women\'s)', 'wallet wallets cardholder cardholders card-holder card-case billfold bifold trifold coin-purse money-clip passport-holder wristlet mens-wallet womens-wallet'),
      micro('bag-designer', 'Handbags & Purses (Designer & Non-Designer)', 'handbag handbags purse purses louis-vuitton gucci prada chanel coach michael-kors kate-spade hermes birkin fendi burberry'),
      micro('bag-totes', 'Totes & Shoppers', 'tote totes tote-bag canvas-tote shopper shoppers'),
      micro('bag-backpacks', 'Backpacks & Laptop Bags', 'backpack backpacks rucksack laptop-bag messenger briefcase'),
      micro('bag-crossbody', 'Crossbody, Shoulder & Clutch Bags', 'crossbody shoulder-bag clutch clutches satchel hobo fanny-pack belt-bag'),
      micro('bag-luggage', 'Suitcases, Carry-Ons & Duffels', 'bag bags suitcase suitcases luggage carry-on duffel duffle duffels trolley rimowa samsonite'),
    ],
  },
  {
    id: 'footwear',
    name: 'Shoes & Sneakers',
    search: 'shoe store',
    micros: [
      micro('shoe-sneakers', 'Sneakers & Limited Kicks', 'sneaker sneakers kicks jordan jordans dunks yeezy nike adidas new-balance air-force converse vans puma reebok asics trainers'),
      micro('shoe-boots', 'Boots', 'boot boots timberland uggs ugg chelsea-boots work-boots hiking-boots combat-boots doc-martens'),
      micro('shoe-dress', 'Dress Shoes & Heels', 'heels heel pumps stilettos oxford oxfords dress-shoes wedges flats'),
      micro('shoe-sandals', 'Sandals', 'sandal sandals flip-flops slides birkenstock crocs'),
      micro('shoe-loafers', 'Loafers & Everyday Footwear', 'loafer loafers shoes shoe slip-ons slippers mules clogs everyday-shoes'),
    ],
  },
  {
    id: 'holiday',
    name: 'Holiday & Seasonal Decor',
    search: 'party and seasonal store',
    micros: [
      micro('hol-christmas', 'Christmas Trees & Decor', 'holiday-decorations holiday-decoration holiday-decor christmas xmas tree trees santa nativity stockings advent'),
      micro('hol-halloween', 'Halloween Decor & Costumes', 'halloween pumpkin costume costumes spooky skeleton'),
      micro('hol-hanukkah', 'Hanukkah & Seasonal Decor', 'hanukkah menorah dreidel easter valentines thanksgiving diwali seasonal'),
      micro('hol-lights', 'String Lights & Wreaths', 'string-lights fairy-lights wreath wreaths garland lights'),
      micro('hol-ornaments', 'Ornaments', 'christmas-ornaments ornament ornaments bauble baubles'),
      micro('hol-party', 'Party & Event Decor', 'party balloons banner streamers centerpiece tablecloth confetti event-decor'),
    ],
  },
  {
    id: 'clothing',
    name: 'Clothing & Wardrobe — Designer & Non-Designer, Vintage, Old & New',
    search: 'clothing store',
    micros: [
      micro('cl-blazers', 'Blazers & Suits', 'blazer blazers suit suits tuxedo sport-coat suit-jacket three-piece'),
      micro('cl-dress-pants', 'Dress Pants & Trousers', 'dress-pants dress-pant slacks trousers chinos khakis dress-trousers'),
      micro('cl-dresses', 'Dresses & Skirts', 'dress dresses gown gowns skirt skirts sundress maxi cocktail-dress prom'),
      micro('cl-jeans', 'Jeans & Denim (Vintage, Old & New)', 'jeans jean denim levis wrangler'),
      micro('outerwear', 'Jackets & Coats (Old & New, Vintage & Designer)', 'jacket jackets coat coats parka puffer vest windbreaker bomber leather-jacket denim-jacket trench peacoat raincoat varsity'),
      micro('tops', 'Shirts & Tops', 'shirt shirts tee tees t-shirt t-shirts blouse blouses polo polos top tops tank henley jersey button-down dress-shirt'),
      micro('cl-sweaters', 'Sweaters & Activewear', 'sweater sweaters sweatshirt sweatshirts hoodie hoodies cardigan pullover knit activewear sweatpants tracksuit yoga-pants athleisure workout'),
      micro('bottoms', 'Shorts, Pants & Other Bottoms', 'pants shorts joggers cargo cargos leggings'),
      micro('shoes', 'Shoes & sneakers (older listings)', 'shoes sneakers boots jordan jordans dunks heels loafers'),
      micro('bags', 'Bags & accessories (older listings)', 'hat cap belt scarf gloves beanie'),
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
      micro('cameras', 'Cameras, Lenses & Film/Polaroid', 'camera cameras lens lenses polaroid gopro drone film dslr mirrorless instant-camera 35mm slr camcorder'),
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
    name: 'Office',
    search: 'office supply store',
    micros: [
      micro('office-seating', 'Office chairs', 'aeron ergonomic task office-chair'),
      micro('office-desks', 'Desks & workstations', 'standing workstation sit-stand'),
      micro('office-tech', 'Printers & office tech', 'printer scanner projector whiteboard shredder'),
      micro('office-supplies', 'Filing & Office Supplies', 'filing file-cabinet supplies'),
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
    name: 'Movies, VHS & Physical Media',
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
      micro('games', 'Board games & puzzles', 'board-game boardgame puzzle chess catan'),
    ],
  },
  {
    id: 'video-games',
    name: 'Video Games & Retro Gaming',
    search: 'video game store',
    micros: [
      micro('vg-ps5', 'PS5 Consoles, Games & Controllers', 'ps5 playstation-5 playstation5 dualsense ps5-controller ps5-console ps5-game'),
      micro('vg-xbox-classic', 'Original Xbox (1st Gen) & Xbox 360 (All Models, Games & Controllers)', 'original-xbox xbox-classic xbox-1st-gen xbox-first-gen xbox-og xbox-360 xbox360 xbox-360-s xbox-360-e xbox-360-elite xbox-360-arcade xbox-360-pro xbox-360-controller xbox-controller'),
      micro('vg-xbox', 'Xbox One & Xbox Series X|S (Consoles, Games & Controllers)', 'xbox xbox-one xbox-one-s xbox-one-x series-x series-s xbox-series-x xbox-series-s xbox-controller'),
      micro('vg-switch', 'Nintendo Switch Games & Consoles', 'switch joy-con'),
      micro('vg-switch2', 'Nintendo Switch 2 Games & Consoles', 'switch-2 switch2 switch'),
      micro('vg-ds', 'Nintendo DS, 2DS & 3DS', 'ds 2ds 3ds nintendo-ds dsi ds-lite new-3ds'),
      micro('vg-gameboy', 'Game Boy / GBC / Game Boy Advance (GBA)', 'game-boy gameboy gba gbc gb game-boy-color game-boy-advance gameboy-advance gameboy-color'),
      micro('vg-n64', 'Nintendo 64 (N64)', 'n64 nintendo-64 nintendo64'),
      micro('vg-dreamcast', 'Sega Dreamcast', 'dreamcast'),
      micro('vg-ps', 'PlayStation 1 (PS1), PS2, PS3 & PS4 (Games, Consoles & Controllers)', 'ps1 ps2 ps3 ps4 psx psone playstation playstation-1 playstation-2 playstation-3 playstation-4 playstation1 playstation2 playstation3 playstation4 dualshock dualshock-4 dualshock-3 dualshock-2 psp vita'),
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
      micro('baby-feeding', 'Feeding Gear & Sealed Baby Food', 'bottle bottles breast-pump formula baby-food puree pouch pouches bib sippy feeding'),
      micro('baby-clothes', 'Baby & Kids Clothes', 'onesie onesies toddler baby-clothes kids-clothes romper bodysuit'),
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
      micro('jw-jewelry', 'Rings, Necklaces, Bracelets & Earrings (Fine, Sterling, Gold & Everyday)', 'ring rings necklace necklaces bracelet bracelets earring earrings pendant chain chains bangle anklet brooch gold sterling silver diamond jewelry jewellery'),
      micro('jw-vintage', 'Vintage & Estate Jewelry', 'estate vintage-jewelry antique-jewelry heirloom costume-jewelry'),
      micro('jw-watches', 'Luxury, Automatic & Quartz Watches', 'watch watches wristwatch rolex omega seiko casio citizen tissot timex hamilton tag-heuer automatic quartz chronograph luxury-watch'),
      micro('jw-apple', 'Apple Watches (All Series, SE & Ultra)', 'apple apple-watch apple-watches iwatch series ultra'),
      micro('jw-android', 'Android & Fitness Smartwatches (Samsung, Pixel, Garmin, Fitbit)', 'smartwatch smartwatches samsung galaxy galaxy-watch pixel pixel-watch garmin fitbit wear-os android-watch amazfit huawei'),
      micro('jw-eyewear', 'Sunglasses & Eyewear', 'reading-glasses reading-glass sunglasses sunglass glasses eyewear eyeglasses spectacles blue-light ray-ban oakley glasses-case designer-sunglasses'),
      micro('jw-bands', 'Watch Bands & Accessories', 'apple-watch-band watch-band watch-bands band bands strap straps watch-strap watch-accessories watch-winder watch-box'),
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
    name: 'Sports, Fitness & Outdoor Gear',
    search: 'sporting goods store',
    micros: [
      micro('sports-team', 'Team Sports & Equipment', 'baseball bat glove basketball football soccer-ball hockey lacrosse helmet cleats tennis racket racquet golf'),
      micro('sports-fitness', 'Fitness & Gym Equipment', 'treadmill dumbbell dumbbells kettlebell barbell weights yoga yoga-mat peloton bench resistance-bands'),
      micro('sports-outdoor', 'Camping, Hiking & Outdoor', 'camping tent sleeping-bag hiking backpacking cooler lantern trekking'),
      micro('sports-winter', 'Ski, Snow & Water Sports', 'ski skis snowboard surfboard fishing-rod fishing wetsuit'),
    ],
  },
  {
    id: 'music',
    name: 'Musical Instruments & Studio/DJ Gear',
    search: 'music store',
    micros: [
      micro('music-strings', 'Guitars & Basses (Acoustic, Electric, Old & New)', 'guitar guitars bass basses acoustic electric ukulele banjo mandolin fender gibson ibanez epiphone martin taylor'),
      micro('music-drums', 'Drums, Percussion & Drum Kits', 'drum drums drumset drum-kit drumkit percussion snare cymbal cymbals bongo bongos conga congas cajon tambourine xylophone marimba'),
      micro('music-amps', 'Amps, Pedals & Audio Effects', 'guitar-amp guitar-amps bass-amp bass-amps marshall amp amps amplifier amplifiers pedal pedals effects effect distortion overdrive reverb delay looper multi-effects pedalboard'),
      micro('music-keys', 'Keyboards, Pianos & Synths', 'piano pianos keyboard keyboards synthesizer synth synths organ midi yamaha casio roland korg'),
      micro('music-studio', 'DJ, Studio & Recording Gear', 'dj dj-controller mixer microphone microphones audio-interface studio-monitors turntables turntable recording studio interface'),
      micro('music-band', 'Band, Strings, Brass & Woodwind Instruments', 'violin viola cello trumpet saxophone sax clarinet flute trombone harmonica oboe bassoon tuba horn recorder orchestra band brass woodwind'),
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
      micro('veh-cars', 'Cars & SUVs', 'car cars suv suvs sedan coupe hatchback minivan pickup truck vehicle automobile honda toyota ford chevy tesla bmw audi mercedes nissan hyundai kia subaru jeep volkswagen civic corolla camry mustang'),
      micro('veh-moto', 'Motorcycles & Mopeds', 'motorcycle motorcycles moped mopeds harley vespa yamaha ducati dirt-bike motorbike'),
      micro('veh-ebikes', 'Electric Bikes (E-Bikes)', 'e-bike ebike ebikes e-bikes electric-bike electric-bikes pedal-assist'),
      micro('veh-escooters', 'Electric Scooters (E-Scooters) & Scooters', 'e-scooter escooter scooter scooters electric-scooter xiaomi segway razor'),
      micro('veh-bicycles', 'Bicycles (Road, City, Mountain, Kids)', 'bicycle bicycles bike bikes road-bike mountain-bike trek specialized schwinn cannondale'),
      micro('veh-mobility', 'Skateboards & Personal Mobility', 'skateboard skateboards longboard hoverboard onewheel unicycle rollerblades skates'),
    ],
  },
  {
    id: 'other',
    name: 'Everyday Household Items & Everything Else',
    search: 'thrift store',
    micros: [
      micro('sports-gear', 'Sports & outdoors (older listings)', ''),
      micro('instruments', 'Instruments (older listings)', 'guitar bass piano keyboard-synth drum drums violin ukulele'),
      micro('kids', 'Kids & toys', 'toy toys kids'),
      micro('household', 'Everyday Household Items (Anything Usable Around the House)', 'vacuum broom mop iron fan heater humidifier curtains curtain basket hamper laundry rug-pad organizer dustpan bucket hanger hangers ironing-board drying-rack clothes-rack storage-bin storage-bins storage-container storage-containers food-storage trash-can garbage-can vase vases picture-frame picture-frames clock clocks umbrella umbrellas flashlight flashlights light-bulb light-bulbs doormat welcome-mat air-purifier cleaning-supplies sponges squeegee plunger rug rugs mirror'),
      micro('rare-finds', 'Rare & Unusual Finds', 'rare antique vintage unusual one-of-a-kind relic curio curiosity'),
      micro('everything-else', 'Everything else', ''),
    ],
  },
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
export function classifyItem(title: string, kind?: string, hint?: string, microHint?: string) {
  if (microHint) {
    const hm = getMicro(microHint)
    if (hm && (!hint || hm.category === hint)) return { category: hm.category, micro: hm.id as MicroId, matched: true }
  }
  const words = title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const joined = words.join(' ')
  let best: { category: CategoryId; micro: MicroId; score: number } | null = null
  const strict = hint && isCategoryId(hint) ? hint : null
  for (const c of CATEGORIES) {
    if (strict && c.id !== strict) continue
    for (const m of c.micros) {
      let score = 0
      const used = new Set<number>()
      for (const w of m.words) {
        if (!w) continue
        if (w.includes('-')) {
          if (joined.includes(w.replace(/-/g, ' ')) || words.includes(w)) score += 3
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
      // A mouse or keyboard "for" a laptop/computer is a peripheral, not the computer itself (unless it is a case, sleeve or bag).
      if (m.id === 'peripherals' && words.some((x) => PERIPHERAL_WORDS.has(x)) && words.some((x) => COMPUTER_WORDS.has(x)) && !words.some((x) => CASE_WORDS.has(x))) score += 2
      if (hint === c.id) score += 1
      if (kind && HOSPITALITY_KINDS[kind] === c.id) score += 1
      if (!best || score > best.score) best = { category: c.id, micro: m.id as MicroId, score }
    }
  }
  if (best) return { category: best.category, micro: best.micro, matched: true }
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

export const CONDITIONS = ['New', 'Like new', 'Good', 'Well loved'] as const
export type Condition = (typeof CONDITIONS)[number]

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
        : micro === 'baby-clothes' || micro === 'baby-toys' ? 'baby-clean'
        : 'baby-gear'
      break
    case 'vehicles':
      key = micro === 'veh-cars' || micro === 'veh-moto' ? 'vehicle-titled' : 'vehicle-light'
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
    case 'jewelry': key = micro === 'jw-eyewear' ? 'eyewear' : micro === 'jw-apple' || micro === 'jw-android' ? 'smartwatch' : micro === 'jw-watches' || micro === 'jw-bands' ? 'watch' : 'jewelry'; break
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

/** Small pieces that can change hands on a stoop (no meetup). Vehicles never can. */
const STOOP_NO = new Set(['dog-beds', 'cat-scratchers', 'cat-beds', 'baby-car-seats', 'baby-strollers', 'baby-cribs', 'auto-tires', 'auto-racks', 'auto-tools', 'tvs', 'computers', 'hi-ladders', 'hi-garden', 'med-mobility', 'hol-christmas', 'marine-sails', 'marine-paddle', 'paintings', 'statues', 'prints', 'art-signed', 'art-local', 'decor'])
export function stoopFriendly(category: string, micro: string) {
  return category !== 'vehicles' && !STOOP_NO.has(micro) && ['dog-supplies', 'cat-supplies', 'food-snacks', 'video-games', 'electronics', 'art', 'hair-beauty', 'bedding', 'baby-kids', 'car-auto', 'movies', 'home-improvement', 'marine', 'cards', 'media', 'jewelry', 'bags-luggage', 'footwear', 'holiday', 'medical'].includes(category)
}

/** Flagship "don't leave value on the curb" categories for Before You Toss It. */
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
