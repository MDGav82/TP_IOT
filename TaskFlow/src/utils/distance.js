const RAYON_TERRE_M = 6371000;

const enRadians = (degres) => (degres * Math.PI) / 180;

// Formule de Haversine : distance à vol d'oiseau en mètres entre deux points GPS
export function distanceEnMetres(a, b) {
  const dLat = enRadians(b.latitude - a.latitude);
  const dLng = enRadians(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(enRadians(a.latitude)) * Math.cos(enRadians(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * RAYON_TERRE_M * Math.asin(Math.sqrt(h));
}

// 728 -> "728 m" ; 24400 -> "24.4 km"
export function formaterDistance(metres) {
  return metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;
}
