// Fishing spots across the Philippines.
// Locations are approximate (town / bay level), placed from public geography.
// Bite scores, windows and notes are SAMPLE data for the prototype.
// Marine sanctuaries and no-take parks (e.g. Apo Reef, Tubbataha) are left out on purpose.
import { photos } from "./photos"
import type { Photo } from "./photos"

export type Region = "Luzon" | "Visayas" | "Mindanao"
export type Spot = {
  id: string
  name: string
  province: string
  region: Region
  lat: number
  lng: number
  score: number
  km: number
  kind: ("Shore" | "Boat")[]
  water: "Saltwater" | "Freshwater"
  habitat: string
  note: string
  window: string
  fish: string[]
  photo: Photo
}

/** Fallback location when GPS is off or denied: near Calatagan, Batangas. */
export const HOME = { lat: 13.86, lng: 120.64, label: "Batangas" }

type Row = [id: string, name: string, province: string, region: Region, lat: number, lng: number, water: "S" | "F", kind: "S" | "B" | "SB", habitat: string, fish: string, score: number, photo?: Photo]

// prettier-ignore
const rows: Row[] = [
  // ── Luzon ──
  ["calatagan-point", "Calatagan Point", "Batangas", "Luzon", 13.830, 120.617, "S", "SB", "Rocky point, reef edge", "Talakitok, Lapu-lapu, Mangagat", 86, photos.calatagan],
  ["mangrove-creek", "Mangrove creek mouth", "Batangas", "Luzon", 13.868, 120.643, "S", "S", "Mangrove channel, sand flats", "Apahap, Mangagat", 71, photos.mangrove],
  ["balibago-reef", "Balibago reef drop", "Batangas", "Luzon", 13.940, 120.612, "S", "B", "Reef drop-off, 20–40 m", "Lapu-lapu, Maya-maya", 64, photos.reefBoat],
  ["taal-shore", "Taal Lake east shore", "Batangas", "Luzon", 13.990, 121.060, "F", "S", "Volcanic lake shoreline", "Tawilis, Tilapia", 42, photos.lake],
  // More Taal Lake shore spots (added on request). Pins placed on the outer lakeshore from the OpenStreetMap
  // map, Dec 2026, by town. Volcano Island is left out (permanent danger zone). Fish are the lake's well-known
  // species (Tawilis, Maliputo, Tilapia, Bangus from fish pens), not per-spot catch records.
  // Note: the whole lake is the Taal Volcano Protected Landscape; tawilis has a closed season (check BFAR).
  ["talisay-shore", "Talisay lakeshore (boat landing)", "Batangas", "Luzon", 14.0891, 121.0210, "F", "SB", "North shore, volcanic sand, bangka landing", "Tilapia, Tawilis, Maliputo", 58, photos.lake],
  ["buco-talisay", "Buco shore, Talisay", "Batangas", "Luzon", 14.0845, 120.9869, "F", "S", "North shore cove", "Tilapia, Tawilis, Bangus", 54, photos.lake],
  ["laurel-shore", "Laurel lakeshore", "Batangas", "Luzon", 14.0500, 120.9467, "F", "SB", "West shore, steep drop close in", "Maliputo, Tilapia, Tawilis", 63, photos.lake],
  ["buso-buso", "Buso-buso, Laurel", "Batangas", "Luzon", 14.0201, 120.9555, "F", "SB", "Rocky point, deep water", "Maliputo, Tilapia, Bangus", 66, photos.lake],
  ["banyaga", "Banyaga shore, Agoncillo", "Batangas", "Luzon", 14.0094, 120.9544, "F", "SB", "West shore, fish pens offshore", "Tilapia, Bangus, Maliputo", 61, photos.lake],
  ["bilibinwang", "Bilibinwang shore, Agoncillo", "Batangas", "Luzon", 13.9903, 120.9533, "F", "SB", "West shore facing Volcano Island", "Tilapia, Tawilis, Maliputo", 60, photos.lake],
  ["subic-agoncillo", "Subic Ilaya shore, Agoncillo", "Batangas", "Luzon", 13.9506, 120.9424, "F", "S", "Southwest shore, fish pens", "Tilapia, Bangus, Tawilis", 55, photos.lake],
  ["san-nicolas-shore", "San Nicolas lakeshore", "Batangas", "Luzon", 13.9325, 120.9523, "F", "SB", "Town shore near the Pansipit outflow", "Maliputo, Tilapia, Tawilis", 64, photos.lake],
  ["saimsim", "Saimsim shore, San Nicolas", "Batangas", "Luzon", 13.9110, 120.9815, "F", "S", "South lobe, east-facing shore", "Tilapia, Tawilis", 52, photos.lake],
  ["calumala", "Calumala shore, San Nicolas", "Batangas", "Luzon", 13.8895, 120.9825, "F", "S", "South lobe shore, shallow flats", "Tilapia, Dalag, Tawilis", 50, photos.lake],
  ["taal-lake-south-tip", "South tip shore (Santa Teresita–Alitagtag)", "Batangas", "Luzon", 13.8805, 120.9920, "F", "S", "Shallow southern tip", "Tilapia, Dalag", 47, photos.lake],
  ["cuenca-san-felipe", "San Felipe shore, Cuenca", "Batangas", "Luzon", 13.8930, 121.0203, "F", "S", "South shore, sandy flats", "Tilapia, Tawilis, Bangus", 53, photos.lake],
  ["cuenca-maculot", "Cuenca shore below Mt. Maculot", "Batangas", "Luzon", 13.9378, 121.0379, "F", "SB", "Rocky shore under Mt. Maculot", "Maliputo, Tilapia, Tawilis", 65, photos.lake],
  ["halang-lipa", "Halang shore, Lipa", "Batangas", "Luzon", 13.9506, 121.0764, "F", "S", "East shore cove", "Tilapia, Tawilis", 56, photos.lake],
  ["kinalaglagan", "Kinalaglagan shore, Mataasnakahoy", "Batangas", "Luzon", 13.9966, 121.0841, "F", "SB", "East shore, fish pens offshore", "Tilapia, Bangus, Maliputo", 59, photos.lake],
  ["balete-shore", "Balete lakeshore", "Batangas", "Luzon", 14.0169, 121.0906, "F", "SB", "Northeast shore, town front", "Tilapia, Tawilis, Maliputo", 62, photos.lake],
  ["lipa-point", "San Sebastian–Lipa Point, Balete", "Batangas", "Luzon", 14.0254, 121.0632, "F", "SB", "Headland, deep water off the point", "Maliputo, Tilapia, Bangus", 68, photos.lake],
  ["wawa-tanauan", "Wawa shore, Tanauan", "Batangas", "Luzon", 14.0638, 121.0687, "F", "S", "Northeast cove", "Tilapia, Tawilis", 51, photos.lake],
  ["anilao", "Anilao rocks", "Batangas", "Luzon", 13.760, 120.925, "S", "SB", "Rocky coves, steep drop", "Talakitok, Maya-maya, Bisugo", 74],
  ["nasugbu", "Nasugbu bay", "Batangas", "Luzon", 14.070, 120.630, "S", "S", "Sandy bay, river mouth", "Apahap, Bisugo", 58],
  // Lemery · Taal · Pansipit River (coordinates from OpenStreetMap)
  ["kuta", "Kuta, Pansipit River mouth", "Batangas", "Luzon", 13.8722, 120.9127, "S", "S", "River mouth meets salt water, brackish edge", "Maliputo (talakitok), Apahap, Mangagat, Bisugo", 78, photos.mangrove],
  ["pansipit-mouth", "Off the Pansipit River mouth", "Batangas", "Luzon", 13.8680, 120.9140, "S", "B", "River plume, bay drop-off", "Maliputo (talakitok), Talakitok, Apahap", 74, photos.bangka],
  ["pansipit-town", "Pansipit River, Lemery–Taal bridge", "Batangas", "Luzon", 13.8850, 120.9172, "F", "S", "River, Taal Lake outflow, current", "Maliputo, Tilapia, Tawilis", 63, photos.lake],
  ["pansipit-upper", "Pansipit River, upper reach", "Batangas", "Luzon", 13.9160, 120.9229, "F", "SB", "River bends, fish corrals", "Tilapia, Tawilis, Maliputo", 52, photos.lake],
  ["anak-dagat", "Anak-Dagat shore, Lemery", "Batangas", "Luzon", 13.8823, 120.9083, "S", "S", "Sandy bay front, river plume", "Bisugo, Talakitok, Apahap", 58],
  // Added on request. Pins placed on the shoreline from the OpenStreetMap map (village centroids:
  // Nonong Casto 13.8967, 120.8910 · Salong, Calaca 13.9206, 120.8165 · Santa Rita Aplaya 13.7697, 121.0294).
  // Fish are typical Balayan / Batangas Bay shore species (same as nearby rows), not from a source.
  ["nonong-casto", "Nonong Casto shore, Lemery", "Batangas", "Luzon", 13.8941, 120.8928, "S", "S", "Sandy bay front, Balayan Bay", "Bisugo, Talakitok, Apahap", 61],
  ["calaca-port", "Calaca port shore (Salong)", "Batangas", "Luzon", 13.9165, 120.8228, "S", "SB", "Shore beside the Salong jetty, deep water off the pier", "Talakitok, Bisugo, Mangagat", 66],
  // More Lemery & Taal shore spots (added on request). Pins placed on the shoreline / creek mouths from the
  // OpenStreetMap map, Dec 2026. Fish are typical Balayan Bay shore species (as in nearby rows), not from a source.
  ["sinisian-shore", "Sinisian shore, Lemery", "Batangas", "Luzon", 13.9088, 120.8546, "S", "S", "Sandy-pebble shore, Balayan Bay", "Bisugo, Talakitok, Apahap", 57],
  ["mataas-na-bayan-creek", "Mataas na Bayan creek mouth, Lemery", "Batangas", "Luzon", 13.9045, 120.8689, "S", "S", "Creek mouth, brackish edge", "Apahap, Mangagat, Bisugo", 64],
  ["balanga-beach", "Balanga beach, Lemery", "Batangas", "Luzon", 13.9026, 120.8773, "S", "S", "Sandy bay front", "Bisugo, Talakitok", 56],
  ["matingain-creek", "Matingain Creek mouth, Lemery", "Batangas", "Luzon", 13.8998, 120.8840, "S", "S", "Creek mouth meets bay", "Apahap, Mangagat, Talakitok", 67],
  ["butong-beach", "Butong beach, Taal", "Batangas", "Luzon", 13.8640, 120.9140, "S", "SB", "Sandy beach, Butong Creek nearby", "Bisugo, Talakitok, Apahap", 62],
  ["san-luis-river-mouth", "San Luis River mouth (Taal–San Luis)", "Batangas", "Luzon", 13.8562, 120.9146, "S", "S", "River mouth, brackish plume", "Maliputo (talakitok), Apahap, Mangagat", 69],
  ["santa-rita-aplaya","Santa Rita Aplaya shore, Batangas City", "Batangas", "Luzon", 13.7691, 121.0300, "S", "S", "Pebble-sand shore, Batangas Bay", "Talakitok, Bisugo, Apahap", 59],
  ["lemery-bay", "Balayan Bay off Lemery", "Batangas", "Luzon", 13.8700, 120.8900, "S", "B", "Open bay, 10–40 m", "Talakitok, Tulingan, Bisugo", 66],
  ["verde-island", "Verde Island Passage", "Batangas", "Luzon", 13.555, 121.070, "S", "B", "Strong-current channel", "Tanigue, Talakitok, Tulingan", 81],
  ["laguna-de-bay", "Laguna de Bay", "Laguna", "Luzon", 14.380, 121.250, "F", "SB", "Shallow lake, fish pens", "Kanduli, Dalag, Tilapia", 55],
  ["caliraya", "Caliraya Lake", "Laguna", "Luzon", 14.300, 121.520, "F", "SB", "Reservoir, drowned timber", "Largemouth bass, Tilapia", 68],
  ["subic-bay", "Subic Bay", "Zambales", "Luzon", 14.800, 120.270, "S", "B", "Deep bay, wrecks", "Talakitok, Barracuda, Maya-maya", 77],
  ["pundaquit", "Pundaquit coast", "Zambales", "Luzon", 14.900, 120.050, "S", "SB", "Islands, surf beach", "Talakitok, Tanigue", 63],
  ["hundred-islands", "Hundred Islands", "Pangasinan", "Luzon", 16.200, 119.980, "S", "B", "Limestone islets", "Lapu-lapu, Bisugo", 60],
  ["bolinao", "Bolinao reef flats", "Pangasinan", "Luzon", 16.390, 119.890, "S", "S", "Reef flats, channels", "Talakitok, Danggit", 57],
  ["pagudpud", "Pagudpud coast", "Ilocos Norte", "Luzon", 18.560, 120.790, "S", "S", "Rocky headlands", "Talakitok, Tanigue", 66],
  ["aparri", "Cagayan River mouth", "Cagayan", "Luzon", 18.360, 121.640, "S", "SB", "Big river mouth", "Apahap, Ludong, Mangagat", 72],
  ["magat-dam", "Magat Reservoir", "Isabela", "Luzon", 16.820, 121.450, "F", "B", "Large reservoir", "Tilapia, Carp", 52],
  ["pantabangan", "Pantabangan Lake", "Nueva Ecija", "Luzon", 15.810, 121.140, "F", "SB", "Reservoir, rocky banks", "Largemouth bass, Tilapia", 61],
  ["baler", "Baler bay", "Aurora", "Luzon", 15.760, 121.570, "S", "SB", "Open Pacific coast", "Talakitok, Tanigue, Lamadang", 69],
  ["dingalan", "Dingalan coast", "Aurora", "Luzon", 15.390, 121.400, "S", "S", "Cliffs, deep water close in", "Talakitok, Maya-maya", 62],
  ["polillo", "Polillo islands", "Quezon", "Luzon", 14.720, 121.940, "S", "B", "Island reefs", "Lapu-lapu, Talakitok", 75],
  ["pagbilao", "Pagbilao Grande", "Quezon", "Luzon", 13.960, 121.700, "S", "SB", "Mangroves, bay islands", "Apahap, Mangagat", 59],
  ["caramoan", "Caramoan islands", "Camarines Sur", "Luzon", 13.770, 123.860, "S", "B", "Limestone islands", "Talakitok, Lapu-lapu", 79],
  ["lake-buhi", "Lake Buhi", "Camarines Sur", "Luzon", 13.440, 123.520, "F", "S", "Crater lake", "Tilapia, Carp", 40],
  ["donsol", "Donsol coast", "Sorsogon", "Luzon", 12.910, 123.600, "S", "B", "Plankton-rich bay", "Tanigue, Tulingan", 54],
  ["batanes", "Basco coast", "Batanes", "Luzon", 20.450, 121.970, "S", "SB", "Wild rocky shore", "Dibang (flying fish), Lapu-lapu", 70],
  ["puerto-galera", "Puerto Galera", "Oriental Mindoro", "Luzon", 13.510, 120.950, "S", "B", "Sheltered bays, channel", "Talakitok, Tanigue", 73],
  ["coron", "Coron outer reefs", "Palawan", "Luzon", 11.990, 120.200, "S", "B", "Reefs, wrecks", "Lapu-lapu, Talakitok", 84],
  ["el-nido", "El Nido outer bay", "Palawan", "Luzon", 11.190, 119.400, "S", "B", "Karst islands, reef edge", "Talakitok, Tanigue, Lapu-lapu", 83],
  ["honda-bay", "Honda Bay", "Palawan", "Luzon", 9.880, 118.780, "S", "B", "Shallow islands, flats", "Bisugo, Talakitok", 67],
  ["balabac", "Balabac islands", "Palawan", "Luzon", 7.980, 117.060, "S", "B", "Remote reefs", "Talakitok, Lapu-lapu, Tanigue", 88],
  ["romblon", "Romblon coast", "Romblon", "Luzon", 12.580, 122.270, "S", "SB", "Marble cliffs, deep water", "Maya-maya, Talakitok", 65],
  ["marinduque", "Gasan islands", "Marinduque", "Luzon", 13.320, 121.850, "S", "B", "Tres Reyes islets", "Lapu-lapu, Bisugo", 58],
  ["ticao-pass", "Ticao Pass", "Masbate", "Luzon", 12.500, 123.700, "S", "B", "Deep current pass", "Tanigue, Tulingan, Lamadang", 76],
  // ── Visayas ──
  ["malapascua", "Malapascua", "Cebu", "Visayas", 11.330, 124.115, "S", "B", "Sea mount, drop-offs", "Tanigue, Talakitok", 74],
  ["bantayan", "Bantayan island", "Cebu", "Visayas", 11.170, 123.720, "S", "SB", "Shallow banks", "Bisugo, Danggit", 56],
  ["moalboal", "Moalboal wall", "Cebu", "Visayas", 9.950, 123.390, "S", "B", "Reef wall (outside sanctuary)", "Talakitok, Tulingan", 69],
  ["panglao", "Panglao coast", "Bohol", "Visayas", 9.570, 123.770, "S", "B", "Reef edge, deep blue", "Tanigue, Lamadang", 71],
  ["anda", "Anda coast", "Bohol", "Visayas", 9.740, 124.570, "S", "S", "Rocky points, coves", "Talakitok, Mangagat", 63],
  ["siquijor", "Siquijor west coast", "Siquijor", "Visayas", 9.200, 123.510, "S", "SB", "Reef flats, drop-off", "Talakitok, Bisugo", 60],
  ["sipalay", "Sipalay bays", "Negros Occidental", "Visayas", 9.750, 122.400, "S", "SB", "Coves, islets", "Lapu-lapu, Talakitok", 66],
  ["guimaras", "Guimaras Strait", "Guimaras", "Visayas", 10.580, 122.630, "S", "B", "Strait, island points", "Tanigue, Bisugo", 61],
  ["gigantes", "Islas de Gigantes", "Iloilo", "Visayas", 11.600, 123.330, "S", "B", "Rocky islands", "Lapu-lapu, Talakitok", 78],
  ["cuatro-islas", "Cuatro Islas", "Leyte", "Visayas", 10.480, 124.700, "S", "B", "Four-island reef group", "Talakitok, Lapu-lapu", 72],
  ["biliran", "Biliran coast", "Biliran", "Visayas", 11.580, 124.470, "S", "SB", "Volcanic coast", "Talakitok, Maya-maya", 59],
  ["calicoan", "Calicoan island", "Eastern Samar", "Visayas", 11.000, 125.800, "S", "SB", "Pacific reef break", "Talakitok, Lamadang", 80],
  // ── Mindanao ──
  ["siargao", "Siargao (General Luna)", "Surigao del Norte", "Mindanao", 9.850, 126.150, "S", "SB", "Reef passes, mangroves", "Talakitok, Mangagat, Lamadang", 85],
  ["bucas-grande", "Bucas Grande", "Surigao del Norte", "Mindanao", 9.650, 125.950, "S", "B", "Lagoons, islets", "Mangagat, Apahap", 68],
  ["dinagat", "Dinagat islands", "Dinagat Islands", "Mindanao", 10.150, 125.600, "S", "B", "Remote island reefs", "Lapu-lapu, Talakitok", 76],
  ["lake-mainit", "Lake Mainit", "Surigao del Norte", "Mindanao", 9.420, 125.530, "F", "SB", "Deep lake", "Tilapia, Pidjanga (goby), Carp", 50],
  ["camiguin", "Camiguin coast", "Camiguin", "Mindanao", 9.170, 124.720, "S", "B", "Volcanic drop-offs", "Tanigue, Tulingan", 67],
  ["lake-lanao", "Lake Lanao", "Lanao del Sur", "Mindanao", 7.900, 124.250, "F", "B", "Large highland lake", "Tilapia, Carp", 45],
  ["samal", "Samal island (Davao Gulf)", "Davao del Norte", "Mindanao", 7.100, 125.720, "S", "B", "Deep gulf", "Tanigue, Tulingan, Yellowfin tuna", 79],
  ["pujada-bay", "Pujada Bay", "Davao Oriental", "Mindanao", 6.920, 126.250, "S", "B", "Sheltered Pacific bay", "Talakitok, Lamadang", 73],
  ["sarangani-bay", "Sarangani Bay", "Sarangani", "Mindanao", 6.050, 125.150, "S", "B", "Deep bay, tuna grounds", "Yellowfin tuna, Tulingan", 87],
  ["lake-sebu", "Lake Sebu", "South Cotabato", "Mindanao", 6.210, 124.700, "F", "SB", "Highland lake", "Tilapia", 48],
  ["santa-cruz", "Santa Cruz islands", "Zamboanga City", "Mindanao", 6.870, 122.060, "S", "B", "Island reefs", "Lapu-lapu, Bisugo", 62],
  ["tawi-tawi", "Bongao (Tawi-Tawi)", "Tawi-Tawi", "Mindanao", 5.030, 119.770, "S", "B", "Remote reefs", "Talakitok, Tanigue, Lapu-lapu", 82],
  // ── Luzon · researched from public web sources (Dec 2026); scores are sample ──
  // source: https://en.wikipedia.org/wiki/Lumot_Lake , https://fishbrain.com/fishing-waters/X79lPqz7/lumot-reservoir , https://fishbrain.com/fishing-waters/GfED9ZXS/macagba-river , https://www.puertoparrot.com/articles/fishing-the-philippines-5-l-m , https://www.puertoparrot.com/articles/fishing-the-philippines-10-t-z
  ["lumot-lake", "Lumot Lake (Lumot Reservoir)", "Laguna", "Luzon", 14.2506, 121.5508, "F", "SB", "Upland reservoir linked to Caliraya; drowned timber, coves · best Nov–Feb (angler blog); another source says Mar–May is best; bass caught year-round", "Largemouth bass, Dalag", 75],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-7-s-s , https://www.philstar.com/sports/2026/07/05/2540014/invasive-ornamental-fish-threatens-laguna-lakes-ecosystem-study , https://en.wikipedia.org/wiki/Sampaloc_Lake
  ["sampaloc-lake-san-pablo", "Sampaloc Lake", "Laguna", "Luzon", 14.0790, 121.3300, "F", "S", "Crater lake beside San Pablo city proper, fishpens along edges", "Dalag, Flowerhorn", 56],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-7-s-s , https://www.beautyofthephilippines.com/alligator-lake , https://en.wikipedia.org/wiki/Tadlac_Lake
  ["tadlac-lake", "Tadlac Lake (Alligator Lake)", "Laguna", "Luzon", 14.1825, 121.2064, "F", "S", "Small volcanic maar lake, Los Baños", "Ayungin", 75],
  // source: https://newsinfo.inquirer.net/791422/dirty-manila-bay-tell-it-to-these-weekend-fishermen
  ["manila-bay-halang-breakwater", "Manila Bay 'Halang' breakwater (off Roxas Blvd)", "Metro Manila", "Luzon", 14.5650, 120.9550, "S", "B", "~400 m rock breakwater ~1.8 nm offshore; reached by hired banca from Manila Yacht Club area", "Mamali, Lapu-lapu, Banak, Alakaak, Maya-maya", 50],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-8-s-t , https://www.puertoparrot.com/articles/fishing-the-philippines-9-t-t
  ["navotas-manila-bay", "Navotas (Manila Bay)", "Metro Manila", "Luzon", 14.6500, 120.9250, "S", "B", "Northern Manila Bay; hire boats in Navotas and chase surface boils", "Mamali, Talakitok, Bidbid, Buan-buan", 72],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-5-l-m , https://www.puertoparrot.com/articles/fishing-the-philippines-9-t-t , https://fishbrain.com/fishing-waters/YnD88GWl/sigayan-bay , https://fishbrain.com/fishing-waters/_rRZzWgM/garbang-river
  ["laiya-sigayan-bay", "Laiya reefs / Sigayan Bay, San Juan", "Batangas", "Luzon", 13.6600, 121.4000, "S", "B", "Fringing reefs and buoys off Laiya; trolling and bottom fishing · best Lamadang (dorado) late Nov–Feb", "Lamadang, Talakitok, Torpedo scad, Katambak, Lapu-lapu, Maya-maya", 56],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-6-n-r
  ["corregidor-island", "Corregidor Island (Navy Pier)", "Cavite", "Luzon", 14.3880, 120.5750, "S", "SB", "Island piers at mouth of Manila Bay; bankas for trolling around the island", "Balo, Bugaong, Talakitok", 76],
  // source: https://thecartopangler.blogspot.com/2013/04/el-puerto-azul.html , https://www.puertoparrot.com/articles/fishing-the-philippines-6-n-r
  ["puerto-azul-ternate", "Puerto Azul, Ternate", "Cavite", "Luzon", 14.2830, 120.6150, "S", "SB", "Rocky shore, cliffs and pier", "Mamali, Barracuda, Lapu-lapu, Pampano", 54],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-10-t-z , https://hibikifishing.blogspot.com/2015/04/shore-stick-baiting-for-gt.html
  ["masinloc-zambales", "Masinloc coast", "Zambales", "Luzon", 15.5400, 119.9300, "S", "SB", "West Philippine Sea coast, reefs and deep drop-offs", "Dogtooth tuna, Maya-maya", 80],
  // source: https://www.philstar.com/sports/2002/05/02/159360/getting-high-high-seas , https://www.tatlerasia.com/lifestyle/sports/fishing-spots-from-metro-manila
  ["san-vicente-santa-ana", "San Vicente, Santa Ana", "Cagayan", "Luzon", 18.5000, 122.1500, "S", "B", "Offshore bluewater at Luzon's NE tip (Escarpada Point, Baua Point); PGFF tournament venue · best Summer months; Nov–Jan seas usually too rough", "Lamadang, Sailfish, Blue marlin, Dogtooth tuna, Tambakol, Maya-maya", 74],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-2-c-e , https://en.wikipedia.org/wiki/Bustos_Dam
  ["bustos-dam", "Bustos Dam reservoir (Angat River)", "Bulacan", "Luzon", 14.9580, 120.9600, "F", "S", "River impoundment above the afterbay dam (no fishing on the dam apron)", "Carp, Rohu, Tilapia", 51],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-7-s-s , https://www.realjourneytravels.com/places/aulo-dam/
  ["aulo-dam", "Aulo Dam reservoir", "Nueva Ecija", "Luzon", 15.5143, 121.1163, "F", "S", "Small irrigation reservoir, Palayan City", "Toman", 54],
  // source: https://fishbrain.com/fishing-waters/ceitIzR9/liputan-river
  ["liputan-river", "Liputan River", "Bulacan", "Luzon", 14.7333, 120.9330, "S", "S", "Brackish tidal river near Manila Bay fishponds", "Bangus, Apahap, Tilapia, Buan-buan", 56],
  // source: https://fishbrain.com/fishing-waters/d8b8CSIM/santo-nino-river
  ["santo-nino-river-bulacan", "Santo Niño River", "Bulacan", "Luzon", 14.8610, 120.7680, "S", "S", "Brackish delta river among fishponds", "Buan-buan, Tilapia, Dalag", 72],
  // source: https://fishbrain.com/fishing-waters/ik4K9o2D/agno-river
  ["agno-river-lower", "Agno River (lower reaches)", "Pangasinan", "Luzon", 16.0343, 120.2020, "S", "S", "Lower river / estuary near Lingayen Gulf", "Tilapia, Mangagat", 74],
  // source: https://fishingstorebataan.blogspot.com/2025/11/best-fishing-spots-in-bataan-and-nearby.html
  ["limay-bataan", "Limay coast", "Bataan", "Luzon", 14.5600, 120.6100, "S", "SB", "Manila Bay shore near industrial ports (fish permitted zones only)", "Talakitok, Maya-maya, Barracuda, Bidbid, Lapis, Lapu-lapu", 50],
  // source: https://fishingstorebataan.blogspot.com/2025/11/best-fishing-spots-in-bataan-and-nearby.html
  ["mariveles-pier", "Mariveles Pier", "Bataan", "Luzon", 14.4300, 120.4950, "S", "S", "Harbor pier, popular at night", "Mackerel, Talakitok, Barracuda", 79],
  // source: https://fishingstorebataan.blogspot.com/2025/11/best-fishing-spots-in-bataan-and-nearby.html
  ["morong-beach-bataan", "Morong beach area", "Bataan", "Luzon", 14.6800, 120.2550, "S", "S", "West Bataan beach and nearshore reef", "Reef fish, small pelagics", 46],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-8-s-t , https://www.puertoparrot.com/articles/fishing-the-philippines-2-c-e
  ["pasig-river-esplanade", "Pasig River (Binondo/Escolta esplanade)", "Metro Manila", "Luzon", 14.5965, 120.9790, "S", "S", "Urban tidal river walls and esplanade", "Tilapia, Bighead carp, Knifefish, Kanduli", 59],
  // source: https://fishbrain.com/fishing-waters/dy36TCUp/taguig-river
  ["taguig-river", "Taguig River", "Metro Manila", "Luzon", 14.5101, 121.0880, "F", "S", "Urban river draining to Laguna de Bay", "Tilapia, Dalag, Martiniko, Kanduli", 52],
  // source: https://fishbrain.com/fishing-waters/LP5h7afV/port-silanguin
  ["port-silanguin", "Port Silanguin, San Antonio", "Zambales", "Luzon", 14.7724, 120.1140, "S", "B", "Sheltered cove and reefs south of Pundaquit", "Maya-maya, Lapu-lapu", 62],
  // source: https://fishbrain.com/fishing-waters/DL4M9FLx/sangley-point-naval-station
  ["sangley-point", "Sangley Point", "Cavite", "Luzon", 14.4833, 120.9000, "S", "S", "Manila Bay point off Cavite City", "Talakitok", 58],
  // source: https://fishbrain.com/fishing-waters/kTm-Fh37/basicao-bay
  ["basicao-bay-pio-duran", "Basicao Bay, Pio Duran", "Albay", "Luzon", 13.0389, 123.4060, "S", "SB", "Bay and reefs on Burias Pass", "Katambak, Maya-maya, Lapu-lapu", 53],
  // source: https://fishbrain.com/fishing-waters/v6mKq0jR/legaspi-port
  ["legazpi-port", "Legazpi Port", "Albay", "Luzon", 13.1470, 123.7580, "S", "S", "Harbor on Albay Gulf", "Barracuda", 58],
  // source: https://12go.asia/en/post/7243/mindoro-to-become-prime-tuna-sport-fishing-destination , https://palawandailynews.com/regional-news/occidental-mindoro-town-emerges-as-new-tuna-capital/
  ["mindoro-strait-san-jose", "Mindoro Strait off San Jose", "Occidental Mindoro", "Luzon", 12.3400, 121.0200, "S", "B", "Offshore tuna grounds; Philippine Tuna Biggest Catch Challenge venue", "Tambakol", 65],
  // source: https://www.sunstar.com.ph/baguio/local-news/eshel-ni-tilapia-highlights-ambuklaos-festival , https://mb.com.ph/2026/03/16/benguet-village-showcases-bountiful-tilapia-harvest-in-festival , https://en.wikipedia.org/wiki/Ambuklao_Dam
  ["ambuklao-reservoir", "Ambuklao Dam reservoir", "Benguet", "Luzon", 16.4650, 120.7470, "F", "S", "Mountain reservoir, Bokod; fish outside cages free to catch · best October Tilapia Festival fish-catching contest", "Tilapia", 76],
  // source: https://fishingbooker.com/charters/view/52438
  ["roxas-palawan-offshore", "Roxas offshore grounds", "Palawan", "Luzon", 10.3300, 119.4000, "S", "B", "Offshore reefs and deep structure, 130-400 m (slow-pitch and fast jigging) · best April-October", "Amberjack, Lapu-lapu (Brown-marbled grouper), Green jobfish, Maya-maya (Crimson snapper), Talakitok (Giant and Bluefin trevally), Tambakol (Dogtooth tuna), Yellowfin tuna", 45],
  // source: https://www.fishangler.com/fishing-waters/ph/palawan/iwahig-river/36476723
  ["iwahig-river-puerto-princesa", "Iwahig River mouth, Puerto Princesa", "Palawan", "Luzon", 9.7265, 118.6572, "S", "S", "Mangrove river estuary", "Lapu-lapu (Brown-marbled grouper)", 56],
  // source: https://www.fishangler.com/fishing-waters/ph/palawan/malinao-river/36476721
  ["malinao-river-narra", "Malinao River, Narra", "Palawan", "Luzon", 9.2447, 118.3764, "S", "S", "River mouth and estuary", "Talakitok (Giant trevally)", 53],
  // source: https://fishbrain.com/fishing-waters/iwpIIkjF/birong-river
  ["birong-river-palawan", "Birong River", "Palawan", "Luzon", 9.4641, 118.2000, "S", "S", "West-coast river mouth", "Talakitok (Giant trevally)", 49],
  // source: https://www.fishangler.com/fishing-waters/ph/palawan/iwahig-river/36480100
  ["quezon-palawan-estuary", "Quezon west-coast estuary", "Palawan", "Luzon", 9.2750, 118.0839, "S", "S", "River mouth facing the South China Sea", "Talakitok (Bigeye trevally), Blacktip shark", 57],
  // ── Visayas · researched from public web sources (Dec 2026); scores are sample ──
  // source: https://www.philstar.com/the-freeman/cebu-lifestyle/2016/05/14/1583412/sport-fishing , https://www.puertoparrot.com/articles/fishing-the-philippines-9-t-t
  ["mandaue-bridge-park", "Mandaue Bridge Park (under Marcelo Fernan Bridge)", "Cebu", "Visayas", 10.3247, 123.9690, "S", "S", "Mactan Channel bridge pilings and seawall", "Lapu-lapu, Mangagat, Katambak, Talakitok, Barracuda, Igat", 78],
  // source: https://www.philstar.com/the-freeman/cebu-lifestyle/2016/05/14/1583412/sport-fishing , https://primer.com.ph/blog/?p=42812
  ["naga-city-baywalk", "Naga City Baywalk", "Cebu", "Visayas", 10.2085, 123.7600, "S", "S", "Public baywalk seawall on Bohol Strait side", "Balo, Bugaong, Talakitok, Mangagat", 79],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-1-a-b
  ["green-lagoon-compostela", "Green Lagoon Park, Compostela", "Cebu", "Visayas", 10.4631, 124.0165, "S", "S", "Coastal resort jetties and beach", "Barracuda, Bugaong, Katambak", 54],
  // source: https://www.puertoparrot.com/articles/fishing-the-philippines-1-a-b , https://fishbrain.com/fishing-waters/dIuKZtPs/cebu-harbor
  ["cebu-city-waterfront-pasil", "Cebu City waterfront (Pasil–Carbon / Cebu Harbor)", "Cebu", "Visayas", 10.2895, 123.8950, "S", "S", "Urban harbor and seawall", "Barracuda, Bulan-bulan, Espada", 68],
  // source: https://fishbrain.com/fishing-waters/-98BQq_V/cansaga-bay
  ["cansaga-bay", "Cansaga Bay", "Cebu", "Visayas", 10.3416, 123.9790, "S", "S", "Sheltered mangrove-fringed bay", "Barracuda, Balo", 55],
  // source: https://philstar.com/cebu-sports/2024/12/08/2405854/inaugural-panagsogod-fishing-tourney-huge-success
  ["sogod-cebu", "Sogod port and offshore, northern Cebu", "Cebu", "Visayas", 10.7472, 124.0045, "S", "SB", "Port shoreline casting; offshore jigging grounds (Camotes Sea)", "Lapu-lapu, Balo, Mangagat, Suno, Malaguno, Barracuda, Lamadang", 62],
  // source: https://philstar.com/cebu-sports/2023/05/21/2267827/tabogon-town-hosts-first-fishing-and-4x4-tourney
  ["tabogon-cebu", "Tabogon offshore grounds", "Cebu", "Visayas", 10.9399, 124.0277, "S", "B", "Banca jigging grounds off northeast Cebu", "Talakitok, Pomfret, Barracuda, Lapu-lapu, Ruby snapper, Igat", 70],
  // source: https://www.veltra.com/jp/asia/philippines/cebu/a/200429 , https://www.philstar.com/the-freeman/cebu-sports/2024/05/16/2355527/all-set-4th-boaters-unlimited-fishing-tourney
  ["mactan-offshore-jigging", "Mactan east offshore & Caubian jigging grounds", "Cebu", "Visayas", 10.2900, 124.0600, "S", "B", "Steep drop-off (100–400 m) east of Mactan toward Olango and Caubian", "Talakitok, Lapu-lapu, Tanigue, Barracuda, Amberjack, Dogtooth tuna", 53],
  // source: https://fishbrain.com/fishing-waters/htRTtxgA/liloan-river
  ["liloan-santander", "Liloan, Santander (southern tip of Cebu)", "Cebu", "Visayas", 9.4225, 123.3086, "S", "S", "Channel coast facing Tañon Strait mouth", "Talakitok, Gulyasan", 80],
  // source: https://fishbrain.com/fishing-waters/lWD7NJUY/manduyong-river
  ["manduyong-river", "Manduyong River", "Cebu", "Visayas", 9.8950, 123.3980, "F", "S", "Lowland river, southwest Cebu", "Bangus, Tilapia", 67],
  // source: https://fishbrain.com/fishing-waters/VSQrD5qC/daquit-river
  ["daquit-river", "Daquit River", "Cebu", "Visayas", 10.1091, 123.5190, "F", "S", "Lowland river / mangrove creek, west Cebu", "Mangagat, Hito, Tilapia", 55],
  // source: https://tourcamotes.com/?p=1294 , https://www.phtourguide.com/?p=1666
  ["lake-danao-camotes", "Lake Danao, Camotes (San Francisco)", "Cebu", "Visayas", 10.6753, 124.3399, "F", "SB", "Large freshwater lake; park with rental outriggers", "Tilapia", 58],
  // source: https://boholislandnews.com/2024/01/23/bfar-nia-release-150k-tilapia-fingerlings-in-malinao-dam/
  ["malinao-dam", "Malinao Dam, Pilar", "Bohol", "Visayas", 9.8300, 124.3117, "F", "S", "Irrigation reservoir stocked with tilapia", "Tilapia", 72],
  // source: https://www.bohol-philippines.com/bayongan-dam.html
  ["bayongan-dam", "Bayongan Dam reservoir, San Miguel", "Bohol", "Visayas", 9.9543, 124.3508, "F", "S", "Reservoir with tilapia fishery", "Tilapia", 50],
  // source: https://fishbrain.com/fishing-waters/CspIA42y/tanguhay-river
  ["tanguhay-river", "Tanguhay River", "Bohol", "Visayas", 9.7583, 124.4820, "F", "S", "Lowland river, northeast Bohol", "Hito, Carp", 56],
  // source: https://technewstravel.blogspot.com/2026/05/midnight-fishing-adventure-at-sibulan.html
  ["sibulan-port", "Port of Sibulan", "Negros Oriental", "Visayas", 9.3614, 123.2852, "S", "S", "Port jetty, deep water close in; night lure fishing", "Talakitok, Barracuda, Scad", 74],
  // source: https://technewstravel.blogspot.com/2026/05/giant-trevally-caught-at-dumaguete.html
  ["dumaguete-rizal-boulevard", "Rizal Boulevard, Dumaguete", "Negros Oriental", "Visayas", 9.3072, 123.3105, "S", "S", "Seawall promenade with deep water alongside; night fishing", "Talakitok, Barracuda", 47],
  // source: http://www.ironwulf.net/2012/10/lake-balanan-lake-borne-from-earthquake.html
  ["lake-balanan", "Lake Balanan, Siaton", "Negros Oriental", "Visayas", 9.1377, 122.9986, "F", "S", "Earthquake-formed upland lake", "Tilapia", 53],
  // source: https://retiringtothephilippines.com/catfish-hunter/ , https://www.puertoparrot.com/articles/fishing-the-philippines-1-a-b
  ["bacolod-baywalk", "Bacolod Baywalk pier", "Negros Occidental", "Visayas", 10.6725, 122.9385, "S", "S", "Reclamation seawall and pier; night bait fishing", "Lagaw, Apahap", 70],
  // source: https://retiringtothephilippines.com/catfish-hunter/
  ["silay-offshore", "Off Silay City", "Negros Occidental", "Visayas", 10.8000, 122.9400, "S", "B", "Nearshore Guimaras Strait waters by hired banca", "Mackerel, Barracuda", 73],
  // source: https://fishbrain.com/fishing-waters/sSewHtQr/bago-river
  ["bago-river", "Bago River", "Negros Occidental", "Visayas", 10.5497, 122.8310, "F", "S", "Large lowland river", "Bugaong, Tilapia", 58],
  // source: https://www.sunstar.com.ph/bacolod/local-news/7-kg-tuna-caught-in-2nd-vamos-fishing-tilt , https://www.sunstar.com.ph/bacolod/lifestyle/24-enthusiasts-joined-san-carlos-citys-fishing-tournament
  ["san-carlos-sipaway", "San Carlos City marina & Sipaway Island waters", "Negros Occidental", "Visayas", 10.4650, 123.4230, "S", "SB", "Boulevard/marina casting; jigging off Sipaway Island (Tañon Strait)", "Tambakol, Tanigue, Balo, Mangagat, Bugaong, Barracuda", 68],
  // source: https://mb.com.ph/2022/7/24/27-kilo-fish-caught-on-iloilo-river , https://www.gmanetwork.com/news/lifestyle/content/1009465/24-kilo-asian-sea-bass-caught-in-iloilo-river/story/ , https://www.dailyguardian.com.ph/blog/another-monster-catch-in-iloilo-river , https://fishbrain.com/fishing-waters/TxgFWe-e/iloilo-river
  ["iloilo-river", "Iloilo River (Esplanade / Muelle Loney)", "Iloilo", "Visayas", 10.6972, 122.5650, "S", "S", "Brackish tidal river/estuary with esplanade banks", "Apahap, Bulan-bulan, Tilapia", 51],
  // source: https://www.dasiatravels.com/tour-package/boracay-fishing-adventure-tour-package , https://www.boracayislandnews.com/?p=91545
  ["boracay-bolabog", "Boracay (Bolabog side) offshore", "Aklan", "Visayas", 11.9680, 121.9320, "S", "B", "Banca fishing around Boracay and nearby islets", "Lapu-lapu, Tuna, Barracuda, Malasugi", 68],
  // source: https://mb.com.ph/2024/4/29/leyte-town-holds-offshore-jigging-tournament
  ["kalanggaman-island-palompon", "Kalanggaman Island offshore, Palompon", "Leyte", "Visayas", 11.1146, 124.2508, "S", "B", "Offshore jigging outside the island's buoyed zone", "Barracuda, Mangagat, Snake mackerel", 67],
  // source: https://ani.seafdec.org.ph/handle/20.500.12174/817 , https://www.traveldojo.com/lake-danao-national-park/
  ["lake-danao-ormoc", "Lake Danao, Ormoc", "Leyte", "Visayas", 11.0712, 124.6960, "F", "SB", "Upland guitar-shaped lake in a natural park", "Tilapia", 66],
  // ── Mindanao · researched from public web sources (Dec 2026); scores are sample ──
  // source: https://www.philstar.com/lifestyle/travel-and-tourism/2017/04/23/1687916/reeling-big-one
  ["pilar-siargao", "Pilar (Siargao east coast)", "Surigao del Norte", "Mindanao", 9.8639, 126.1008, "S", "B", "Reef-fringed Pacific coast and offshore deep water; Siargao International Game Fishing Tournament venue · best April-October", "Lip-lipan (Sailfish), Marlin, Yellowfin tuna, Wahoo, Dorado, Talakitok, Tanigue", 75],
  // source: https://mindanews.com/feature/2021/01/catching-a-dogtooth-tuna/ , https://www.fishangler.com/fishing-waters/ph/surigao-strait/7993696 , https://fishbrain.com/fishing-waters/FXfBN27U/port-surigao
  ["surigao-city-strait", "Surigao City coast / Surigao Strait", "Surigao del Norte", "Mindanao", 9.7900, 125.5000, "S", "SB", "Port and coastal waters dropping to 150 m+ deep jigging grounds", "Tambakol (Dogtooth tuna), Blue marlin, Lapu-lapu, Barracuda, Talakitok", 66],
  // source: https://fishbrain.com/fishing-waters/1AXjuk1D/tago-river
  ["tago-river-mouth", "Tago River mouth", "Surigao del Sur", "Mindanao", 9.0158, 126.2410, "S", "S", "River estuary on the Pacific coast", "Talakitok (White trevally), Mamali (Threadfin), Banak (Mullet), Mangagat (Mangrove snapper)", 66],
  // source: https://www.fishangler.com/fishing-waters/ph/surigao-del-sur/cantilan-river/36476117
  ["cantilan-river", "Cantilan River", "Surigao del Sur", "Mindanao", 9.3154, 125.9848, "S", "S", "Tidal river and estuary", "Mangagat (Mangrove red snapper)", 51],
  // source: https://www.sunstar.com.ph/more-articles/fishing-a-new-sporting-hobby-in-cagayan-de-oro
  ["cagayan-de-oro-river", "Cagayan de Oro River (Kauswagan-Puntod Bridge to Taguanao)", "Misamis Oriental", "Mindanao", 8.4870, 124.6440, "F", "S", "City river; bridge and upstream bank fishing", "Carp", 66],
  // source: https://mindanews.com/top-stories/2021/05/iligan-angler-wins-misors-game-fishing-tournament/ , https://www.mindanews.com/top-stories/2021/05/anglers-face-tough-start-in-misor-fishing-tourney/
  ["talisayan-sugbongcogon-offshore", "Talisayan-Sugbongcogon offshore", "Misamis Oriental", "Mindanao", 8.9950, 124.8800, "S", "B", "Offshore deep-water jigging grounds (Big Catch tournament)", "Tambakol (Dogtooth tuna), Ruby snapper, Espada (Cutlassfish), Pomfret", 67],
  // source: https://mindanews.com/top-stories/2020/01/fishing-tourney-winner-impressed-by-lanao-norte-towns-marine-environment/ , https://www.fishangler.com/fishing-waters/ph/iligan-bay/35157553
  ["linamon-iligan-bay", "Linamon / Iligan Bay", "Lanao del Norte", "Mindanao", 8.2000, 124.1500, "S", "SB", "Coral-fringed coast and offshore waters of Iligan Bay", "Barla (Black scabbardfish), Barracuda, Bugaong (Jarbua terapon), Mangagat", 76],
  // source: https://fishbrain.com/fishing-waters/c_CUF_u1/gingoog-river
  ["gingoog-river", "Gingoog River", "Misamis Oriental", "Mindanao", 8.8333, 125.1170, "F", "S", "Lowland river", "Dalag", 57],
  // source: https://fishbrain.com/fishing-waters/w7IggWzd/dapitan-river
  ["dapitan-river", "Dapitan River mouth", "Zamboanga del Norte", "Mindanao", 8.6648, 123.4200, "S", "S", "River mouth on Dapitan Bay", "Talakitok (White and Bigeye trevally)", 60],
  // source: https://mb.com.ph/2025/12/22/shorecasting-tilt-highlights-pasko-fiesta-2025-in-davao-city
  ["lizada-toril-shore", "Lizada shoreline, Toril", "Davao del Sur", "Mindanao", 7.0010, 125.4760, "S", "S", "Davao Gulf beach; shorecasting tournament site", "Liplipan, Mamsa (Trevally)", 46],
  // source: https://fishbrain.com/fishing-waters/eIHuMLA4/panacan-river
  ["panacan-davao-city", "Panacan coast, Davao City", "Davao del Sur", "Mindanao", 7.1569, 125.6600, "S", "S", "River mouth and nearshore Davao Gulf", "Dory snapper, Katambak (Emperor), Pugita (Octopus)", 74],
  // source: https://fishbrain.com/fishing-waters/1fTLhIMd/digos-river
  ["digos-river-mouth", "Digos River mouth", "Davao del Sur", "Mindanao", 6.7408, 125.3820, "S", "S", "River mouth and sandy Davao Gulf shore", "Bugaong (Jarbua terapon), Asohos (Sand sillago)", 73],
  // source: https://fishbrain.com/fishing-waters/Hb3gfz-S/cuabo-bay
  ["cuabo-bay", "Cuabo Bay", "Davao Oriental", "Mindanao", 6.8596, 126.0220, "S", "S", "Small bay on the east shore of Davao Gulf", "Bulan-bulan (Tarpon), Talakitok (Bigeye trevally), Pusit (Squid)", 75],
  // source: https://www.fishangler.com/fishing-waters/ph/philippine-sea/7975019
  ["governor-generoso-offshore", "Governor Generoso / Cape San Agustin offshore", "Davao Oriental", "Mindanao", 6.4680, 126.5753, "S", "B", "Offshore Philippine Sea reefs and drop-offs", "Talakitok (Giant, Bigeye and Bluefin trevally), Maya-maya (Red snapper), Lapu-lapu (Honeycomb grouper)", 54],
  // source: https://sites.google.com/view/wanderhushph/destinations/mindanao/lake-leonard/7-activities , https://en.wikipedia.org/wiki/Lake_Leonard
  ["lake-leonard", "Lake Leonard", "Davao de Oro", "Mindanao", 7.3947, 126.0600, "F", "S", "Crater lake (ecotourism park)", "Tilapia", 53],
  // source: https://www.fao.org/4/W8514E/W8514E23.htm , https://philstar.com/business/agriculture/2002/10/06/178763/region-10-fisherfolk-look-forward-bountiful-harvests , https://en.wikipedia.org/wiki/Pulangi_Dam
  ["pulangi-reservoir", "Pulangi IV Reservoir (Maramag)", "Bukidnon", "Mindanao", 7.7864, 125.0236, "F", "SB", "Hydroelectric reservoir on the Pulangi River", "Tilapia", 50],
  // source: https://en.wikipedia.org/wiki/Lake_Dapao , https://www.fao.org/4/W8514E/W8514E23.htm
  ["lake-dapao", "Lake Dapao", "Lanao del Sur", "Mindanao", 7.7903, 124.0503, "F", "SB", "Deep upland lake", "Dalag, Tilapia, Carp, Biya (Goby), Hito", 55],
  // source: https://en.wikipedia.org/wiki/Lake_Buluan , https://tribune.net.ph/2024/12/27/tilapia-fisherman-in-lake-buluan
  ["lake-buluan", "Lake Buluan", "Sultan Kudarat / Maguindanao del Sur", "Mindanao", 6.6406, 124.8250, "F", "SB", "Shallow lowland lake with fishpens", "Tilapia, Dalag, Hito, Carp, Bangus, Gourami", 49],
  // source: https://newsinfo.inquirer.net/1001269/is-harasses-marsh-fishermen , https://en.wikipedia.org/wiki/Liguasan_Marsh
  ["liguasan-marsh", "Liguasan Marsh", "Maguindanao / Cotabato", "Mindanao", 6.9667, 124.6167, "F", "B", "Vast freshwater marsh and river channels", "Dalag, Hito, Carp, Tilapia", 80],
  // source: https://www.southcotabatonews.com/2015/03/lake-holon-crown-jewel-of-south-re-opens.html , https://en.wikipedia.org/wiki/Lake_Holon
  ["lake-holon", "Lake Holon", "South Cotabato", "Mindanao", 6.1133, 124.8917, "F", "S", "Mountain crater lake (closed to visitors periodically)", "Tilapia", 58],
]

