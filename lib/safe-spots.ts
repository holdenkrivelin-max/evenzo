import { NEIGHBORHOODS, BOROUGHS, type NeighborhoodId } from './catalog'

export type SafeSpotType = 'police' | 'library' | 'transit'

export interface SafeSpot {
  id: string
  name: string
  type: SafeSpotType
  /** Nearest Evenzo neighborhood. */
  area: NeighborhoodId
  borough: string
  lat: number
  lng: number
  address?: string
}

export const SAFE_SPOT_TYPE_LABEL: Record<SafeSpotType, string> = {
  police: 'Police Safe Exchange',
  library: 'Public Library',
  transit: 'Transit Plaza',
}

export const SAFE_SPOT_WHY: Record<SafeSpotType, string> = {
  police: 'Police-run building: well lit, on camera, and staffed. Confirm the lobby or exterior zone is open before you go.',
  library: 'Staffed public building: well lit, cameras, steady foot traffic. Meet during open hours.',
  transit: 'Busy public hub: well lit, cameras, constant foot traffic. Meet in the open, never off in a corner.',
}

export interface SuggestedSpot extends SafeSpot {
  typeLabel: string
  why: string
  areaName: string
  boroughName: string
  /** Real straight-line miles from each trader's neighborhood. */
  milesA: number
  milesB: number
  fit: string
}

