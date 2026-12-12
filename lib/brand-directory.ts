/**
 * All-Categories Brand & Product Directory for Evenzo.
 * Real-world brands / makers and representative product types for every one of the 43 catalog categories.
 * Used by Search, Beck/Becka auto-placement (classifyItem) and the open Brand / Maker field.
 * Any brand NOT listed here is still accepted everywhere: the directory only suggests, it never restricts.
 * (This file must not import lib/catalog.ts — catalog imports it.)
 */
import { LUX_ADDS, BRAND_ADDS_VG, PRODUCT_ADDS } from './brand-lux'
export const UNBRANDED = 'Unbranded / Handmade'
export const INDEPENDENT = 'Independent / Local Maker'
export const OPEN_BRAND_OPTIONS = [UNBRANDED, INDEPENDENT] as const

interface DirEntry { brands: string; products: string }

const RAW: Record<string, DirEntry> = {
  cards: {
    brands: 'Funko|Marvel|DC Comics|Capcom|LEGO|Hot Toys|Sideshow Collectibles|NECA|McFarlane Toys|Bandai|S.H.Figuarts|Hasbro|Mattel|Hot Wheels|Pokémon|Yu-Gi-Oh!|Magic: The Gathering|Wizards of the Coast|Topps|Panini|Upper Deck|Konami|Disney Lorcana|One Piece Card Game|Digimon|Flesh and Blood|PSA|BGS|CGC|SGC|Barbie|American Girl|Bratz|Monster High|Kenner|Transformers|G.I. Joe|Star Wars|Spider-Man|Batman|Superman|Marvel Legends|Good Smile Company|Kotobukiya|Medicom|Jada Toys|Playmobil|Squishmallows|Build-A-Bear|Care Bears|My Little Pony|Teenage Mutant Ninja Turtles|Masters of the Universe|Nendoroid|Banpresto|Mezco|Diamond Select|Prime 1 Studio|Iron Studios|Beast Kingdom|Mighty Jaxx|Kidrobot|Mondo|Hallmark Keepsake|Department 56|Lladró|Precious Moments|Beanie Babies|Steiff',
    products: 'Funko Pop vinyl figure|Pokémon booster box|Elite Trainer Box|Graded PSA 10 card|Yu-Gi-Oh! structure deck|MTG Commander deck|Batman action figure|Spider-Man statue|Marvel Legends figure|Hot Toys 1/6 figure|LEGO Star Wars set|Barbie doll|Hot Wheels case|Transformers figure|Sealed toy on card|Figurine|Plush|Trading card binder|Collector statue',
  },
  'sports-memorabilia': {
    brands: 'Mitchell & Ness|Fanatics|Nike|Adidas|Majestic|Champion|Starter|Russell Athletic|New Era|47 Brand|Upper Deck|Steiner Sports|Tristar|JSA|Beckett|PSA/DNA|Panini|Topps|Rawlings|Wilson|Spalding|Riddell|Schutt|Easton|Louisville Slugger|Franklin Sports|Bauer|CCM|Warrior|STX|Under Armour|Reebok|Puma|NBA|NFL|MLB|NHL|MLS|NCAA|WNBA|UFC|WWE|NASCAR|Yankees|Mets|Knicks|Nets|Giants|Jets|Rangers|Islanders|Devils|Red Bulls|Liberty|Lakers|Celtics|Bulls|Cowboys|Patriots|Manchester United|Real Madrid|Barcelona|Inter Miami',
    products: 'NBA jersey|NFL jersey|MLB jersey|NHL jersey|soccer jersey|lacrosse jersey|game-worn jersey|autographed ball|signed bat|signed helmet|championship ring|vintage ticket stub|game program|bobblehead|pennant|authenticated collectible|throwback jersey',
  },
  furniture: {
    brands: 'IKEA|Herman Miller|Steelcase|Knoll|Eames|Vitra|West Elm|Pottery Barn|Crate & Barrel|CB2|Restoration Hardware|RH|Article|Wayfair|Ashley Furniture|La-Z-Boy|Ethan Allen|Room & Board|Design Within Reach|Ligne Roset|Poliform|B&B Italia|Roche Bobois|Cassina|Fritz Hansen|Hay|Muuto|Burrow|Joybird|Lovesac|Floyd|Maiden Home|Havertys|Bassett|Thomasville|Drexel|Henredon|Baker|Stickley|Hooker|Kincaid|Sauder|Bush Furniture|Flexsteel|Ekornes Stressless|Serta|Tempur-Pedic|Sealy|Casper|Purple|Nectar|Saatva|Zinus|Secretlab|Humanscale|Flexispot|Fully|Bernhardt|Williams-Sonoma Home|Anthropologie Home|Target Threshold|World Market|HomeGoods|Kartell|Blu Dot|Gus Modern|Thuma|Parachute Home',
    products: 'sofa|sectional|armchair|accent chair|dining table|dining chairs|bar stools|coffee table|end table|console table|bookshelf|dresser|nightstand|bed frame|desk|office chair|ottoman|TV stand|credenza|wardrobe|bench|futon|rug|mirror',
  },
  lighting: {
    brands: 'IKEA|Philips Hue|Lutron|Nanoleaf|Govee|Tom Dixon|Flos|Artemide|Louis Poulsen|Anglepoise|Tizio|Luceplan|Foscarini|Vibia|Menu|HAY|Muuto|Pottery Barn|West Elm|CB2|Restoration Hardware|Visual Comfort|Hubbardton Forge|Hinkley|Kichler|Progress Lighting|Sonneman|Seed Design|Serge Mouille|PH5|Noguchi Akari|Stiffel|Frederick Cooper|Currey & Company|Capital Lighting|Feit Electric|GE|Cree|Sylvania|Ledvance|Ring|Eve|Wiz|TP-Link Kasa|Anker|Black+Decker|Streamlight|Maglite|Fenix',
    products: 'table lamp|floor lamp|desk lamp|pendant light|chandelier|wall sconce|string lights|LED strip|smart bulb|lantern|night light|ceiling fixture|lampshade|neon sign|flashlight',
  },
  art: {
    brands: 'Banksy|KAWS|Takashi Murakami|Andy Warhol|Basquiat|Keith Haring|Yayoi Kusama|Shepard Fairey|Mr. Brainwash|Invader|Futura|Daniel Arsham|Society6|Saatchi Art|Artsy|Etsy|Minted|Framebridge|Frameology|Winsor & Newton|Golden|Liquitex|Sennelier|Arches|Strathmore|Canson|Prismacolor|Copic|Wacom|Procreate|Mondo|Heritage Auctions|Sotheby\'s|Christie\'s',
    products: 'oil painting|acrylic painting|watercolor|framed print|canvas|lithograph|screenprint|poster|custom portrait|pet portrait|sculpture|statue|ceramic piece|drawing|mixed media|wall art|signed limited edition|street art print',
  },
  'bags-luggage': {
    brands: 'Louis Vuitton|Gucci|Prada|Dior|Chanel|Hermès|Balenciaga|Saint Laurent|Bottega Veneta|Burberry|Fendi|Celine|Loewe|Goyard|Givenchy|Valentino|Versace|Coach|Kate Spade|Michael Kors|Tory Burch|Marc Jacobs|Longchamp|Furla|MCM|Mulberry|Chloé|Miu Miu|Telfar|Fjällräven|Herschel|JanSport|The North Face|Patagonia|Osprey|Eastpak|Dakine|Nike|Adidas|Rimowa|Tumi|Away|Samsonite|Briggs & Riley|Travelpro|Delsey|Monos|Calpak|July|Arlo Skye|Tom Bihn|Peak Design|Bellroy|Ridge|Dagne Dover|Baggu|Stoney Clover Lane|Vera Bradley|Dooney & Bourke|Fossil|Samsara|Timbuk2|Filson|Cuyana|Lululemon|Aer|Thule|Pelican|Yeti|Everlane|Rebecca Minkoff|Hermes Birkin|Longines',
    products: 'handbag|tote|crossbody bag|clutch|wallet|backpack|duffel|carry-on suitcase|checked luggage|garment bag|briefcase|messenger bag|fanny pack|belt bag|travel organizer|passport holder|laptop bag|rolling suitcase|weekender|card holder',
  },
  footwear: {
    brands: 'Nike|Jordan|Adidas|Yeezy|New Balance|UGG|Timberland|Dr. Martens|Converse|Vans|Birkenstock|Crocs|ASICS|Salomon|Hoka|On Running|Brooks|Saucony|Mizuno|Puma|Reebok|Fila|Under Armour|Skechers|Merrell|Keen|Teva|Chaco|Sorel|Clarks|Red Wing|Blundstone|Wolverine|Danner|Allen Edmonds|Cole Haan|Florsheim|Johnston & Murphy|Church\'s|Santoni|Berluti|John Lobb|Alden|Common Projects|Golden Goose|Veja|Allbirds|Rothy\'s|Sperry|Tony Lama|Ariat|Lucchese|Frye|Steve Madden|Aldo|Nine West|Sam Edelman|Vince Camuto|Stuart Weitzman|Christian Louboutin|Jimmy Choo|Manolo Blahnik|Gucci|Prada|Balenciaga|Dior|Chanel|Saint Laurent|Valentino|Versace|Fendi|Alexander McQueen|Bottega Veneta|Off-White|Amiri|Rick Owens|Maison Margiela|Visvim|Bape|Supreme|Travis Scott|Fear of God|Salehe Bembury|Aimé Leon Dore|Kith|Hunter|Bearpaw|Koolaburra|Emu Australia|Minnetonka|Hey Dude|Toms|Havaianas|Ecco|Geox|Naot|Dansko|Vionic|Hush Puppies|Rockport|Dockers|Lacoste|Diadora|Karhu|Kangaroos|Onitsuka Tiger|Altra|Topo Athletic|Scarpa|La Sportiva|Five Ten|Bauer|CCM|Riedell|Mizuno Cleats|Under Armour Cleats|Rawlings Cleats',
    products: 'sneakers|running shoes|basketball shoes|boots|work boots|Chelsea boots|combat boots|snow boots|UGG boots|Timberland boots|loafers|dress shoes|oxfords|heels|pumps|flats|sandals|slides|slippers|clogs|cleats|hiking boots|rain boots|cowboy boots|platforms|wedges|skate shoes|ice skates|kids shoes',
  },
  holiday: {
    brands: 'Hallmark|Department 56|Pottery Barn|Balsam Hill|National Tree Company|Christopher Radko|Kurt Adler|Lenox|Waterford|Martha Stewart|Target Hyde & EEK|Party City|Oriental Trading|Amscan|Meri Meri|Talking Tables|Ginger Ray|Sugar & Cloth|Paper Source|Shutterfly|Zazzle|Vistaprint|David Tutera|Michaels|Hobby Lobby|HomeGoods|Frontgate|Grandin Road|Brite Star|GE Holiday|Twinkly|Lights4fun|Gemmy|Home Accents Holiday|Holiday Time|Rae Dunn|Yankee Candle|Illume|Baublebar|Chinet|Sparkler|Pacific Crest|Wedding Wire|Zola|The Knot',
    products: 'Christmas tree|ornaments|string lights|wreath|garland|Halloween decor|Hanukkah menorah|centerpiece|wedding arch|party banner|balloons|table runner|tableware|stockings|inflatable|candles|photo backdrop|favor boxes|seasonal decor',
  },
  clothing: {
    brands: 'Louis Vuitton|Gucci|Prada|Dior|Chanel|Hermès|Balenciaga|Saint Laurent|Bottega Veneta|Burberry|Fendi|Celine|Versace|Moncler|Canada Goose|The North Face|Patagonia|Arc\'teryx|Carhartt|Ralph Lauren|Polo Ralph Lauren|Tommy Hilfiger|Calvin Klein|Nike|Adidas|Lululemon|Alo|Vuori|Gymshark|Under Armour|Champion|Levi\'s|Wrangler|Lee|Diesel|True Religion|Supreme|Stüssy|Off-White|Palace|BAPE|Kith|Chrome Hearts|Stone Island|CP Company|Fear of God|Essentials|Aimé Leon Dore|Rhude|Amiri|Represent|Gallery Dept|Zara|H&M|Uniqlo|Gap|Old Navy|J.Crew|Banana Republic|Madewell|Anthropologie|Free People|Urban Outfitters|Abercrombie & Fitch|American Eagle|Hollister|Aritzia|Reformation|Everlane|Brooks Brothers|Barbour|Woolrich|Pendleton|L.L.Bean|Eddie Bauer|Columbia|Marmot|Mountain Hardwear|Helly Hansen|Mackage|Kenzo|Maison Kitsuné|A.P.C.|Acne Studios|Comme des Garçons|Issey Miyake|Yohji Yamamoto|Y-3|Dolce & Gabbana|Armani|Hugo Boss|Theory|Vince|Equipment|Alexander Wang|Marc Jacobs|Michael Kors|Kate Spade|Tory Burch|Diane von Furstenberg|Lilly Pulitzer|Vineyard Vines|Faherty|Todd Snyder|Vans|Dickies|Obey|Hurley|Quiksilver|Billabong|Spanx|Skims|Savage x Fenty|Victoria\'s Secret|Hanes|Fruit of the Loom|Cuddl Duds|Bonobos|Ted Baker|Reiss|AllSaints|Mango|COS|Arket|& Other Stories|Shein|Fashion Nova|Pretty Little Thing|Boohoo|ASOS|Adidas Originals|Jordan|Yeezy Gap',
    products: 'jacket|puffer coat|parka|peacoat|trench coat|leather jacket|hoodie|sweatshirt|t-shirt|button-down|sweater|jeans|chinos|sweatpants|leggings|dress|skirt|blazer|suit|tuxedo|gown|swimwear|activewear|lingerie|socks|hat|cap|beanie|vintage tee|denim jacket|graphic tee|uniform',
  },
  'gloves-winter': {
    brands: 'UGG|Isotoner|Hestra|Dents|Fownes|Nike|Adidas|The North Face|Patagonia|Arc\'teryx|Outdoor Research|Black Diamond|Carhartt|Under Armour|Burton|Dakine|Smartwool|Canada Goose|Moncler|Gucci|Louis Vuitton|Burberry|Barbour|Johnstons of Elgin|Acne Studios|Hermès|Prada|Coach|Michael Kors|Ralph Lauren|Kate Spade|Echo|Aris|Thinsulate|Gore-Tex|Heat Holders|Columbia|L.L.Bean|Eddie Bauer|Sorel|Vans|Fjällräven|Bula|Turtle Fur|Seirus|Rab|Mountain Hardwear|Reusch|Seirus Innovation|Mechanix Wear|Wells Lamont|Kinco|Ironclad',
    products: 'men\'s gloves|women\'s gloves|leather gloves|winter gloves|ski gloves|mittens|touchscreen gloves|work gloves|batting gloves|golf gloves|scarf|beanie|ear warmers|neck gaiter|thermal socks|hand warmers|knit hat|balaclava|earmuffs',
  },
  electronics: {
    brands: 'Apple|Samsung|Google|Sony|Microsoft|Nintendo|Valve|Lenovo|Dell|HP|Asus|Acer|MSI|Razer|Alienware|LG|Bose|Sonos|Beats|Sennheiser|JBL|Harman Kardon|Bang & Olufsen|Marshall|Ultimate Ears|Skullcandy|Jabra|Anker|Dyson|Garmin|Fitbit|Whoop|Oura|Meta|Oculus|DJI|GoPro|Insta360|Amazon|Kindle|Echo|Ring|Nest|Eero|Netgear|TP-Link|Ubiquiti|Roku|Chromecast|Nvidia|AMD|Intel|Logitech|Corsair|SteelSeries|HyperX|Keychron|Anker|Belkin|OnePlus|Motorola|Nothing|Xiaomi|Huawei|Fairphone|Panasonic|Philips|TCL|Hisense|Vizio|Insignia|Sharp|Toshiba|Vizio|Epson|BenQ|Samsung Galaxy|iPhone|iPad|MacBook|AirPods|Apple Watch|Pixel|PlayStation|Xbox|Switch|ThinkPad|XPS|Surface|Chromebook|Kodak|Western Digital|SanDisk|Seagate|Crucial|Samsung SSD|Raspberry Pi|Arduino|Elgato|Blue Yeti|Rode|Wacom|Huion|Texas Instruments|Casio|Bowers & Wilkins|KEF|Klipsch|Polk|Denon|Marantz|Yamaha|Onkyo|Pioneer|Cambridge Audio|Audioengine|Fluance|Edifier|Schiit|FiiO|Astell&Kern|Shure|Audio-Technica|Beyerdynamic|Focal|Hifiman|Campfire Audio',
    products: 'smartphone|tablet|laptop|desktop PC|monitor|TV|soundbar|headphones|earbuds|Bluetooth speaker|smartwatch|fitness tracker|e-reader|drone|action camera|router|smart speaker|streaming stick|keyboard|mouse|webcam|microphone|external hard drive|SSD|power bank|charger|projector|VR headset|turntable|receiver|amplifier|calculator',
  },
  kitchen: {
    brands: 'KitchenAid|Le Creuset|Vitamix|Breville|Ninja|Dyson|Cuisinart|Lodge|All-Clad|Staub|Calphalon|Hestan|Made In|Our Place|Caraway|GreenPan|T-fal|OXO|Instant Pot|Crock-Pot|Hamilton Beach|Black+Decker|Oster|Nespresso|Keurig|Mr. Coffee|De\'Longhi|Philips|Smeg|Miele|Bosch|Wolf|Sub-Zero|Viking|Thermador|GE Appliances|Whirlpool|Samsung|LG|Frigidaire|Maytag|KitchenAid Stand Mixer|Zojirushi|Cosori|Philips Airfryer|Anova|Joule|Traeger|Weber|Blackstone|Ooni|Solo Stove|Yeti|Stanley|Hydro Flask|Zwilling|Wüsthof|Shun|Global|Victorinox|Miyabi|Henckels|Misen|Material Kitchen|Pyrex|Corelle|Fiesta|Anchor Hocking|Libbey|Riedel|Waterford|Lenox|Mikasa|Noritake|Wedgwood|Spode|Royal Doulton|Villeroy & Boch|Fiestaware|Rachael Ray|Pioneer Woman|Martha Stewart|Food Network|Rae Dunn|Tupperware|Rubbermaid|Joseph Joseph|Cuisinart Food Processor|Baratza|Fellow|Hario|Chemex|Moka Pot Bialetti|Rancilio|La Marzocco|Gaggia|Rocket Espresso|Profitec|Technivorm|Ember|Brita|SodaStream|Nutribullet|Magic Bullet|Waring|Bella|Chefman|Dash|Emeril|Lagostina|Mauviel|Demeyere|Scanpan|Swiss Diamond|Zwilling Staub',
    products: 'stand mixer|blender|air fryer|espresso machine|coffee maker|toaster oven|slow cooker|pressure cooker|Dutch oven|cast iron skillet|nonstick pan|knife set|chef\'s knife|cookware set|bakeware|dinnerware set|glassware|wine glasses|flatware|cutting board|food processor|rice cooker|kettle|waffle maker|refrigerator|dishwasher|microwave|grill|cookbook stand',
  },
  office: {
    brands: 'Steelcase|Herman Miller|Haworth|Knoll|HON|Humanscale|Secretlab|Autonomous|Uplift|Flexispot|Fully|Moleskine|Leuchtturm1917|Field Notes|Rhodia|Midori|Hobonichi|Montblanc|Parker|Pelikan|Lamy|Waterman|Cross|Sheaffer|Pilot|Uni-ball|Zebra|Sharpie|Paper Mate|BIC|Pentel|Staedtler|Faber-Castell|Caran d\'Ache|TWSBI|Kaweco|Fisher Space Pen|Rotring|Muji|Poppin|Staples|Avery|Post-it|3M|Scotch|Swingline|Fellowes|Brother|Dymo|Rocketbook|reMarkable|Samsung|Logitech|Anker|HP|Canon|Epson|Texas Instruments|Casio|Sharp|Cricut|Mead|Five Star|Trapper Keeper|Crayola|Prismacolor|Ticonderoga|Dixon|Jansport|Eastpak|Lakeshore|Scholastic|Expo|Quartet|Ghent|Smead|Pendaflex|Bankers Box|Neat|Fujitsu ScanSnap|Pentel EnerGel|Lamy Safari|Kuretake|Tombow|Platinum|Sailor|Nakaya|Visconti|Delta|Aurora|Conklin',
    products: 'office chair|standing desk|desk organizer|notebook|planner|fountain pen|pen set|pencil case|stapler|label maker|whiteboard|filing cabinet|shredder|laminator|backpack|calculator|binder|desk lamp|monitor arm|textbooks|school supplies|art supplies|stationery set|letter tray|paper|folders',
  },
  'restaurant-bar': {
    brands: 'Vollrath|Cambro|Winco|Libbey|Anchor Hocking|Oneida|Walco|Browne|Hobart|Vulcan|True Manufacturing|Traulsen|Beverage-Air|Turbo Air|Hoshizaki|Scotsman|Manitowoc|Ice-O-Matic|Rational|Alto-Shaam|Garland|Lincoln|Taylor|Waring Commercial|Robot Coupe|Vitamix Commercial|Bunn|Fetco|Curtis|La Marzocco|Nuova Simonelli|Rancilio|Mazzer|Eureka|Toast|Square|Clover|Epson TM|Star Micronics|Cocktail Kingdom|Barfly|Koriko|Riedel|Schott Zwiesel|Spiegelau|Zalto|Stolzle|Bormioli Rocco|Steelite|Fiesta|Villeroy & Boch|Tuxton|Cambro Camtainer|Rubbermaid Commercial|Carlisle|Tablecraft|American Metalcraft|Update International|Thunder Group|Edlund|Hamilton Beach Commercial|Hatco|Prince Castle|Server Products|Globe|Berkel|Hobart Slicer|Chefs Choice|Perlick|Micro Matic|Kegco|Stella Artois|Guinness|Budweiser|Heineken|Corona|Jack Daniel\'s|Jameson|Tito\'s|Grey Goose|Hennessy|Patrón|Don Julio|Jim Beam|Maker\'s Mark',
    products: 'bar stools|booths|barware|cocktail shaker set|bar mats|glassware rack|espresso machine|commercial blender|ice machine|draft tower|keg|prep table|display case|menu board|neon sign|POS terminal|chafing dish|serving trays|tableware|tap handles|bar mirror|signage',
  },
  hotel: {
    brands: 'Marriott|Hilton|Hyatt|IHG|Four Seasons|Ritz-Carlton|Waldorf Astoria|Sheraton|Westin|W Hotels|Ace Hotel|The Standard|citizenM|Moxy|Hampton|Holiday Inn|Best Western|Wyndham|Radisson|Kimpton|Loews|Omni|Fairmont|Peninsula|Mandarin Oriental|Aman|Soho House|Frette|Matouk|Sferra|Pratesi|Brooklinen|Parachute|Boll & Branch|Riley|Coyuchi|Standard Textile|1888 Mills|Mohawk|Shaw|Springs Window|Hunter Douglas|Honeywell|Kohler|Moen|Delta|Grohe|Toto|American Standard|Panasonic|Bose|Tripp Lite|Sleep Number|Simmons|Bath & Body Works|Molton Brown|Le Labo|Aesop|Rituals|Pacifica',
    products: 'hotel bedding|robes|towels|luggage cart|lobby furniture|headboard|nightstand|minibar|ice bucket|iron & board|room safe|artwork|lamp|TV|bath amenities|housekeeping cart|coffee station|drapes|decor|signage|concierge desk',
  },
  movies: {
    brands: 'Criterion Collection|Warner Bros.|Disney|Pixar|Universal|Paramount|20th Century Fox|Sony Pictures|Lionsgate|A24|Shout! Factory|Arrow Video|Kino Lorber|Scream Factory|Blue Note|Atlantic|Columbia Records|Capitol|Motown|Sub Pop|Def Jam|Island|Interscope|Warner Records|Sony Music|Universal Music|Vinyl Me, Please|Mobile Fidelity|Analogue Productions|Music On Vinyl|Third Man Records|Mondo|Waxwork|Death Waltz|Newbury Comics|Blockbuster|Hollywood Video|Netflix|HBO|BBC|Studio Ghibli|Lord of the Rings|Harry Potter|Beatles|Rolling Stones|Pink Floyd|Led Zeppelin|Fleetwood Mac|Taylor Swift|Kanye West|Kendrick Lamar|Drake|Jay-Z|Nas|Tupac|Notorious B.I.G.|Wu-Tang Clan|Bob Dylan|David Bowie|Prince|Michael Jackson|Miles Davis|John Coltrane|Radiohead|Nirvana|Metallica|Queen|Pearl Jam|Daft Punk|Technics|Audio-Technica|Pro-Ject|Rega|Crosley|Victrola|Sony Walkman|Discman|VHS Tape|Betamax|LaserDisc',
    products: 'vinyl record|LP|45 rpm single|CD|cassette|DVD|Blu-ray|4K UHD|VHS tape|LaserDisc|box set|first pressing|sealed record|record collection|turntable|CD player|record crate|movie poster|soundtrack|promo copy|limited edition pressing',
  },
  media: {
    brands: 'Penguin Random House|HarperCollins|Simon & Schuster|Macmillan|Hachette|Scholastic|Marvel Comics|DC Comics|Image Comics|Dark Horse|IDW|BOOM! Studios|Viz Media|Kodansha|Yen Press|Fantagraphics|Drawn & Quarterly|Archie Comics|Valiant|Oni Press|Vertigo|Detective Comics|Action Comics|CGC|CBCS|Moleskine|Leuchtturm1917|Field Notes|Rhodia|Paperblanks|Penguin Classics|Folio Society|Library of America|Taschen|Phaidon|Rizzoli|Assouline|Abrams|DK|Lonely Planet|National Geographic|The New Yorker|Vogue|Time|Life Magazine|Playboy|Rolling Stone|Vanity Fair|Sports Illustrated|Mad Magazine|Bible|Dr. Seuss|J.K. Rowling|Stephen King|Brandon Sanderson|George R.R. Martin|Tolkien|Kindle|Kobo|Barnes & Noble|Powell\'s|Strand Bookstore|Half Price Books|Textbook|Pearson|McGraw Hill|Cengage|Wiley|Oxford University Press|Cambridge University Press|Chronicle Books|Klutz|Usborne|Eric Carle|Golden Books|Little Golden Books|Disney Books|One Piece|Naruto|Dragon Ball|Attack on Titan|My Hero Academia|Berserk',
    products: 'hardcover book|paperback|first edition|signed copy|comic book|graphic novel|manga set|magazine|textbook|children\'s book|coffee table book|cookbook|art book|vintage magazine|bible|encyclopedia|notebook|journal|planner|sketchbook|book lot|graded comic|stationery',
  },
  'video-games': {
    brands: 'Nintendo|Sony PlayStation|Microsoft Xbox|Sega|Atari|Valve|Steam Deck|Capcom|Konami|Square Enix|Namco|Bandai Namco|Nintendo Switch|Nintendo 64|Super Nintendo|NES|Game Boy|GameCube|Wii|Wii U|3DS|DS|PlayStation 5|PlayStation 4|PS2|PS1|PSP|Vita|Xbox Series X|Xbox 360|Xbox One|Dreamcast|Genesis|Saturn|Neo Geo|TurboGrafx|Commodore|Atari 2600|Intellivision|ColecoVision|Retro-Bit|8BitDo|Analogue|Anbernic|Retroid|Powkiddy|ROG Ally|Lenovo Legion Go|Logitech|Razer|SteelSeries|Turtle Beach|HyperX|Astro|Elgato|Scuf|Nacon|PowerA|PDP|Hori|Mad Catz|Gamecube Controller|Joy-Con|DualSense|Pro Controller|Meta Quest|PSVR|Valve Index|Pimax|Electronic Arts|Ubisoft|Activision|Blizzard|Rockstar|Bethesda|Naughty Dog|FromSoftware|Nintendo Amiibo|Skylanders|Disney Infinity|Lego Dimensions|Zelda|Mario|Metroid|Final Fantasy|Resident Evil|Street Fighter|Mega Man',
    products: 'game console|handheld console|game cartridge|game disc|retro game|sealed game|controller|gaming headset|gaming mouse|gaming keyboard|arcade stick|memory card|VR headset|amiibo|capture card|gaming chair|console bundle|strategy guide|collector\'s edition|graded game',
  },
  'hair-beauty': {
    brands: 'Dyson|Olaplex|Sephora|Ulta|La Mer|Chanel|Dior|Estée Lauder|Lancôme|Clinique|Shiseido|SK-II|Tatcha|Drunk Elephant|Sunday Riley|Tracee Ellis Ross Pattern|Fenty Beauty|Rare Beauty|Charlotte Tilbury|MAC|NARS|Urban Decay|Too Faced|Benefit|Anastasia Beverly Hills|Huda Beauty|Kylie Cosmetics|Tarte|Glossier|Milk Makeup|Hourglass|Pat McGrath|Tom Ford Beauty|YSL Beauty|Armani Beauty|Giorgio Armani|Rhode|Summer Fridays|Laneige|COSRX|Innisfree|The Ordinary|CeraVe|La Roche-Posay|Neutrogena|Cetaphil|Aveeno|Paula\'s Choice|Kiehl\'s|Origins|Aesop|Le Labo|Byredo|Diptyque|Jo Malone|Maison Margiela Replica|Creed|Xerjoff|Parfums de Marly|Chanel No. 5|Dior Sauvage|Bleu de Chanel|Acqua di Parma|Tom Ford|Hermès Parfums|Versace Fragrances|Bath & Body Works|Victoria\'s Secret|Old Spice|Dove|Nivea|Axe|Gillette|Harry\'s|Schick|Braun|Philips Norelco|Wahl|Andis|Oster|BaBylissPRO|T3|GHD|Revlon|Conair|Shark FlexStyle|Amika|Moroccanoil|Redken|Kérastase|Living Proof|Briogeo|Ouai|Bumble and bumble|Paul Mitchell|Aveda|Davines|Schwarzkopf|L\'Oréal Professionnel|Matrix|Wella|Pureology|Sebastian|Dermalogica|Elemis|Bioderma|Vichy|Avène|Burt\'s Bees|Native|Hims|Quip|Oral-B|Sonicare|Waterpik|Crest|Colgate|Tweezerman|Dr. Jart+|Skinceuticals|Obagi|Differin|Clarisonic|Foreo|NuFace|Therabody',
    products: 'hair dryer|flat iron|curling iron|hair clippers|trimmer|electric razor|makeup palette|lipstick|foundation|mascara|serum|moisturizer|sunscreen|perfume|cologne|shampoo|conditioner|hair tools|brush set|skincare set|nail polish|electric toothbrush|face roller|salon chair|beauty tools',
  },
  'dog-supplies': {
    brands: 'Chewy|Kong|Ruffwear|Kurgo|Petco|PetSmart|Blue Buffalo|Purina|Hill\'s Science Diet|Royal Canin|Orijen|Acana|Wellness|Taste of the Wild|Nulo|Stella & Chewy\'s|Merrick|Iams|Pedigree|Nutro|Fromm|Open Farm|The Honest Kitchen|Farmer\'s Dog|Ollie|Wild One|Away Pet|Fi|Tractive|Halo Collar|Garmin Alpha|Flexi|PetSafe|Gentle Leader|Julius-K9|Mendota|Max & Neo|Lupine|Blueberry Pet|Rogz|Fable|Zee.Dog|Frisco|Outward Hound|Chuckit!|West Paw|Planet Dog|Benebone|Nylabone|Barkbox|Furhaven|Orvis|L.L.Bean Dog|Molly Mutt|Casper Dog|Big Barker|K&H|Kurgo Car Seat|Solvit|PetGear|Gen7Pets|Midwest Homes|Frisco Crate|Impact|Dog Fence|Invisible Fence|Wahl Pet|Andis Pet|Furminator|Hartz|Seresto|Frontline|NexGard|Bravecto|Greenies|Zuke\'s|Milk-Bone|Blue Dog',
    products: 'dog bed|crate|leash|harness|collar|dog coat|dog sweater|dog boots|chew toy|puzzle toy|dog bowl|slow feeder|car seat|ramp|playpen|dog gate|training pads|grooming clippers|dog stroller|carrier|dog backpack|treat pouch|GPS tracker|raincoat',
  },
  'cat-supplies': {
    brands: 'Litter-Robot|Whisker|Petcube|Catit|Frisco|Chewy|Petco|PetSmart|Purina Pro Plan|Fancy Feast|Friskies|Meow Mix|Hill\'s Science Diet|Royal Canin|Blue Buffalo|Wellness|Orijen|Weruva|Tiki Cat|Instinct|Nulo|Open Farm|Smalls|Fussie Cat|Sheba|Churu|Temptations|Greenies|Feliway|Pioneer Pet|Drinkwell|PetSafe ScoopFree|Modkat|Tidy Cats|Fresh Step|Arm & Hammer|Dr. Elsey\'s|World\'s Best|Ever Clean|Sustainably Yours|SmartyKat|KONG Cat|Yeowww!|Petstages|Hepper|Trixie|Tuft + Paw|Mau Lifestyle|Cat Tree Armarkat|Go Pet Club|Frisco Cat Tree|Sturdi Products|Kitty City|Necoichi|Sophresh|Sassy|Petmate|Van Ness|Carlisle Pet|Sherpa|Sleepypod|Kurgo|Cat Dancer|Neko',
    products: 'cat tree|scratching post|scratcher|cat bed|litter box|automatic litter box|cat carrier|cat tower|cat toys|cat fountain|window perch|cat harness|cat bowls|grooming brush|cat tunnel|cat hammock|cat food|pet camera',
  },
  'food-snacks': {
    brands: 'Lay\'s|Doritos|Cheetos|Pringles|Ritz|Oreo|Chips Ahoy|Goldfish|Cheez-It|Kind|Clif|RXBAR|Quest|Larabar|Nature Valley|Skinny Pop|Takis|Hershey\'s|Reese\'s|Snickers|M&M\'s|Kit Kat|Ghirardelli|Lindt|Godiva|Ferrero Rocher|Haribo|Sour Patch Kids|Skittles|Trolli|Jelly Belly|Twizzlers|Pocky|Hi-Chew|Kinder|Lotus Biscoff|Barilla|De Cecco|Rao\'s|Kikkoman|Sriracha Huy Fong|Tabasco|Heinz|Hellmann\'s|Nutella|Skippy|Jif|Smucker\'s|Maple Grove|Kerrygold|Illy|Lavazza|Starbucks|Dunkin\'|Peet\'s|Blue Bottle|Stumptown|Intelligentsia|La Colombe|Nespresso|Tazo|Twinings|Bigelow|Harney & Sons|Teavana|Celestial Seasonings|Coca-Cola|Pepsi|Dr Pepper|Sprite|Red Bull|Monster|Celsius|Prime Hydration|Gatorade|Powerade|Vita Coco|Poppi|Olipop|LaCroix|Perrier|San Pellegrino|Topo Chico|Fiji|Evian|Smartwater|Liquid Death|Snapple|Arizona Iced Tea|Honest Tea|Mountain Dew|Fanta|Welch\'s|Ocean Spray|Tropicana|Simply|Orgain|Ensure|Soylent|Huel|AG1|Bang|Alani Nu|Ghost|Premier Protein|Muscle Milk|Optimum Nutrition|Dymatize',
    products: 'sealed snacks|candy|chocolate|cookies|chips|granola bars|protein bars|bottled water|soda|energy drinks|sparkling water|coffee beans|tea box|hot sauce|pasta|spices|olive oil|honey|protein powder|sealed drinks|snack box|gourmet gift basket',
  },
  'baby-kids': {
    brands: 'UPPAbaby|Bugaboo|Stokke|Graco|Chicco|Nuna|Snoo|Happiest Baby|Maxi-Cosi|Cybex|Britax|Evenflo|Clek|Doona|Joolz|Baby Jogger|BOB|Thule|Peg Perego|Silver Cross|Mockingbird|Colugo|Ergobaby|BabyBjörn|Baby K\'tan|Solly Baby|Boba|Lillebaby|Skip Hop|Fisher-Price|VTech|Melissa & Doug|Hape|Plan Toys|LEGO Duplo|Little Tikes|Step2|Radio Flyer|Strider|Woom|Micro Kickboard|Razor|Pottery Barn Kids|Crate & Kids|Hatch|Owlet|Nanit|Lovevery|Boon|Philips Avent|Dr. Brown\'s|Medela|Spectra|Elvie|Willow|Haakaa|Tommee Tippee|Munchkin|Nuk|Pigeon|Baby Brezza|Bumbo|Boppy|Summer Infant|Safety 1st|4moms|Ingenuity|Delta Children|Babyletto|Oeuf|Kalon|Dadada|Carter\'s|Gerber|Hanna Andersson|Janie and Jack|Gap Kids|Old Navy Kids|OshKosh B\'gosh|Primary|Kyte Baby|Little Sleepies|Burt\'s Bees Baby|Zutano|Pampers|Huggies|Honest Company|Seventh Generation|Aden + Anais|Gathre|Bibado|Lalo|Nike Kids|Jordan Kids|Adidas Kids|Crocs Kids|Stride Rite|See Kai Run|Native Kids|Hunter Kids|Gymboree|Zara Kids',
    products: 'stroller|jogging stroller|infant car seat|convertible car seat|crib|bassinet|high chair|bouncer|baby swing|baby carrier|diaper bag|breast pump|baby monitor|play mat|toddler bike|scooter|kids clothing|baby clothes|toys|walker|pack n play|bottle set|changing table|nursery decor|kids backpack|school uniform|ride-on toy',
  },
  'car-auto': {
    brands: 'Michelin|Goodyear|Bridgestone|Continental|Pirelli|Firestone|Cooper|Yokohama|Toyo|BFGoodrich|Falken|Hankook|Dunlop|Nitto|Mobil 1|Castrol|Valvoline|Pennzoil|Shell Rotella|Royal Purple|Motul|Lucas Oil|STP|Bosch|Denso|NGK|ACDelco|Motorcraft|Mopar|Genuine OEM|Brembo|EBC|Akebono|Wagner|Raybestos|Monroe|KYB|Bilstein|Fox|Eibach|H&R|Borla|Magnaflow|Flowmaster|K&N|Edelbrock|Holley|Hurst|Mishimoto|WeatherTech|Husky Liners|Thule|Yakima|Rhino-Rack|Garmin|Cobra|Uniden|Escort|Viofo|Vantrue|Nextbase|Pioneer|Kenwood|Alpine|Sony|JL Audio|Rockford Fosgate|Kicker|Clarion|Meguiar\'s|Chemical Guys|Turtle Wax|Armor All|Griot\'s Garage|Adam\'s Polishes|Mothers|Rain-X|Optimum|NOCO|Battery Tender|Antigravity|Optima|Interstate|DieHard|Snap-on|Craftsman|Milwaukee|DeWalt|Harbor Freight|Lisle|OTC|Autel|Launch|BlueDriver|Anker Roav|Jackery|Goal Zero|Yeti|Lund|Bushwacker|Smittybilt|ARB|Warn|Rugged Ridge|Go Rhino|Fisher Plows|Covercraft|Lloyd Mats|Racing Seats|Recaro|Sparco|OMP|Bell Helmets|Arai|Shoei|HJC|Alpinestars|Dainese|Fox Racing|Troy Lee|Leatt',
    products: 'tires|wheels|rims|brake pads|rotors|car battery|floor mats|seat covers|roof rack|bike rack|dash cam|car stereo|speakers|amplifier|oil|spark plugs|wiper blades|jack|tool set|jump starter|tow hitch|bumper|exhaust|air filter|headlights|car cover|OEM parts|roof box|car wax|detailing kit|motorcycle helmet|OBD scanner',
  },
  bedding: {
    brands: 'Brooklinen|Parachute|Boll & Branch|Casper|Purple|Tempur-Pedic|Sleep Number|Saatva|Tuft & Needle|Nectar|Helix|Leesa|Avocado|Birch|Layla|Serta|Sealy|Beautyrest|Stearns & Foster|Malouf|Coop Home Goods|Bedgear|Hästens|Frette|Matouk|Sferra|Pratesi|Yves Delorme|Anichini|SDH|Peacock Alley|Ralph Lauren Home|Calvin Klein Home|Tommy Bahama|Pottery Barn|West Elm|Crate & Barrel|Restoration Hardware|RH|Anthropologie|Urban Outfitters|IKEA|Target|Threshold|Hearth & Hand|Cuddledown|Snowe|Riley|Coyuchi|Under the Canopy|Slumber Cloud|Buffy|Bedsure|Utopia|Amazon Basics|Mellanni|Linenspa|Sheridan|Hotel Collection|Charter Club|Nautica|Martha Stewart Collection|Lands\' End|L.L.Bean|Eddie Bauer|Cozy Earth|Bearaby|Gravity|Yankee Candle|Serena & Lily|Pendleton|Faribault|Hudson\'s Bay|Barefoot Dreams|Kashwere|Brahms Mount|Utopia Towels|Turkish Cotton|Frontgate|Matteo|Lulu & Georgia',
    products: 'sheet set|duvet cover|comforter|quilt|mattress|mattress topper|pillow|pillowcases|weighted blanket|throw blanket|bath towels|bath mat|shower curtain|robe|bed skirt|duvet insert|memory foam pillow|bed canopy|body pillow|mattress pad|towel set|bath linens|blanket|bed in a bag',
  },
  jewelry: {
    brands: 'Patek Philippe|Rolex|Audemars Piguet|Cartier|TAG Heuer|Omega|Breitling|Tudor|IWC|Hublot|Panerai|Vacheron Constantin|Jaeger-LeCoultre|Richard Mille|A. Lange & Söhne|Grand Seiko|Seiko|Citizen|Tissot|Casio|G-Shock|Timex|Hamilton|Longines|Zenith|Bell & Ross|Oris|Nomos|Sinn|Junghans|Rado|Movado|Fossil|Garmin|Swatch|MVMT|Daniel Wellington|Shinola|Bulova|Invicta|Tiffany & Co.|Van Cleef & Arpels|Bulgari|David Yurman|Chopard|Harry Winston|Mikimoto|Mejuri|Pandora|Swarovski|Kay Jewelers|Zales|Blue Nile|Brilliant Earth|James Allen|Catbird|Missoma|Monica Vinader|Kendra Scott|Alex and Ani|Chrome Hearts|Vivienne Westwood|Bvlgari|Boucheron|Piaget|Graff|Buccellati|Pomellato|Roberto Coin|John Hardy|Tacori|Verragio|Gucci|Louis Vuitton|Dior|Chanel|Hermès|Prada|Celine|Saint Laurent|Balenciaga|Burberry|Versace|Marc Jacobs|Kate Spade|Tory Burch|Coach|Michael Kors|Alexis Bittar|Ippolita|Lagos|Judith Ripka|Effy|Stuller',
    products: 'luxury watch|dive watch|chronograph|automatic watch|smartwatch|engagement ring|diamond ring|wedding band|necklace|pendant|bracelet|tennis bracelet|earrings|studs|brooch|cufflinks|charm|chain|gold chain|pearls|gemstone|class ring|anklet|watch strap|jewelry box|tie clip',
  },
  eyewear: {
    brands: 'Ray-Ban|Oakley|Tom Ford|Cartier|Gucci|Prada|Dior|Chanel|Celine|Versace|Saint Laurent|Persol|Oliver Peoples|Gentle Monster|Maui Jim|Warby Parker|Moscot|Burberry|Dolce & Gabbana|Fendi|Givenchy|Balenciaga|Bottega Veneta|Loewe|Miu Miu|Ralph Lauren|Polo|Coach|Michael Kors|Kate Spade|Tory Burch|Marc Jacobs|Armani|Emporio Armani|Hugo Boss|Carrera|Costa Del Mar|Smith Optics|Spy|Electric|Bolle|Julbo|Randolph Engineering|American Optical|Garrett Leight|Mykita|Lindberg|Barton Perreira|Linda Farrow|Jacques Marie Mage|Thierry Lasry|Kuboraum|Anne et Valentin|Lafont|Silhouette|Ic! Berlin|Eyebobs|Felix Gray|Zenni|EyeBuyDirect|Lenscrafters|Costco Optical|Ray-Ban Meta|Snap Spectacles|Bose Frames|Under Armour Eyewear|Adidas Eyewear|Fossil|Vogue Eyewear|Chrome Hearts|Garrett Leight|Zeal|Revo|Serengeti|Tifosi|Native Eyewear|Knockaround|Sunski|Goodr|Quay|Le Specs|Diff|Raen|Shwood|Krewe|Pit Viper',
    products: 'men\'s sunglasses|women\'s sunglasses|men\'s glasses|women\'s glasses|aviators|wayfarers|round frames|cat-eye|prescription frames|blue-light glasses|reading glasses|ski goggles|swim goggles|sport sunglasses|polarized|clip-ons|eyeglass case|designer frames|smart glasses|shield sunglasses|oversized|vintage frames',
  },
  medical: {
    brands: '3M Littmann|Omron|Welch Allyn|Medline|Cardinal Health|McKesson|Drive Medical|Invacare|Graham-Field|Sunrise Medical|Pride Mobility|Hoveround|ReSound|Phonak|Oticon|Signia|Starkey|Philips Respironics|ResMed|Fisher & Paykel|Inogen|Philips SimplyGo|Masimo|Nonin|iHealth|Withings|Dexcom|Freestyle Libre|Abbott|Accu-Chek|OneTouch|Contour|Medtronic|Stryker|Hill-Rom|Arjo|Carex|Vive Health|Nova|Compass Health|Theragun|Hyperice|Therabody|Bauerfeind|Ace Bandage|Futuro|BSN Medical|Braun Thermoscan|Exergen|BD Becton Dickinson|Covidien|Cardinal|Owens & Minor|Ansell|Kimberly-Clark|Halyard|Dräger|ZOLL|Physio-Control|Laerdal|Dentsply|Philips Sonicare|Waterpik|Align|Zimmer|Smith & Nephew|DJO|Ossur|Breg|Thuasne|Mueller|McDavid|Medi',
    products: 'wheelchair|rollator|walker|cane|crutches|blood pressure monitor|pulse oximeter|CPAP machine|nebulizer|thermometer|hearing aid|TENS unit|hospital bed|shower chair|commode|knee brace|compression socks|first aid kit|sealed medical supplies|exam gloves|face masks|glucose monitor|stethoscope|mobility scooter|oxygen concentrator|lift chair',
  },
  sports: {
    brands: 'Nike|Adidas|Under Armour|Puma|Reebok|Lululemon|Peloton|Rogue|Bowflex|NordicTrack|Concept2|Hydrow|Tonal|Theragun|TRX|Rep Fitness|Titan Fitness|CAP Barbell|Eleiko|Life Fitness|Precor|Technogym|Schwinn|Echelon|Trek|Specialized|Cannondale|Giant|Canyon|Santa Cruz|Yeti Cycles|Brompton|Cervélo|Pinarello|BMC|Scott|Bianchi|Salomon|Atomic|Burton|K2|Rossignol|Volkl|Head|Fischer|Lib Tech|Ride|Roxy|Yeti|Coleman|REI|Patagonia|The North Face|Arc\'teryx|Osprey|Gregory|Deuter|MSR|Jetboil|Black Diamond|Petzl|Big Agnes|Nemo|Sea to Summit|Therm-a-Rest|Hydro Flask|Nalgene|Titleist|TaylorMade|Callaway|Ping|Cobra|Mizuno|Srixon|Cleveland|Scotty Cameron|Odyssey|Bridgestone Golf|FootJoy|Shimano|Daiwa|Penn|Abu Garcia|Okuma|St. Croix|G. Loomis|Shakespeare|Zebco|Rapala|Berkley|Costa|Simms|Orvis|Sage|Fenwick|Wilson|Spalding|Rawlings|Easton|Louisville Slugger|Franklin|Bauer|CCM|Warrior|STX|Brine|Gait|Riddell|Schutt|Xenith|Head Tennis|Babolat|Yonex|Prince|Dunlop|Gamma|Selkirk|Onix|Paddletek|JOOLA|Franklin Pickleball|Everlast|Title Boxing|Venum|Hayabusa|Fairtex|Cleto Reyes|Ringside|Gracie|Manto|Garmin|Wahoo|Polar|Suunto|Coros|Whoop|Fitbit|Kelty|Marmot|Mountain Hardwear|Columbia|Sierra Designs|Kayak Perception|Old Town|Intex|Bestway|Hobie|Wavestorm|Rip Curl|Quiksilver|O\'Neill|Billabong|Hurley|Dakine|Oakley|Smith Optics|POC|Giro|Bell|MIPS|Fox Racing|Troy Lee|Leatt|Thule|Yakima|Kuat',
    products: 'bicycle|e-bike|road bike|mountain bike|treadmill|exercise bike|dumbbells|barbell|squat rack|kettlebell|yoga mat|golf clubs|driver|putter|golf bag|fishing rod|fishing reel|tackle box|tent|sleeping bag|backpack|hiking boots|skis|snowboard|helmet|skateboard|baseball glove|bat|basketball|football|soccer ball|hockey stick|tennis racquet|pickleball paddle|boxing gloves|kayak|paddleboard|climbing gear|surfboard|camping stove|cooler|treadmill desk',
  },
  music: {
    brands: 'Fender|Gibson|Martin|Taylor|Yamaha|Roland|Korg|Moog|Pioneer DJ|Technics|Shure|Audio-Technica|Epiphone|Gretsch|PRS|Ibanez|ESP|Jackson|Schecter|Squier|Rickenbacker|Danelectro|Guild|Takamine|Seagull|Washburn|Ovation|Taylor Guitars|Martin Guitars|Les Paul|Stratocaster|Telecaster|Marshall|Vox|Orange|Mesa/Boogie|Peavey|Ampeg|Hartke|Line 6|Boss|Strymon|Electro-Harmonix|MXR|TC Electronic|Walrus Audio|JHS|Neural DSP|Kemper|Fractal|Pearl|Ludwig|DW|Tama|Mapex|Zildjian|Sabian|Paiste|Meinl|Vic Firth|Remo|Evans|Alesis|Akai|Native Instruments|Ableton|Novation|Arturia|Behringer|Elektron|Teenage Engineering|Sequential|Dave Smith|Nord|Casio|Kawai|Steinway & Sons|Steinway|Baldwin|Bösendorfer|Selmer|Buffet Crampon|Conn|Bach|King|Getzen|Jupiter|Eastman|Stentor|Cremona|Alto|Kala|Lanikai|Gold Tone|Deering|Mackie|PreSonus|Focusrite|Universal Audio|Apogee|RME|MOTU|Neumann|AKG|Sennheiser|Rode|Blue|Aston|Genelec|KRK|Adam Audio|Yamaha HS|JBL|Mackie|QSC|Electro-Voice|Allen & Heath|Soundcraft|Denon DJ|Numark|Rane|Serato|Reloop|Hercules|Stanton|Technics SL-1200|AlphaTheta|Sonos|Bose',
    products: 'electric guitar|acoustic guitar|bass guitar|ukulele|violin|cello|drum kit|cymbals|keyboard|synthesizer|digital piano|upright piano|saxophone|trumpet|flute|clarinet|guitar amp|effects pedal|DJ controller|turntable|mixer|microphone|audio interface|studio monitors|MIDI controller|harmonica|banjo|mandolin|drum machine|PA speaker|in-ear monitors|guitar case|sheet music',
  },
  'home-improvement': {
    brands: 'DeWalt|Milwaukee|Makita|Bosch|Ryobi|Craftsman|Snap-on|Klein Tools|Stanley|Hilti|Festool|Stihl|Husqvarna|Honda|Black+Decker|Porter-Cable|Skil|Ridgid|Kobalt|Husky|Irwin|Channellock|Knipex|Wera|Wiha|Estwing|Vaughan|Lenox|Diablo|Freud|Dremel|Fein|Metabo|Hitachi|HiKOKI|Ingersoll Rand|Gearwrench|Tekton|Crescent|Leatherman|Gerber|Benchmade|SOG|Victorinox|Kreg|Rockler|Bessey|Jorgensen|Irwin Quick-Grip|Rust-Oleum|Behr|Benjamin Moore|Sherwin-Williams|Valspar|Glidden|PPG|Kilz|Zinsser|3M|Gorilla|Loctite|DAP|Liquid Nails|Kohler|Moen|Delta|Grohe|American Standard|Toto|Pfister|Kraus|Hansgrohe|Schlage|Kwikset|Yale|Baldwin|Emtek|Ring|Level|August|Lockly|Eufy|Ecobee|Nest|Honeywell|Lutron|Leviton|Eaton|Siemens|Square D|Lennox|Carrier|Trane|Rheem|Bradford White|Rinnai|Navien|Generac|Honda Generator|Champion|Westinghouse|Predator|Werner|Little Giant|Louisville Ladder|Gorilla Ladders|Trex|Azek|Simpson Strong-Tie|Titebond|Minwax|Varathane|Rubio Monocoat|Marshalltown|Qep|Roberts|Bostitch|Senco|Paslode|Hitachi Nailer|Metabo HPT|Worx|Greenworks|EGO|Toro|Troy-Bilt|Cub Cadet|John Deere|Echo|Sun Joe|Karcher|Simpson|Shop-Vac|Dyson|Roomba',
    products: 'cordless drill|impact driver|circular saw|miter saw|table saw|jigsaw|reciprocating saw|orbital sander|router|nail gun|tool set|wrench set|socket set|screwdriver set|pliers|tool chest|workbench|ladder|level|tape measure|paint sprayer|faucet|door lock|smart thermostat|ceiling fan|generator|pressure washer|shop vac|work lights|drill bits|hardware|tile saw|toolbox|power tool battery',
  },
  marine: {
    brands: 'Garmin|Raymarine|Simrad|Lowrance|Furuno|Humminbird|Navico|B&G|Yanmar|Mercury|Yamaha Outboard|Evinrude|Suzuki Marine|Honda Marine|Johnson|Tohatsu|Minn Kota|MotorGuide|Torqeedo|Lewmar|Harken|Ronstan|Antal|Selden|Spinlock|Mustang Survival|Stohlquist|Kokatat|NRS|Astral|Onyx|West Marine|Boat US|Attwood|Sea-Dog|Garelick|Shurflo|Rule|Johnson Pump|Jabsco|Whale|Dometic|Webasto|Mastervolt|Victron|Xantrex|Blue Sea|Marinco|Ancor|Interlux|Pettit|Awlgrip|3M Marine|Sunbrella|Taylor Made|Carver|Boston Whaler|Grady-White|Sea Ray|Bayliner|Chris-Craft|MasterCraft|Malibu|Tige|Hobie|Laser|Sunfish|Catalina|Beneteau|Jeanneau|Hunter|Hallberg-Rassy|Intex|Sea Eagle|Zodiac|Avon|Achilles|AB Inflatables|Walker Bay|Old Town|Wilderness Systems|Perception|Hobie Kayak|Ocean Kayak|Yak-Gear|Railblaza|Scotty|YakAttack|Shimano Marine|Penn|Daiwa|Okuma|Mustad|Rapala|Lowrance Hook|Helly Hansen|Musto|Gill|Henri Lloyd|Sperry|Dubarry|Sebago|Costa|Maui Jim',
    products: 'outboard motor|trolling motor|sail|winch|cleat|fenders|anchor|life jacket|PFD|marine radio|fish finder|chartplotter|bilge pump|dock lines|boat cover|kayak|paddle|paddleboard|inflatable dinghy|boat seat|rigging|marine battery|navigation lights|compass|bimini top|boat trailer',
  },
  vehicles: {
    brands: 'Toyota|Honda|Ford|Chevrolet|BMW|Mercedes-Benz|Audi|Porsche|Tesla|Lexus|Subaru|Jeep|Nissan|Hyundai|Kia|Volkswagen|Volvo|Mazda|Acura|Infiniti|Cadillac|Buick|GMC|Dodge|Ram|Chrysler|Lincoln|Land Rover|Range Rover|Jaguar|Mini|Fiat|Alfa Romeo|Maserati|Ferrari|Lamborghini|McLaren|Aston Martin|Bentley|Rolls-Royce|Lotus|Rivian|Lucid|Polestar|Mitsubishi|Suzuki|Harley-Davidson|Indian Motorcycle|Ducati|Triumph|Kawasaki|Yamaha|Honda Powersports|KTM|Husqvarna|Royal Enfield|Vespa|Piaggio|Aprilia|BMW Motorrad|Zero Motorcycles|Can-Am|Polaris|Segway|Ninebot|Razor|Gotrax|Xiaomi|Niu|Rad Power Bikes|Super73|Aventon|Lectric|Juiced|Specialized Turbo|Trek|Cannondale|Giant|Brompton|Onewheel|Boosted|Evolve|Lime|Bird|Citi Bike|Schwinn|Huffy|Mongoose|Haro|Kent|Diamondback|GT|Redline|Surly|Kona|Raleigh|Fuji|Bianchi|Peloton Bike|Yamaha Golf|Club Car|E-Z-GO|Airstream|Winnebago|Thor|Jayco|Forest River|Coachmen|Keystone|Grand Design|Sprinter|Ford Transit|Mercedes Sprinter|Ram ProMaster|Isuzu|Hino|Freightliner|Kenworth|Peterbilt|Mack|Volvo Trucks|International',
    products: 'sedan|SUV|pickup truck|coupe|convertible|minivan|electric car|hybrid|motorcycle|scooter|moped|e-bike|e-scooter|electric skateboard|hoverboard|ATV|UTV|golf cart|camper|RV|trailer|bicycle|classic car|project car|van|dirt bike|jet ski|snowmobile|go-kart|unicycle|trike',
  },
  coins: {
    brands: 'US Mint|Royal Canadian Mint|Perth Mint|Royal Mint|Austrian Mint|South African Mint|Mexican Mint|Chinese Panda|PCGS|NGC|ANACS|ICG|CAC|PMG|Morgan Dollar|Peace Dollar|Walking Liberty|Mercury Dime|Buffalo Nickel|Indian Head Cent|Lincoln Wheat Cent|Barber Dime|Standing Liberty|Seated Liberty|American Silver Eagle|American Gold Eagle|American Buffalo|Canadian Maple Leaf|Krugerrand|Britannia|Philharmonic|Kookaburra|Provident Metals|JM Bullion|APMEX|SD Bullion|Money Metals|Silver Towne|Sunshine Minting|Engelhard|Johnson Matthey|Credit Suisse|PAMP Suisse|Valcambi|Heraeus|Umicore|Texas Bullion|Heritage Auctions|Stack\'s Bowers|GreatCollections|Whitman|Littleton|Franklin Mint|Danbury Mint|Hamilton Collection|Bradford Exchange|National Park Quarters|State Quarters|Kennedy Half|Eisenhower Dollar|Susan B. Anthony|Sacagawea',
    products: 'silver coin|gold coin|silver eagle|proof set|mint set|graded coin|PCGS slab|NGC slab|coin roll|commemorative coin|silver round|silver bar|gold bar|error coin|state quarters|ancient coin|foreign coin|wheat cents|Morgan dollar|coin album|bullion|currency note|medal|token|challenge coin',
  },
  printing: {
    brands: 'Epson|Brother|Canon|HP|Xerox|Lexmark|Ricoh|Kyocera|Konica Minolta|Samsung|Dell|Oki|Zebra|Dymo|Rollo|Fujifilm|Sawgrass|Roland|Mimaki|Silhouette|Cricut|Bambu Lab|Prusa|Creality|Anycubic|Elegoo|Formlabs|Ultimaker|MakerBot|Flashforge|Qidi|Sovol|Phrozen|Peopoly|Raise3D|LulzBot|Voxelab|Official 3D|Hatchbox|eSun|Polymaker|Overture|Sunlu|Inland|Matterhackers|Proto-Pasta|Prusament|Brother Genuine|Epson EcoTank|HP Instant Ink|Canon PIXMA|Epson SureColor|Canon imagePROGRAF|Staples Copy Paper|HP Premium Paper|Hammermill|Georgia-Pacific|Boise|Domtar|Neenah|Strathmore|Hahnemühle|Moab|Red River Paper|Canson Infinity|Ilford|Kodak Paper|Avery|Brother Label|DK Rolls|Primera|Afinia|MBO|Duplo|Risograph|Gestetner|Ricoh Priport|InkTec|Cartridge World|Compatible Toner',
    products: 'inkjet printer|laser printer|all-in-one printer|photo printer|label printer|3D printer|filament|resin|toner cartridge|ink cartridge|ink tank|paper ream|photo paper|laminator|label rolls|vinyl cutter|sublimation printer|plotter|print head|drum unit|cardstock|transfer paper|3D printer parts|scanner|large-format printer',
  },
  digital: {
    brands: 'Adobe|Procreate|Blender|Figma|Canva|Sketch|Affinity|Autodesk|Maya|ZBrush|Unity|Unreal Engine|Godot|Roblox|Minecraft|Fortnite|Steam|Epic Games|Itch.io|Gumroad|Etsy|Patreon|Shopify|Squarespace|Wix|WordPress|Webflow|Notion|Obsidian|Airtable|Ableton|FL Studio|Logic Pro|Pro Tools|Splice|Native Instruments|Serum|Kontakt|Spitfire|Soundtrap|Final Cut Pro|DaVinci Resolve|Premiere Pro|After Effects|Lightroom|Capture One|Darkroom|VSCO|Pixelmator|Clip Studio Paint|Krita|Aseprite|Cinema 4D|Houdini|Octane|Substance|Marmoset|Mixamo|Sketchfab|TurboSquid|Envato|Creative Market|Fiverr|Upwork|Behance|Dribbble|Midjourney|DALL·E|Stable Diffusion|OpenAI|Anthropic|Notion Templates|Excel Templates|Google Sheets|Zapier|Make|Bubble|Framer|Spline|Rive|Lottie|Ethereum|Bitcoin|OpenSea|Domain Name|GoDaddy|Namecheap|Original Digital Art|Fonts|Typeface|Stock Photo|3D Model|Brush Pack|LUT Pack|Preset Pack|Sample Pack|Beat Pack|Game Mod|Skin Pack|Template|UI Kit|Icon Set|E-book|Online Course|Podcast Intro|Logo Design|Web Design|Mobile App|Source Code|Plugin',
    products: 'digital illustration|3D model|logo design|website template|Procreate brushes|Lightroom presets|sample pack|beat|music track|font|icon set|UI kit|e-book|online course|app source code|game asset|animation|motion graphics|video edit|photo preset|spreadsheet template|custom design service|voiceover|social media kit|NFT collectible|domain name|plugin|stock footage',
  },
  garden: {
    brands: 'Weber|Traeger|Solo Stove|Blackstone|Ooni|Big Green Egg|Kamado Joe|Char-Broil|Napoleon|Broil King|Green Mountain Grills|Pit Boss|Camp Chef|Yeti|Coleman|Scotts|Miracle-Gro|Espoma|Jobe\'s|Bonide|Roundup|Preen|Osmocote|Burpee|Ferry-Morse|Botanical Interests|Baker Creek|Territorial Seed|Fiskars|Felco|Gardena|Rain Bird|Orbit|Hunter|Melnor|Flexzilla|Gilmour|Sun Joe|Greenworks|EGO|Toro|Honda|Husqvarna|Stihl|Echo|Ryobi|Troy-Bilt|Cub Cadet|John Deere|Craftsman|Ariens|Poulan|Dewalt|Milwaukee|Makita|Worx|Black+Decker|Lifetime|Suncast|Keter|Rubbermaid|Step2|Gorilla Playsets|KidKraft|Backyard Discovery|Sunjoy|Hampton Bay|Polywood|Trex|Brown Jordan|Frontgate|Pottery Barn Outdoor|Crate & Barrel Outdoor|West Elm Outdoor|Article Outdoor|Joss & Main|Anthropologie Garden|Terrain|Smith & Hawken|Classic Home & Garden|Bloem|Lechuza|Self Watering|Gardener\'s Supply|Vego Garden|Epic Gardening|Monrovia|Proven Winners|The Sill|Bloomscape|Costa Farms|Lowe\'s Garden',
    products: 'patio set|outdoor sofa|fire pit|gas grill|charcoal grill|smoker|pizza oven|lawn mower|string trimmer|leaf blower|hedge trimmer|garden hose|sprinkler|planters|raised garden bed|seeds|potting soil|fertilizer|pruners|shovel|wheelbarrow|hammock|umbrella|greenhouse|bird feeder|house plants|succulents|outdoor lights|compost bin|tiki torch',
  },
  crafts: {
    brands: 'Singer|Brother|Janome|Bernina|Pfaff|Husqvarna Viking|Juki|Baby Lock|Elna|Cricut|Silhouette|Brother ScanNCut|Glowforge|Sizzix|Spellbinders|Tim Holtz|Stampin\' Up!|We R Memory Keepers|Fiskars|Olfa|Clover|Dritz|Prym|Gütermann|Coats & Clark|Aurifil|Mettler|Moda Fabrics|Riley Blake|Robert Kaufman|Michael Miller|Cotton + Steel|Liberty of London|Kaffe Fassett|Free Spirit|Art Gallery Fabrics|Windham|Hoffman|Moda|Lion Brand|Red Heart|Caron|Bernat|Patons|Malabrigo|Madelinetosh|Cascade Yarns|Knit Picks|Berroco|Rowan|Noro|Drops|Paintbox Yarns|WeCrochet|Addi|ChiaoGoo|Clover Amour|Boye|Susan Bates|Tulip|Knitter\'s Pride|Hiya Hiya|Darice|Mod Podge|Elmer\'s|Aleene\'s|Tacky Glue|Beacon|E6000|Sulky|Wonder Under|Pellon|Warm Company|Fairfield|Hobbs|Quilters Dream|Janome Sewing|Singer Heavy Duty|Winsor & Newton|Liquitex|Golden|Prismacolor|Copic|Posca|Sharpie|Faber-Castell|Crayola|Strathmore|Canson|Arches|DMC|Anchor|Sublime Stitching|Michaels|Joann|Hobby Lobby|Jo-Ann|A.C. Moore|Blick',
    products: 'sewing machine|serger|embroidery machine|cutting machine|fabric bundle|quilting fabric|yarn|knitting needles|crochet hooks|embroidery floss|cross stitch kit|craft paper|scrapbook|stamps|dies|glue gun|rotary cutter|cutting mat|paint set|brushes|beads|jewelry-making kit|felt|buttons|pattern|ribbon|dress form|loom|macrame cord|resin kit|candle-making kit|pottery wheel',
  },
  'games-puzzles': {
    brands: 'Hasbro|Mattel|Catan|Ravensburger|Wizards of the Coast|Games Workshop|Warhammer|Fantasy Flight|Asmodee|Days of Wonder|Z-Man Games|Stonemaier|Czech Games Edition|Rio Grande|Plaid Hat|Cephalofair|Gloomhaven|Pandemic|Ticket to Ride|Carcassonne|Codenames|Azul|Wingspan|Scythe|Terraforming Mars|7 Wonders|Dominion|Splendor|Root|Everdell|Monopoly|Scrabble|Clue|Risk|Trivial Pursuit|Cards Against Humanity|Exploding Kittens|Uno|Jenga|Connect 4|Battleship|Sorry!|The Game of Life|Candy Land|Operation|Twister|Settlers of Catan|Dungeons & Dragons|Pathfinder|Paizo|Critical Role|Magic: The Gathering|Pokémon TCG|Yu-Gi-Oh!|Lorcana|Flesh and Blood|Star Wars: Unlimited|Buffalo Games|Springbok|White Mountain|Cobble Hill|Eurographics|Galison|Mudpuppy|Melissa & Doug|Educational Insights|Thinkfun|Rubik\'s|Cubers|GAN|MoYu|QiYi|Chess House|House of Staunton|Cardinal|Pressman|University Games|Spin Master|Goliath|Big Potato|Hachette Board Games|Bezier|Tiny Epic|Kosmos|Queen Games|Pegasus|Ludonaute|Repos|Gamewright|Haba|Djeco|Local Game Designer',
    products: 'board game|strategy game|card game|party game|jigsaw puzzle|1000-piece puzzle|3D puzzle|Rubik\'s cube|chess set|checkers|dice set|miniatures|RPG rulebook|dungeon master screen|tabletop terrain|game mat|poker set|mahjong set|dominoes|puzzle mat|escape room game|trivia|expansion pack|vintage game',
  },
  photography: {
    brands: 'Canon|Nikon|Sony|Fujifilm|Leica|Hasselblad|Panasonic Lumix|Olympus|OM System|Pentax|Ricoh GR|Sigma|Tamron|Zeiss|Voigtländer|Samyang|Rokinon|Viltrox|Laowa|Tokina|Polaroid|Kodak|Ilford|CineStill|Lomography|Instax|Fuji Instax|Mamiya|Bronica|Rolleiflex|Yashica|Minolta|Contax|Holga|Diana|Kodak Portra|Fuji Velvia|GoPro|DJI|Insta360|Peak Design|Manfrotto|Gitzo|Benro|Joby|Vanguard|Really Right Stuff|Tenba|Lowepro|Think Tank|Domke|Godox|Profoto|Elinchrom|Broncolor|Neewer|Aputure|Nanlite|Westcott|Rotolight|Lume Cube|Rode|Sennheiser|Shure|Zoom|Tascam|Atomos|Blackmagic|RED|ARRI|Cooke|Canon Cinema|Sony FX|Panasonic GH|SmallRig|Tilta|Zhiyun|Moza|DJI Ronin|Hoodman|Lexar|SanDisk|ProGrade|Wacom|Epson Perfection|Plustek|Pakon|Nikon Coolscan|Epson V600|Kenko|Hoya|B+W|Lee Filters|NiSi|Tiffen|Black Rapid|Cotton Carrier|Spider Holster|Capture Pro|Polaroid Now|Impossible Project|Polaroid Originals|Fujifilm Instax Mini|Nikon F|Canon AE-1|Pentax K1000|Olympus OM-1|Minolta X-700|Leica M6|Leica Q|Hasselblad 500C',
    products: 'DSLR|mirrorless camera|film camera|instant camera|point-and-shoot|medium format|camera lens|prime lens|zoom lens|tripod|gimbal|camera bag|flash|speedlight|studio strobe|softbox|light stand|memory card|camera strap|filters|film rolls|darkroom enlarger|slide scanner|action camera|camcorder|cinema camera|drone|camera battery grip|lens hood|ring light|backdrop',
  },
  antiques: {
    brands: 'Tiffany & Co.|Stickley|Heywood-Wakefield|Herman Miller|Eames|Knoll|Baker|Henredon|Drexel|Lenox|Waterford|Wedgwood|Royal Doulton|Meissen|Limoges|Haviland|Spode|Minton|Royal Worcester|Royal Copenhagen|Rosenthal|Noritake|Fiesta|Fenton|Steuben|Lalique|Baccarat|Tiffany Studios|Murano|Venini|Daum|Gallé|Moser|Depression Glass|Carnival Glass|Fire-King|McCoy|Roseville|Rookwood|Van Briggle|Weller|Hull|Haeger|Bauer Pottery|Gorham|Reed & Barton|Wallace|Towle|Oneida Vintage|International Silver|Georg Jensen|Christofle|Mappin & Webb|Elgin|Waltham|Hamilton Vintage|Ansonia|Seth Thomas|Howard Miller|Hermle|Kieninger|Singer Vintage|Remington|Underwood|Royal Typewriter|Smith Corona|Olivetti|Victrola|Zenith|RCA|Philco|Crosley|Marantz Vintage|McIntosh|Altec Lansing|Pioneer Vintage|Sansui|Kodak Brownie|Polaroid Vintage|View-Master|Tonka|Lionel|American Flyer|Marx|Schwinn Vintage|Coca-Cola Vintage|Pepsi Vintage|Mid-Century|Art Deco|Art Nouveau|Victorian|Georgian|Arts & Crafts|Native American|Mexican Folk Art|Chinese Export|Japanese Antique|Persian Rug|Oriental Rug',
    products: 'antique chair|antique table|grandfather clock|mantel clock|pocket watch|oil lamp|chandelier|china set|crystal glassware|silver flatware|tea set|vase|figurine|antique mirror|vintage typewriter|vintage radio|vintage camera|sewing machine|trunk|quilt|rug|painting|sculpture|vintage toy|map|globe|bookends|jewelry box|candelabra|decanter|antique tools|estate lot',
  },
  'trading-places': {
    brands: 'Airbnb|Vrbo|Booking.com|HomeExchange|Kindred|Love Home Swap|Trusted Housesitters|Marriott Homes & Villas|Sonder|Mint House|Zeus|Blueground|Common|Selina|Hostelworld|Hipcamp|Tentrr|Glamping Hub|Inspirato|Onefinestay|Plum Guide|Evolve|Vacasa|Turnkey|FlipKey|Furnished Finder|Zillow|StreetEasy|Compass|Corcoran|Douglas Elliman|Brown Harris Stevens|Halstead|Coldwell Banker|RE/MAX|Century 21|Keller Williams|Sotheby\'s International Realty|Berkshire Hathaway HomeServices|Co-op|Condo|Loft',
    products: 'apartment swap|house swap|studio swap|weekend stay|beach house stay|cabin stay|loft stay|spare room|vacation home|extended stay|seasonal swap|creative studio|photo studio|workspace|co-working desk|garage workshop|artist studio|pied-à-terre|guest suite|pet-friendly stay|city stay|farm stay',
  },
  other: {
    brands: 'IKEA|Amazon Basics|Target|Walmart|Costco Kirkland|Trader Joe\'s|Home Depot|Lowe\'s|Dollar Tree|HomeGoods|TJ Maxx|Marshalls|Ross|Nordstrom Rack|Macy\'s|Bloomingdale\'s|Saks|Neiman Marcus|Barneys|Bergdorf Goodman|Century 21|Uniqlo|Muji|Daiso|Miniso|Yankee Candle|Bath & Body Works|Rae Dunn|Stanley|Hydro Flask|YETI|Owala|Contigo|Thermos|Brita|Zojirushi|Dyson|iRobot|Roomba|Shark|Bissell|Hoover|Miele|Oreck|Tineco|Rug Doctor|Febreze|Lysol|Swiffer|Clorox|Tide|Simple Human|Rubbermaid|Sterilite|Container Store|Elfa|Command|3M|Gorilla|Duck Tape|Scotch|Sharpie|Ziploc|Glad|Hefty|Reynolds|Uline|Samsonite',
    products: 'household item|storage bin|organizer|cleaning supplies|vacuum cleaner|robot vacuum|air purifier|humidifier|fan|space heater|water bottle|candle|picture frame|clock|mirror|decor piece|tool|gadget|seasonal item|collection lot|bundle|handmade item|vintage find|something unique|anything legal to trade',
  },
}

