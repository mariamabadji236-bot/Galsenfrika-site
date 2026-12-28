// Version « réelle » : chaque fonction appelle votre serveur (VITE_API_URL).
// Le contrat attendu (adresses, champs) est décrit dans LISEZMOI.md.
const RACINE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function appel(methode, chemin, corps) {
  const reponse = await fetch(RACINE + chemin, {
    method: methode,
    credentials: 'include', // session gardée dans un cookie HttpOnly posé par le serveur
    headers: corps ? { 'Content-Type': 'application/json' } : undefined,
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const donnees = reponse.status === 204 ? null : await reponse.json().catch(() => null);
  if (!reponse.ok) throw new Error(donnees?.message || 'Le service ne répond pas. Réessayez dans un instant.');
  return donnees;
}
const e = encodeURIComponent;

export const produits = () => appel('GET', '/produits');
export const produit = (id) => appel('GET', `/produits/${e(id)}`);
export const boutiques = () => appel('GET', '/boutiques');
export const boutique = (id) => appel('GET', `/boutiques/${e(id)}`);
export const envoyerMessage = (m) => appel('POST', '/messages', m);

export const connecterAcheteur = (telephone, motDePasse) => appel('POST', '/acheteur/session', { telephone, motDePasse });
export const deconnecterAcheteur = () => appel('DELETE', '/acheteur/session');
export const mesCommandes = () => appel('GET', '/acheteur/commandes');
export const commande = (numero) => appel('GET', `/commandes/${e(numero)}`);

export const creerCommande = (c) => appel('POST', '/commandes', c);
export const lancerPaiement = (numero, p) => appel('POST', `/commandes/${e(numero)}/paiement`, p);
export const confirmerPaiement = (numero, p) => appel('POST', `/commandes/${e(numero)}/paiement/confirmation`, p);
export const annulerPaiement = (numero) => appel('DELETE', `/commandes/${e(numero)}/paiement`);

export const demanderBoutique = (d) => appel('POST', '/vendeur/demandes', d);
export const reponseDemande = () => appel('GET', '/vendeur/demandes/moi');
export const connecterVendeur = (telephone, motDePasse) => appel('POST', '/vendeur/session', { telephone, motDePasse });
export const deconnecterVendeur = () => appel('DELETE', '/vendeur/session');
export const produitsVendeur = () => appel('GET', '/vendeur/produits');
export const enregistrerProduit = (p) => (p.id ? appel('PUT', `/vendeur/produits/${e(p.id)}`, p) : appel('POST', '/vendeur/produits', p));
export const retirerProduit = (id) => appel('DELETE', `/vendeur/produits/${e(id)}`);
export const commandesVendeur = () => appel('GET', '/vendeur/commandes');
export const changerEtat = (numero, etat) => appel('PATCH', `/vendeur/commandes/${e(numero)}`, { etat });
export const ventes = () => appel('GET', '/vendeur/ventes');
export const enregistrerBoutique = (b) => appel('PUT', '/vendeur/boutique', b);
