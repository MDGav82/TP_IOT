import * as Location from 'expo-location';

// Transforme un résultat de géocodage inverse en adresse lisible
// ex. "16 bis avenue du Maréchal Foch, 95440 Écouen"
export function formaterAdresse(a) {
  if (!a) return null;
  const rue = [a.streetNumber, a.street].filter(Boolean).join(' ') || a.name;
  const ville = [a.postalCode, a.city].filter(Boolean).join(' ');
  return [rue, ville].filter(Boolean).join(', ') || a.formattedAddress || null;
}

// Position actuelle + adresse. À appeler après demanderPermissionPosition().
export async function obtenirLieuActuel() {
  const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const { latitude, longitude } = position.coords;

  // Le géocodage inverse passe par un service réseau : s'il échoue, on garde les coordonnées
  let adresse = null;
  let ville = null;
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude, longitude });
    adresse = formaterAdresse(a);
    ville = a?.city ?? null;
  } catch {
    // pas d'adresse, les coordonnées suffisent
  }

  return {
    latitude,
    longitude,
    adresse: adresse || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    ville,
  };
}