/** Brands that are everyday words — they only boost a match that keywords already found, never place an item on their own. */
const WEAK_BRANDS = new Set([
  'apple', 'away', 'alo', 'coach', 'ring', 'gap', 'ping', 'taylor', 'martin', 'brother', 'ninja', 'shark', 'target', 'kong', 'global', 'life', 'time', 'bird', 'lime', 'level', 'native', 'glad', 'tide', 'dash', 'bella', 'blue', 'bell', 'giant', 'king', 'conn', 'bach', 'fox', 'cobra', 'spy', 'electric', 'smith', 'head', 'prince', 'delta', 'moen', 'safe', 'lee', 'lee jeans', 'gold', 'island', 'pearl', 'tama', 'common', 'compass', 'impact', 'summit', 'honest', 'simple', 'simply', 'fresh', 'prime', 'hunter', 'ride', 'rise', 'scott', 'scotts', 'sage', 'ghost', 'bang', 'poppi', 'essentials', 'equipment', 'theory', 'vince', 'vince camuto', 'the game', 'sorry', 'risk', 'clue', 'life game', 'operation', 'twister', 'jenga', 'uno', 'candy land', 'root', 'azul', 'splendor', 'scythe', 'pandemic', 'wingspan', 'dominion', 'trade', 'estate', 'vintage', 'custom', 'generic', 'handmade', 'unbranded', 'artisan', 'homemade', 'thrifted', 'studio', 'loft', 'cabin', 'cottage', 'condo', 'workshop', 'townhouse', 'brownstone', 'miami', 'chicago', 'london', 'paris', 'tokyo', 'lisbon', 'vermont', 'montauk', 'hamptons', 'catskills', 'berkshires', 'poconos', 'mini', 'range', 'jaguar', 'lotus', 'indian', 'general', 'international', 'mack', 'laser', 'sunfish', 'hunter', 'avon', 'rule', 'whale', 'ancor', 'pfister', 'echo', 'eve', 'wiz', 'nest', 'cross', 'delta faucet', 'orange', 'boss', 'line 6', 'blue yeti', 'alto', 'kala', 'guild', 'jackson', 'schecter', 'jupiter', 'focal', 'rode', 'zoom', 'sigma', 'olympus', 'canon', 'pentax', 'lowrance', 'furuno', 'reiss', 'arket', 'cos', 'mango', 'diff', 'raen', 'sage', 'vogue', 'time', 'life', 'fossil',
])

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export interface CategoryDirectory { category: string; brands: string[]; products: string[] }