export const SAFE_SPOTS: SafeSpot[] = [
  { id: "nypd-114", name: "NYPD 114th Precinct lobby", type: 'police', area: 'astoria', borough: 'queens', lat: 40.7706, lng: -73.9179, address: "34-16 Astoria Blvd" },
  { id: "nypd-108", name: "NYPD 108th Precinct lobby", type: 'police', area: 'long-island-city', borough: 'queens', lat: 40.7425, lng: -73.957, address: "5-47 50th Ave" },
  { id: "nypd-94", name: "NYPD 94th Precinct lobby", type: 'police', area: 'greenpoint', borough: 'brooklyn', lat: 40.7312, lng: -73.9547, address: "100 Meserole Ave" },
  { id: "nypd-90", name: "NYPD 90th Precinct lobby", type: 'police', area: 'williamsburg', borough: 'brooklyn', lat: 40.7101, lng: -73.9505, address: "211 Union Ave" },
  { id: "nypd-84", name: "NYPD 84th Precinct lobby", type: 'police', area: 'dumbo', borough: 'brooklyn', lat: 40.6957, lng: -73.9811, address: "301 Gold St" },
  { id: "nypd-78", name: "NYPD 78th Precinct lobby", type: 'police', area: 'park-slope', borough: 'brooklyn', lat: 40.6773, lng: -73.9773, address: "65 6th Ave" },
  { id: "nypd-88", name: "NYPD 88th Precinct lobby", type: 'police', area: 'fort-greene', borough: 'brooklyn', lat: 40.6898, lng: -73.9604, address: "298 Classon Ave" },
  { id: "nypd-79", name: "NYPD 79th Precinct lobby", type: 'police', area: 'bed-stuy', borough: 'brooklyn', lat: 40.6896, lng: -73.947, address: "263 Tompkins Ave" },
  { id: "nypd-83", name: "NYPD 83rd Precinct lobby", type: 'police', area: 'bushwick', borough: 'brooklyn', lat: 40.7002, lng: -73.919, address: "480 Knickerbocker Ave" },
  { id: "nypd-1", name: "NYPD 1st Precinct lobby", type: 'police', area: 'tribeca', borough: 'manhattan', lat: 40.7197, lng: -74.0063, address: "16 Ericsson Pl" },
  { id: "nypd-6", name: "NYPD 6th Precinct lobby", type: 'police', area: 'west-village', borough: 'manhattan', lat: 40.7335, lng: -74.0069, address: "233 W 10th St" },
  { id: "nypd-9", name: "NYPD 9th Precinct lobby", type: 'police', area: 'east-village', borough: 'manhattan', lat: 40.7258, lng: -73.9873, address: "321 E 5th St" },
  { id: "nypd-13", name: "NYPD 13th Precinct lobby", type: 'police', area: 'gramercy', borough: 'manhattan', lat: 40.738, lng: -73.9843, address: "230 E 21st St" },
  { id: "nypd-mts", name: "NYPD Midtown South Precinct lobby", type: 'police', area: 'midtown', borough: 'manhattan', lat: 40.7536, lng: -73.9925, address: "357 W 35th St" },
  { id: "nypd-19", name: "NYPD 19th Precinct lobby", type: 'police', area: 'upper-east-side', borough: 'manhattan', lat: 40.7662, lng: -73.9627, address: "153 E 67th St" },
  { id: "nypd-20", name: "NYPD 20th Precinct lobby", type: 'police', area: 'upper-west-side', borough: 'manhattan', lat: 40.7851, lng: -73.9784, address: "120 W 82nd St" },
  { id: "nypd-28", name: "NYPD 28th Precinct lobby", type: 'police', area: 'harlem', borough: 'manhattan', lat: 40.803, lng: -73.9553, address: "2271 8th Ave" },
  { id: "nypd-34", name: "NYPD 34th Precinct lobby", type: 'police', area: 'washington-heights', borough: 'manhattan', lat: 40.8514, lng: -73.9393, address: "4295 Broadway" },
  { id: "nypd-109", name: "NYPD 109th Precinct lobby", type: 'police', area: 'flushing', borough: 'queens', lat: 40.766, lng: -73.8312, address: "37-05 Union St" },
  { id: "nypd-112", name: "NYPD 112th Precinct lobby", type: 'police', area: 'forest-hills', borough: 'queens', lat: 40.7197, lng: -73.8448, address: "68-40 Austin St" },
  { id: "nypd-110", name: "NYPD 110th Precinct lobby", type: 'police', area: 'jackson-heights', borough: 'queens', lat: 40.7437, lng: -73.8741, address: "94-41 43rd Ave" },
  { id: "nypd-103", name: "NYPD 103rd Precinct lobby", type: 'police', area: 'jamaica', borough: 'queens', lat: 40.7066, lng: -73.791, address: "168-02 91st Ave" },
  { id: "nypd-104", name: "NYPD 104th Precinct lobby", type: 'police', area: 'ridgewood', borough: 'queens', lat: 40.7021, lng: -73.9007, address: "64-02 Catalpa Ave" },
  { id: "nypd-40", name: "NYPD 40th Precinct lobby", type: 'police', area: 'mott-haven', borough: 'bronx', lat: 40.81, lng: -73.926, address: "257 Alexander Ave" },
  { id: "nypd-48", name: "NYPD 48th Precinct lobby", type: 'police', area: 'fordham', borough: 'bronx', lat: 40.8447, lng: -73.8905, address: "450 Cross Bronx Expy" },
  { id: "nypd-49", name: "NYPD 49th Precinct lobby", type: 'police', area: 'morris-park', borough: 'bronx', lat: 40.8527, lng: -73.847, address: "2121 Eastchester Rd" },
  { id: "nypd-50", name: "NYPD 50th Precinct lobby", type: 'police', area: 'riverdale', borough: 'bronx', lat: 40.8825, lng: -73.9065, address: "3450 Kingsbridge Ave" },
  { id: "nypd-120", name: "NYPD 120th Precinct lobby", type: 'police', area: 'st-george', borough: 'staten-island', lat: 40.6429, lng: -74.0781, address: "78 Richmond Terrace" },
  { id: "nypd-122", name: "NYPD 122nd Precinct lobby", type: 'police', area: 'new-dorp', borough: 'staten-island', lat: 40.575, lng: -74.113, address: "2320 Hylan Blvd" },
  { id: "nypd-123", name: "NYPD 123rd Precinct lobby", type: 'police', area: 'tottenville', borough: 'staten-island', lat: 40.5115, lng: -74.242, address: "116 Main St" },
  { id: "ncpd-hq", name: "Nassau County Police Headquarters lobby", type: 'police', area: 'mineola', borough: 'nassau', lat: 40.741, lng: -73.64, address: "1490 Franklin Ave" },
  { id: "ncpd-6", name: "Nassau County Police 6th Precinct (Manhasset)", type: 'police', area: 'manhasset', borough: 'nassau', lat: 40.7979, lng: -73.6996 },
  { id: "ncpd-7", name: "Nassau County Police 7th Precinct (Seaford)", type: 'police', area: 'massapequa', borough: 'nassau', lat: 40.6693, lng: -73.486 },
  { id: "ncpd-4", name: "Nassau County Police 4th Precinct (Woodmere)", type: 'police', area: 'valley-stream', borough: 'nassau', lat: 40.632, lng: -73.714 },
  { id: "ncpd-1", name: "Nassau County Police 1st Precinct (Baldwin)", type: 'police', area: 'rockville-centre', borough: 'nassau', lat: 40.656, lng: -73.609 },
  { id: "ncpd-3", name: "Nassau County Police 3rd Precinct (Williston Park)", type: 'police', area: 'garden-city', borough: 'nassau', lat: 40.757, lng: -73.654 },
  { id: "scpd-1", name: "Suffolk County Police 1st Precinct (West Babylon)", type: 'police', area: 'babylon', borough: 'suffolk', lat: 40.714, lng: -73.356, address: "555 Sunrise Hwy" },
  { id: "scpd-3", name: "Suffolk County Police 3rd Precinct (Bohemia)", type: 'police', area: 'islip', borough: 'suffolk', lat: 40.765, lng: -73.118, address: "1630 Ocean Ave" },
  { id: "scpd-4", name: "Suffolk County Police 4th Precinct (Hauppauge)", type: 'police', area: 'smithtown', borough: 'suffolk', lat: 40.82, lng: -73.2, address: "727 Veterans Memorial Hwy" },
  { id: "scpd-5", name: "Suffolk County Police 5th Precinct (Patchogue)", type: 'police', area: 'patchogue', borough: 'suffolk', lat: 40.766, lng: -73.023 },
  { id: "scpd-6", name: "Suffolk County Police 6th Precinct (Selden)", type: 'police', area: 'stony-brook', borough: 'suffolk', lat: 40.87, lng: -73.04 },
  { id: "scpd-2", name: "Suffolk County Police 2nd Precinct (Huntington Station)", type: 'police', area: 'huntington', borough: 'suffolk', lat: 40.853, lng: -73.412 },
  { id: "nypl-schwarzman", name: "NYPL Stephen A. Schwarzman Building (Main Branch)", type: 'library', area: 'midtown', borough: 'manhattan', lat: 40.7532, lng: -73.9822, address: "476 5th Ave" },
  { id: "nypl-midmanhattan", name: "NYPL Mid-Manhattan Library", type: 'library', area: 'midtown', borough: 'manhattan', lat: 40.7523, lng: -73.9815, address: "455 5th Ave" },
  { id: "nypl-jefferson", name: "NYPL Jefferson Market Library", type: 'library', area: 'west-village', borough: 'manhattan', lat: 40.7348, lng: -73.9993, address: "425 6th Ave" },
  { id: "nypl-countee", name: "NYPL Countee Cullen Library", type: 'library', area: 'harlem', borough: 'manhattan', lat: 40.8147, lng: -73.9446, address: "104 W 136th St" },
  { id: "nypl-wh", name: "NYPL Washington Heights Library", type: 'library', area: 'washington-heights', borough: 'manhattan', lat: 40.835, lng: -73.942, address: "1000 St Nicholas Ave" },
  { id: "bpl-central", name: "Brooklyn Public Library Central Library", type: 'library', area: 'prospect-heights', borough: 'brooklyn', lat: 40.6724, lng: -73.968, address: "10 Grand Army Plaza" },
  { id: "bpl-williamsburg", name: "Brooklyn Public Library Williamsburg Branch", type: 'library', area: 'williamsburg', borough: 'brooklyn', lat: 40.709, lng: -73.956, address: "240 Division Ave" },
  { id: "bpl-greenpoint", name: "Brooklyn Public Library Greenpoint Branch", type: 'library', area: 'greenpoint', borough: 'brooklyn', lat: 40.723, lng: -73.953, address: "107 Norman Ave" },
  { id: "bpl-bushwick", name: "Brooklyn Public Library Bushwick Branch", type: 'library', area: 'bushwick', borough: 'brooklyn', lat: 40.706, lng: -73.938, address: "340 Bushwick Ave" },
  { id: "qpl-astoria", name: "Queens Public Library at Astoria", type: 'library', area: 'astoria', borough: 'queens', lat: 40.7705, lng: -73.9227, address: "14-01 Astoria Blvd" },
  { id: "qpl-lic", name: "Queens Public Library at Long Island City", type: 'library', area: 'long-island-city', borough: 'queens', lat: 40.7552, lng: -73.9387, address: "37-44 21st St" },
  { id: "qpl-flushing", name: "Queens Public Library at Flushing", type: 'library', area: 'flushing', borough: 'queens', lat: 40.7585, lng: -73.8305, address: "41-17 Main St" },
  { id: "qpl-jackson", name: "Queens Public Library at Jackson Heights", type: 'library', area: 'jackson-heights', borough: 'queens', lat: 40.751, lng: -73.8858, address: "35-51 81st St" },
  { id: "qpl-forest-hills", name: "Queens Public Library at Forest Hills", type: 'library', area: 'forest-hills', borough: 'queens', lat: 40.7197, lng: -73.8449, address: "108-19 71st Ave" },
  { id: "qpl-jamaica", name: "Queens Public Library Central Library (Jamaica)", type: 'library', area: 'jamaica', borough: 'queens', lat: 40.706, lng: -73.7936, address: "89-11 Merrick Blvd" },
  { id: "nypl-bronx-center", name: "Bronx Library Center", type: 'library', area: 'fordham', borough: 'bronx', lat: 40.8667, lng: -73.8918, address: "310 E Kingsbridge Rd" },
  { id: "nypl-mott-haven", name: "NYPL Mott Haven Library", type: 'library', area: 'mott-haven', borough: 'bronx', lat: 40.8115, lng: -73.9255, address: "321 E 140th St" },
  { id: "nypl-st-george", name: "NYPL St. George Library Center", type: 'library', area: 'st-george', borough: 'staten-island', lat: 40.6434, lng: -74.0768, address: "5 Central Ave" },
  { id: "nypl-new-dorp", name: "NYPL New Dorp Library", type: 'library', area: 'new-dorp', borough: 'staten-island', lat: 40.5734, lng: -74.1166, address: "309 New Dorp Ln" },
  { id: "gcpl", name: "Garden City Public Library", type: 'library', area: 'garden-city', borough: 'nassau', lat: 40.7234, lng: -73.6353, address: "60 7th St" },
  { id: "mineola-lib", name: "Mineola Memorial Library", type: 'library', area: 'mineola', borough: 'nassau', lat: 40.744, lng: -73.6398, address: "195 Marcellus Rd" },
  { id: "gn-lib", name: "Great Neck Library", type: 'library', area: 'great-neck', borough: 'nassau', lat: 40.8004, lng: -73.731, address: "159 Bayview Ave" },
  { id: "pw-lib", name: "Port Washington Public Library", type: 'library', area: 'port-washington', borough: 'nassau', lat: 40.828, lng: -73.695, address: "1 Library Dr" },
  { id: "rvc-lib", name: "Rockville Centre Public Library", type: 'library', area: 'rockville-centre', borough: 'nassau', lat: 40.662, lng: -73.641, address: "221 N Village Ave" },
  { id: "hicksville-lib", name: "Hicksville Public Library", type: 'library', area: 'hicksville', borough: 'nassau', lat: 40.7648, lng: -73.5274, address: "169 Jerusalem Ave" },
  { id: "huntington-lib", name: "Huntington Public Library", type: 'library', area: 'huntington', borough: 'suffolk', lat: 40.8693, lng: -73.4263, address: "338 Main St" },
  { id: "patchogue-lib", name: "Patchogue-Medford Library", type: 'library', area: 'patchogue', borough: 'suffolk', lat: 40.7651, lng: -73.014, address: "54-60 E Main St" },
  { id: "smithtown-lib", name: "Smithtown Library (Main Building)", type: 'library', area: 'smithtown', borough: 'suffolk', lat: 40.856, lng: -73.2002, address: "1 North Country Rd" },
  { id: "grand-central", name: "Grand Central Terminal Main Concourse", type: 'transit', area: 'midtown', borough: 'manhattan', lat: 40.7527, lng: -73.9772, address: "89 E 42nd St" },
  { id: "bryant-park", name: "Bryant Park (daytime, by the library terrace)", type: 'transit', area: 'midtown', borough: 'manhattan', lat: 40.7536, lng: -73.9832, address: "42nd St & 6th Ave" },
  { id: "union-square", name: "Union Square Plaza", type: 'transit', area: 'gramercy', borough: 'manhattan', lat: 40.7359, lng: -73.9911, address: "14th St & Broadway" },
  { id: "herald-square", name: "Herald Square", type: 'transit', area: 'midtown', borough: 'manhattan', lat: 40.7497, lng: -73.9877, address: "34th St & 6th Ave" },
  { id: "fulton-center", name: "Fulton Center", type: 'transit', area: 'fidi', borough: 'manhattan', lat: 40.7103, lng: -74.009, address: "Broadway & Fulton St" },
  { id: "barclays", name: "Barclays Center Plaza & Atlantic Terminal", type: 'transit', area: 'fort-greene', borough: 'brooklyn', lat: 40.6826, lng: -73.9754, address: "620 Atlantic Ave" },
  { id: "jay-metrotech", name: "Jay St–MetroTech Plaza", type: 'transit', area: 'dumbo', borough: 'brooklyn', lat: 40.6924, lng: -73.9873, address: "Jay St & Willoughby St" },
  { id: "bedford-l", name: "Bedford Ave (L train) Plaza", type: 'transit', area: 'williamsburg', borough: 'brooklyn', lat: 40.7174, lng: -73.9569, address: "Bedford Ave & N 7th St" },
  { id: "court-sq", name: "Court Square / Queens Plaza Hub", type: 'transit', area: 'long-island-city', borough: 'queens', lat: 40.7471, lng: -73.9453, address: "Jackson Ave & 45th Ave" },
  { id: "astoria-park", name: "Astoria Park (busy daytime hours only)", type: 'transit', area: 'astoria', borough: 'queens', lat: 40.779, lng: -73.923, address: "19th St & Astoria Park S" },
  { id: "queens-center", name: "Queens Center Mall", type: 'transit', area: 'jackson-heights', borough: 'queens', lat: 40.7353, lng: -73.8698, address: "90-15 Queens Blvd" },
  { id: "jackson-hts-hub", name: "74th St–Broadway / Roosevelt Ave Hub", type: 'transit', area: 'jackson-heights', borough: 'queens', lat: 40.7468, lng: -73.8914, address: "74th St & Roosevelt Ave" },
  { id: "flushing-main", name: "Flushing Main St–Roosevelt Ave Hub", type: 'transit', area: 'flushing', borough: 'queens', lat: 40.7596, lng: -73.83, address: "Main St & Roosevelt Ave" },
  { id: "the-hub-bronx", name: "The Hub (149th St & 3rd Ave)", type: 'transit', area: 'mott-haven', borough: 'bronx', lat: 40.8168, lng: -73.9177, address: "E 149th St & 3rd Ave" },
  { id: "fordham-plaza", name: "Fordham Plaza", type: 'transit', area: 'fordham', borough: 'bronx', lat: 40.8614, lng: -73.89, address: "E Fordham Rd & Third Ave" },
  { id: "si-ferry", name: "St. George Ferry Terminal", type: 'transit', area: 'st-george', borough: 'staten-island', lat: 40.6437, lng: -74.0737, address: "1 Bay St" },
  { id: "roosevelt-field", name: "Roosevelt Field (mall, main entrance)", type: 'transit', area: 'garden-city', borough: 'nassau', lat: 40.7378, lng: -73.6101, address: "630 Old Country Rd" },
  { id: "mineola-lirr", name: "Mineola LIRR Station", type: 'transit', area: 'mineola', borough: 'nassau', lat: 40.7407, lng: -73.6403, address: "Station Plaza" },
  { id: "hicksville-lirr", name: "Hicksville LIRR Station", type: 'transit', area: 'hicksville', borough: 'nassau', lat: 40.7677, lng: -73.5252, address: "Broadway & Jerusalem Ave" },
  { id: "walt-whitman", name: "Walt Whitman Shops (main entrance)", type: 'transit', area: 'huntington', borough: 'suffolk', lat: 40.8176, lng: -73.4084, address: "160 Walt Whitman Rd" },
  { id: "smith-haven", name: "Smith Haven Mall (main entrance)", type: 'transit', area: 'stony-brook', borough: 'suffolk', lat: 40.8576, lng: -73.1178, address: "313 Smith Haven Mall" },
  { id: "ronkonkoma-lirr", name: "Ronkonkoma LIRR Station", type: 'transit', area: 'ronkonkoma', borough: 'suffolk', lat: 40.8082, lng: -73.1071, address: "Railroad Ave" },
]

