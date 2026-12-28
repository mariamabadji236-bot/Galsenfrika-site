export const fcfa = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')}\u00A0FCFA`;
export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const sansAccent = (t = '') => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const slug = (t) => sansAccent(t).replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const dateCourte = (d) => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const dateHeure = (d) => `${dateCourte(d)} à ${new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;

// Les images du projet sont des chemins relatifs ; celles du serveur ou ajoutées par un vendeur sont complètes.
export const imageUrl = (src) => (!src ? null : /^(https?:|data:|blob:|\/)/.test(src) ? src : import.meta.env.BASE_URL + src);

export const photoLigne = (produit, couleur) => produit?.photosCouleurs?.[couleur] ?? produit?.image;

// Un numéro sénégalais : 9 chiffres commençant par 7, avec ou sans +221.
export const telephoneValide = (t = '') => /^(?:(?:\+|00)?221)?7\d{8}$/.test(t.replace(/[\s.-]/g, ''));
export const telephoneLisible = (t = '') => {
  const n = t.replace(/\D/g, '').replace(/^(00)?221/, '');
  return n.length === 9 ? `+221 ${n.slice(0, 2)} ${n.slice(2, 5)} ${n.slice(5, 7)} ${n.slice(7)}` : t;
};
export const masquer = (t = '') => telephoneLisible(t).replace(/(\+221 \d\d) \d{3} \d\d (\d\d)/, '$1 ••• •• $2');

export function lire(cle, defaut, zone = 'localStorage') {
  try {
    const v = window[zone].getItem(`gsf.${cle}`);
    return v ? JSON.parse(v) : defaut;
  } catch {
    return defaut;
  }
}
export function ecrire(cle, valeur, zone = 'localStorage') {
  try {
    window[zone].setItem(`gsf.${cle}`, JSON.stringify(valeur));
    return true;
  } catch {
    return false;
  }
}