function build(): Record<string, CategoryDirectory> {
  const out: Record<string, CategoryDirectory> = {}
  for (const [category, e] of Object.entries(RAW)) {
    const seen = new Set<string>()
    const brands: string[] = []
    for (const b of (e.brands + (LUX_ADDS[category] ? '|' + LUX_ADDS[category] : '') + (category === 'video-games' ? '|' + BRAND_ADDS_VG : '')).split('|').map((x) => x.trim()).filter(Boolean)) {
      const k = norm(b)
      if (!k || seen.has(k)) continue
      seen.add(k)
      brands.push(b)
    }
    out[category] = { category, brands, products: (e.products + (PRODUCT_ADDS[category] ? '|' + PRODUCT_ADDS[category] : '')).split('|').map((x) => x.trim()).filter(Boolean) }
  }
  return out
}

export const BRAND_DIRECTORY: Record<string, CategoryDirectory> = build()

interface BrandHit { name: string; key: string; categories: string[]; weak: boolean }
const BRAND_INDEX: Map<string, BrandHit> = (() => {
  const m = new Map<string, BrandHit>()
  for (const d of Object.values(BRAND_DIRECTORY)) {
    for (const b of d.brands) {
      const key = norm(b)
      const hit = m.get(key)
      if (hit) { if (!hit.categories.includes(d.category)) hit.categories.push(d.category) }
      else m.set(key, { name: b, key, categories: [d.category], weak: WEAK_BRANDS.has(key) || key.length < 3 })
    }
  }
  return m
})()
const BRAND_LIST: BrandHit[] = [...BRAND_INDEX.values()].sort((a, b) => b.key.length - a.key.length)