const windows = ["5:40–7:30 AM", "5:10–7:00 AM", "4:30–6:15 PM", "6:00–8:00 AM", "3:50–5:40 PM", "5:20–6:50 AM"]
const notes = ["Tide rising", "High tide 6:52 AM", "Slack tide 11:20 AM", "Low tide 1:05 PM", "Wind picking up", "Calm water", "Current running"]

export function kmBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const roundKm = (km: number) => (km < 10 ? Math.round(km * 10) / 10 : Math.round(km))

function fallbackPhoto(water: "S" | "F", kind: Row[7], habitat: string, i: number): Photo {
  if (water === "F") return photos.lake
  if (/mangrove|lagoon/i.test(habitat)) return photos.mangrove
  if (kind === "B") return [photos.bangka, photos.reefBoat][i % 2]
  return [photos.calatagan, photos.reefRocks, photos.dawnCast][i % 3]
}

export const spots: Spot[] = rows.map(([id, name, province, region, lat, lng, w, k, habitat, fish, score, photo], i) => {
  const km = kmBetween(HOME, { lat, lng })
  return {
    id,
    name,
    province,
    region,
    lat,
    lng,
    score,
    km: roundKm(km),
    water: w === "S" ? "Saltwater" : "Freshwater",
    kind: k === "SB" ? ["Shore", "Boat"] : k === "S" ? ["Shore"] : ["Boat"],
    habitat,
    fish: fish.split(", "),
    window: windows[i % windows.length],
    note: id === "calatagan-point" ? "Tide rising" : notes[i % notes.length],
    photo: photo ?? fallbackPhoto(w, k, habitat, i),
  }
})

export const regions: Region[] = ["Luzon", "Visayas", "Mindanao"]


/** Same spots, with `km` measured from the given point. */
export function spotsFrom(from: { lat: number; lng: number }): Spot[] {
  return spots.map((s) => ({ ...s, km: roundKm(kmBetween(from, s)) }))
}

/** Spots near a point: everything within `radiusKm`, or at least the closest `min`. */
export function nearbySpots(list: Spot[], radiusKm = 80, min = 5): Spot[] {
  const byDistance = [...list].sort((a, b) => a.km - b.km)
  const inside = byDistance.filter((s) => s.km <= radiusKm)
  return inside.length >= min ? inside : byDistance.slice(0, min)
}
