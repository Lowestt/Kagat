// Town centres from OpenStreetMap (Nominatim). Used to browse spots around a town.
export type Town = { name: string; province: string; lat: number; lng: number }

export const TOWN_RADIUS_KM = 25

export const towns: Town[] = [
  { name: "Lemery", province: "Batangas", lat: 13.8834, lng: 120.9138 },
  { name: "Taal", province: "Batangas", lat: 13.8801, lng: 120.9239 },
  { name: "Agoncillo", province: "Batangas", lat: 13.9345, lng: 120.9286 },
  { name: "San Nicolas", province: "Batangas", lat: 13.9299, lng: 120.9521 },
  { name: "Calaca", province: "Batangas", lat: 13.9338, lng: 120.814 },
  { name: "Balayan", province: "Batangas", lat: 13.9382, lng: 120.7295 },
  { name: "Calatagan", province: "Batangas", lat: 13.833, lng: 120.6326 },
  { name: "Lian", province: "Batangas", lat: 14.037, lng: 120.6527 },
  { name: "Nasugbu", province: "Batangas", lat: 14.0733, lng: 120.6327 },
  { name: "Mabini", province: "Batangas", lat: 13.7481, lng: 120.9408 },
  { name: "Batangas City", province: "Batangas", lat: 13.7553, lng: 121.0591 },
  { name: "Bauan", province: "Batangas", lat: 13.7899, lng: 121.0078 },
  { name: "San Luis", province: "Batangas", lat: 13.8549, lng: 120.9162 },
  { name: "San Juan", province: "Batangas", lat: 13.826, lng: 121.3964 },
  { name: "Lobo", province: "Batangas", lat: 13.6475, lng: 121.2102 },
  { name: "Tingloy", province: "Batangas", lat: 13.6608, lng: 120.8713 },
  { name: "Talisay", province: "Batangas", lat: 14.0937, lng: 121.0206 },
  { name: "Laurel", province: "Batangas", lat: 14.0505, lng: 120.9333 },
  { name: "Tanauan", province: "Batangas", lat: 14.0852, lng: 121.1528 },
  { name: "Lipa", province: "Batangas", lat: 13.9414, lng: 121.1643 },
  { name: "Cuenca", province: "Batangas", lat: 13.9007, lng: 121.0501 },
  { name: "Puerto Galera", province: "Oriental Mindoro", lat: 13.5017, lng: 120.9543 },
  { name: "Subic", province: "Zambales", lat: 14.8775, lng: 120.2345 },
  { name: "San Antonio", province: "Zambales", lat: 14.9488, lng: 120.0889 },
  { name: "Baler", province: "Aurora", lat: 15.7591, lng: 121.5627 },
  { name: "Dingalan", province: "Aurora", lat: 15.3894, lng: 121.3927 },
  { name: "Bolinao", province: "Pangasinan", lat: 16.3887, lng: 119.8932 },
  { name: "Alaminos", province: "Pangasinan", lat: 16.1554, lng: 119.9792 },
  { name: "Pagudpud", province: "Ilocos Norte", lat: 18.5591, lng: 120.787 },
  { name: "Aparri", province: "Cagayan", lat: 18.3574, lng: 121.6375 },
  { name: "Coron", province: "Palawan", lat: 11.9986, lng: 120.2052 },
  { name: "El Nido", province: "Palawan", lat: 11.18, lng: 119.3905 },
  { name: "Puerto Princesa", province: "Palawan", lat: 9.7805, lng: 118.7301 },
  { name: "Caramoan", province: "Camarines Sur", lat: 13.7681, lng: 123.8625 },
  { name: "Donsol", province: "Sorsogon", lat: 12.9077, lng: 123.5986 },
  { name: "Moalboal", province: "Cebu", lat: 9.9372, lng: 123.3922 },
  { name: "Santa Fe", province: "Cebu", lat: 11.1538, lng: 123.8069 },
  { name: "Daanbantayan", province: "Cebu", lat: 11.2504, lng: 123.9991 },
  { name: "Panglao", province: "Bohol", lat: 9.5792, lng: 123.7453 },
  { name: "Anda", province: "Bohol", lat: 9.7441, lng: 124.5754 },
  { name: "Sipalay", province: "Negros Occidental", lat: 9.7491, lng: 122.4041 },
  { name: "General Luna", province: "Surigao del Norte", lat: 9.7826, lng: 126.1564 },
  { name: "Mati", province: "Davao Oriental", lat: 6.9522, lng: 126.2167 },
  { name: "Glan", province: "Sarangani", lat: 5.8227, lng: 125.2049 },
  { name: "Bongao", province: "Tawi-Tawi", lat: 5.029, lng: 119.7713 },
  { name: "Zamboanga City", province: "Zamboanga del Sur", lat: 6.9014, lng: 122.0821 },
  { name: "Lake Sebu", province: "South Cotabato", lat: 6.226, lng: 124.7123 },
  { name: "Bay", province: "Laguna", lat: 14.181, lng: 121.2848 },
  { name: "Cavinti", province: "Laguna", lat: 14.2454, lng: 121.507 },
]

export function findTowns(q: string, limit = 4) {
  const t = q.trim().toLowerCase()
  if (t.length < 2) return []
  return towns
    .filter((x) => x.name.toLowerCase().startsWith(t) || x.name.toLowerCase().includes(` ${t}`) || (t.length >= 3 && x.name.toLowerCase().includes(t)))
    .slice(0, limit)
}