export function directoryStats() {
  const cats = Object.values(BRAND_DIRECTORY)
  return { categories: cats.length, brands: BRAND_INDEX.size, brandEntries: cats.reduce((n, d) => n + d.brands.length, 0), products: cats.reduce((n, d) => n + d.products.length, 0) }
}

/** Popular brands for one category (always followed by the open "Unbranded / Handmade" choices in the UI). */
export function brandsFor(category: string | null | undefined, limit = 12): string[] {
  const d = category ? BRAND_DIRECTORY[category] : undefined
  return d ? d.brands.slice(0, limit) : []
}

/** Typed brand matches the directory spelling when it is a known brand (so "dewalt" is stored "DeWalt"); any other brand is kept exactly as typed. */
export function canonicalBrand(input: string): string {
  const hit = BRAND_INDEX.get(norm(input))
  return hit ? hit.name : input.trim()
}

export function isKnownBrand(input: string) { return BRAND_INDEX.has(norm(input)) }

/** Live autocomplete: this category's brands first, then every other category's. */
export function suggestBrands(query: string, category?: string | null, limit = 8): string[] {
  const q = norm(query)
  if (!q) return brandsFor(category, limit)
  const mine = category ? BRAND_DIRECTORY[category]?.brands ?? [] : []
  const rank = (b: string) => {
    const k = norm(b)
    return k === q ? 0 : k.startsWith(q) ? 1 : k.split(' ').some((w) => w.startsWith(q)) ? 2 : k.includes(q) ? 3 : 9
  }
  const pool = [...mine.map((b) => ({ b, mine: 0 })), ...[...BRAND_INDEX.values()].filter((h) => !mine.includes(h.name)).map((h) => ({ b: h.name, mine: 1 }))]
  return pool
    .map((p) => ({ ...p, r: rank(p.b) }))
    .filter((p) => p.r < 9)
    .sort((a, b) => a.r - b.r || a.mine - b.mine)
    .slice(0, limit)
    .map((p) => p.b)
}