const SPOT_BY_ID = new Map(SAFE_SPOTS.map((s) => [s.id, s]))
export const getSafeSpot = (id: unknown): SafeSpot | undefined => (typeof id === 'string' ? SPOT_BY_ID.get(id) : undefined)

const hood = (id: string) => NEIGHBORHOODS.find((n) => n.id === id)
const boroughName = (id: string) => BOROUGHS.find((b) => b.id === id)?.name ?? id
export const areaNameOf = (id: string) => hood(id)?.name ?? id

function miles(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 3958.8
  const rad = (d: number) => (d * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}
const r1 = (n: number) => Math.round(n * 10) / 10

/**
 * Best 3–5 safe public spots for BOTH traders' areas: spots in or next to the shared neighborhood / borough first; when the
 * traders are in different boroughs or counties, convenient midpoint hubs (small total trip and a fair split). The list always
 * mixes spot types (police, library, transit) when they are nearby.
 */
export function suggestSafeSpots(areaA: string, areaB: string, max = 5): SuggestedSpot[] {
  const a = hood(areaA)
  const b = hood(areaB)
  if (!a && !b) return []
  const A = a ?? b!
  const B = b ?? a!
  const sameHood = A.id === B.id
  const sameBorough = A.borough === B.borough
  const scored = SAFE_SPOTS.map((s) => {
    const dA = miles(A.lat, A.lng, s.lat, s.lng)
    const dB = miles(B.lat, B.lng, s.lat, s.lng)
    let score = dA + dB + Math.abs(dA - dB) * 0.6
    if (s.area === A.id) score -= 0.8
    if (s.area === B.id) score -= 0.8
    if (sameHood && s.area === A.id) score -= 0.8
    if (s.borough === A.borough || s.borough === B.borough) score -= sameBorough ? 0.6 : 0.3
    return { s, dA, dB, score }
  }).sort((x, y) => x.score - y.score)
  const picked: typeof scored = []
  const take = (row: (typeof scored)[number] | undefined) => { if (row && !picked.includes(row) && picked.length < max) picked.push(row) }
  // Best of each type first so there is always a choice of police / library / transit, then the next-best overall.
  for (const t of ['police', 'library', 'transit'] as SafeSpotType[]) take(scored.find((r) => r.s.type === t))
  for (const row of scored) take(row)
  picked.sort((x, y) => x.score - y.score)
  return picked.map(({ s, dA, dB }) => {
    const total = dA + dB
    const fit = sameHood
      ? s.area === A.id ? 'In your shared neighborhood' : 'Right next to your shared neighborhood'
      : s.area === A.id || s.area === B.id ? 'In one trader’s own neighborhood'
      : sameBorough ? 'Same-borough midpoint'
      : Math.abs(dA - dB) <= Math.max(1.5, total * 0.35) ? 'Fair midpoint between you' : 'Close to both areas'
    return {
      ...s,
      typeLabel: SAFE_SPOT_TYPE_LABEL[s.type],
      why: SAFE_SPOT_WHY[s.type],
      areaName: areaNameOf(s.area),
      boroughName: boroughName(s.borough),
      milesA: r1(dA),
      milesB: r1(dB),
      fit,
    }
  })
}

/** Public-places only: reject private addresses typed into the custom spot box. */
export function validateCustomSpot(raw: unknown): string {
  const name = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim() : ''
  if (name.length < 3) throw new Error('Name the public place you will meet (at least 3 characters).')
  if (name.length > 80) throw new Error('Keep the place name under 80 characters.')
  if (/\b(my|your|his|her|their)\s+(home|house|apartment|apt|place|crib|room|basement|garage)\b|\bprivate\b|\bat (my|your) /i.test(name)) {
    throw new Error('Pick a public place — a store, plaza, station, library or police lobby — never a home or private spot.')
  }
  return name
}
