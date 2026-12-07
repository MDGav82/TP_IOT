const deuxChiffres = (n) => String(n).padStart(2, '0');

// Date JS -> "YYYY-MM-DD HH:MM:SS" (heure locale), format DATETIME de MySQL
export function versMySQL(date) {
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())} `
    + `${deuxChiffres(date.getHours())}:${deuxChiffres(date.getMinutes())}:00`;
}

// "YYYY-MM-DD HH:MM:SS" -> Date JS (heure locale).
// Découpage manuel : new Date() sur ce format n'est pas fiable selon le moteur JS (Hermes).
export function depuisMySQL(texte) {
  if (!texte) return null;
  const [j, h = '00:00:00'] = String(texte).split(/[ T]/);
  const [annee, mois, jour] = j.split('-').map(Number);
  const [heure, minute, seconde] = h.split(':').map(Number);
  return new Date(annee, mois - 1, jour, heure, minute, seconde || 0);
}

// Date JS -> "06/11/2026 · 10:00"
export function formaterDateHeure(date) {
  if (!date) return '';
  return `${deuxChiffres(date.getDate())}/${deuxChiffres(date.getMonth() + 1)}/${date.getFullYear()}`
    + ` · ${deuxChiffres(date.getHours())}:${deuxChiffres(date.getMinutes())}`;
}