export interface BrandMatch { brand: string; categories: string[]; weak: boolean }

/** Every directory brand named in a title or search ("DeWalt cordless drill" → DeWalt). Longest names win; overlaps are skipped. */
export function findBrands(text: string): BrandMatch[] {
  const padded = ' ' + norm(text) + ' '
  if (padded.trim() === '') return []
  const found: BrandMatch[] = []
  let rest = padded
  for (const h of BRAND_LIST) {
    const needle = ' ' + h.key + ' '
    if (rest.includes(needle)) {
      found.push({ brand: h.name, categories: h.categories, weak: h.weak })
      rest = rest.split(needle).join('  ')
    }
  }
  return found
}

/** Category weights from brands named in text — used by Beck's placement. A brand that exists in one category counts more than a shared one. */
export function brandBoost(text: string): { boost: Map<string, number>; strongCategory: string | null; brand: string | null } {
  const boost = new Map<string, number>()
  let strongCategory: string | null = null
  let brand: string | null = null
  for (const m of findBrands(text)) {
    const w = m.categories.length === 1 ? 3 : m.categories.length <= 3 ? 1.5 : 1
    for (const c of m.categories) boost.set(c, (boost.get(c) ?? 0) + w)
    if (!m.weak && m.categories.length === 1 && !strongCategory) { strongCategory = m.categories[0]; brand = m.brand }
  }
  return { boost, strongCategory, brand }
}

/** Categories where a typed brand is known (for Search "Brand match" chips). */
export function brandCategories(text: string): { brand: string; categories: string[] }[] {
  return findBrands(text).filter((m) => !m.weak || norm(text) === norm(m.brand)).map((m) => ({ brand: m.brand, categories: m.categories }))
}
