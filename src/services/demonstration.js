// Version « démonstration » : mêmes fonctions que serveur.js, mais tout reste dans le navigateur.
// Aucun paiement réel, aucun mot de passe enregistré.
import { PRODUITS } from '../data/produits';
import { BOUTIQUES, COMMANDES, DETAILS, LIVREES_AVANT, VUES_BOUTIQUE, VENTES_MENSUELLES } from '../data/demo';
import { ETATS, LIVRAISONS, rangEtat } from '../data/references';
import { ecrire, lire, slug, telephoneLisible } from './outils';

const memoire = {};
const garder = (cle, v) => { memoire[cle] = v; return ecrire(cle, v); };
const reprendre = (cle, defaut) => memoire[cle] ?? lire(cle, defaut);
const attendre = (v) => new Promise((ok) => setTimeout(() => ok(structuredClone(v)), 120));
const erreur = (m) => { throw new Error(m); };

const listeBoutiques = () => {
  const modifs = reprendre('demo.boutiques', {});
  const ajoutees = Object.values(modifs).filter((b) => !BOUTIQUES.some((x) => x.id === b.id));
  return [...BOUTIQUES.map((b) => ({ ...b, ...modifs[b.id] })), ...ajoutees];
};
const listeProduits = () => {
  const modifs = reprendre('demo.produits', {});
  const tous = [...Object.values(modifs).filter((p) => !PRODUITS.some((x) => x.id === p.id)), ...PRODUITS.map((p) => ({ ...DETAILS[p.id], ...p, ...modifs[p.id] }))];
  const noms = Object.fromEntries(listeBoutiques().map((b) => [b.id, b]));
  return tous.filter((p) => !p.retire).map((p) => ({ ...p, boutiqueNom: noms[p.boutique]?.nom ?? '', ville: noms[p.boutique]?.ville ?? '' }));
};
const listeCommandes = () => {
  const modifs = reprendre('demo.commandes', {});
  const ajoutees = Object.values(modifs).filter((c) => !COMMANDES.some((x) => x.numero === c.numero));
  return [...ajoutees, ...COMMANDES.map((c) => modifs[c.numero] ?? c)]
    .map((c) => {
      const sousTotal = c.lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
      const fraisLivraison = LIVRAISONS.find((l) => l.id === c.livraison).prix;
      const etat = ETATS[Math.min(...Object.values(c.etats).map(rangEtat))].id;
      return { ...c, sousTotal, fraisLivraison, total: sousTotal + fraisLivraison, etat, articles: c.lignes.reduce((s, l) => s + l.quantite, 0) };
    })
    .sort((a, b) => b.numero.localeCompare(a.numero));
};
const garderCommande = (c) => garder('demo.commandes', { ...reprendre('demo.commandes', {}), [c.numero]: c });
const trouver = (numero) => listeCommandes().find((c) => c.numero === numero) ?? erreur('Cette commande est introuvable.');
const maBoutique = () => reprendre('demo.vendeur', null) ?? erreur('Connectez-vous à votre boutique.');

// ————— Site
export const produits = () => attendre(listeProduits());
export const produit = async (id) => attendre(listeProduits().find((p) => p.id === id) ?? erreur('Ce produit est introuvable.'));
export const boutiques = () => attendre(listeBoutiques());
export const boutique = async (id) => attendre(listeBoutiques().find((b) => b.id === id) ?? erreur('Cette marque est introuvable.'));
export const envoyerMessage = () => attendre({ ok: true });

// ————— Acheteur
export const connecterAcheteur = (telephone) => attendre({ prenom: 'Awa', nom: 'Diop', telephone: telephoneLisible(telephone), adresse: 'Sacré-Cœur 3, près de la boulangerie', region: 'Dakar', ville: 'Dakar' });
export const deconnecterAcheteur = () => attendre(null);
export const mesCommandes = () => attendre(listeCommandes().filter((c) => c.compte && c.paiement.statut === 'paye'));
export const commande = async (numero) => attendre(trouver(numero));

export async function creerCommande({ client, livraison, lignes }) {
  const catalogue = listeProduits();
  const completes = lignes.map((l) => {
    const p = catalogue.find((x) => x.id === l.produitId);
    if (!p?.enStock) erreur(`« ${p?.nom ?? 'Un article'} » n'est plus disponible. Retirez-le de votre panier.`);
    return { ...l, nom: p.nom, prix: p.prix, boutique: p.boutique };
  });
  const dernier = Math.max(...listeCommandes().map((c) => Number(c.numero.slice(4))));
  const numero = `GSF-${String(dernier + 1).padStart(6, '0')}`;
  garderCommande({
    numero, date: new Date().toISOString(), client, livraison, compte: 'demo', lignes: completes,
    paiement: { statut: 'en-attente' },
    etats: Object.fromEntries(completes.map((l) => [l.boutique, 'recue'])),
  });
  return attendre(trouver(numero));
}
const majPaiement = (numero, paiement) => {
  const { sousTotal, fraisLivraison, total, etat, articles, ...c } = trouver(numero);
  garderCommande({ ...c, paiement: { ...c.paiement, ...paiement } });
  return trouver(numero);
};
export const lancerPaiement = async (numero, { moyen, telephone }) => attendre(majPaiement(numero, { moyen, telephone, statut: 'en-attente' }));
export async function confirmerPaiement(numero, { code } = {}) {
  if (code === '0000') return attendre(majPaiement(numero, { statut: 'echoue' }));
  const reference = `PAY-${Date.now().toString(36).toUpperCase().slice(-8)}`;
  return attendre(majPaiement(numero, { statut: 'paye', reference, date: new Date().toISOString() }));
}
export const annulerPaiement = async (numero) => attendre(majPaiement(numero, { statut: 'annule' }));

// ————— Vendeur
export async function demanderBoutique({ motDePasse, ...d }) {
  garder('demo.demande', { ...d, statut: 'en-attente' });
  return attendre({ statut: 'en-attente' });
}
export async function reponseDemande() {
  const d = reprendre('demo.demande', null) ?? erreur('Aucune demande en cours.');
  const existante = listeBoutiques().find((b) => slug(b.nom) === slug(d.nom));
  const b = existante ?? { id: slug(d.nom), nom: d.nom, initiales: d.nom.split(/\s+/).map((m) => m[0]).join('').slice(0, 2).toUpperCase(), ville: d.ville, specialite: 'Textile', presentation: '', telephone: d.telephone, email: d.email, photos: [] };
  if (!existante) garder('demo.boutiques', { ...reprendre('demo.boutiques', {}), [b.id]: b });
  garder('demo.vendeur', b.id);
  return attendre({ statut: 'validee', boutique: b });
}
export async function connecterVendeur() {
  garder('demo.vendeur', 'maison-teranga');
  return attendre(listeBoutiques()[0]);
}
export const deconnecterVendeur = async () => { delete memoire['demo.vendeur']; ecrire('demo.vendeur', null); return attendre(null); };
export const produitsVendeur = async () => { const id = maBoutique(); return attendre(listeProduits().filter((p) => p.boutique === id)); };
export async function enregistrerProduit(p) {
  const id = p.id ?? `${slug(p.nom)}-${Date.now().toString(36).slice(-4)}`;
  const { boutiqueNom, ville, ...complet } = { ...p, id, boutique: maBoutique() };
  if (!garder('demo.produits', { ...reprendre('demo.produits', {}), [id]: complet })) {
    // La mémoire du navigateur est pleine : le produit reste visible jusqu'à la fermeture de la page.
  }
  return attendre(listeProduits().find((x) => x.id === id));
}
export async function retirerProduit(id) {
  const p = PRODUITS.find((x) => x.id === id) ?? reprendre('demo.produits', {})[id];
  garder('demo.produits', { ...reprendre('demo.produits', {}), [id]: { ...p, retire: true } });
  return attendre(null);
}
// Un vendeur ne voit que ses propres articles, même si la commande en contient d'autres.
export async function commandesVendeur() {
  const id = maBoutique();
  return attendre(listeCommandes()
    .filter((c) => c.paiement.statut === 'paye' && c.etats[id])
    .map((c) => {
      const lignes = c.lignes.filter((l) => l.boutique === id);
      const seul = lignes.length === c.lignes.length;
      const sousTotal = lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
      return { ...c, lignes, sousTotal, partagee: !seul, etat: c.etats[id], articles: lignes.reduce((s, l) => s + l.quantite, 0), total: seul ? c.total : sousTotal };
    }));
}
export async function changerEtat(numero, etat) {
  const { sousTotal, fraisLivraison, total, etat: _, articles, ...c } = trouver(numero);
  garderCommande({ ...c, etats: { ...c.etats, [maBoutique()]: etat } });
  return (await commandesVendeur()).find((x) => x.numero === numero);
}
export async function ventes() {
  const id = maBoutique();
  const livrees = (await commandesVendeur()).filter((c) => c.etat === 'livree');
  const exemple = id === 'maison-teranga';
  const mois = exemple ? [...VENTES_MENSUELLES] : Array(12).fill(0);
  mois[11] += livrees.reduce((s, c) => s + c.sousTotal, 0);
  const compte = {};
  livrees.forEach((c) => c.lignes.forEach((l) => { compte[l.nom] = (compte[l.nom] ?? 0) + l.quantite; }));
  const meilleur = Object.entries(compte).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const maintenant = new Date();
  return attendre({
    duMois: mois[11],
    vues: exemple ? VUES_BOUTIQUE : 0,
    livrees: livrees.length + (exemple ? LIVREES_AVANT : 0),
    meilleur,
    mois: mois.map((montant, i) => ({ mois: new Date(maintenant.getFullYear(), maintenant.getMonth() - 11 + i, 1).toISOString(), montant })),
  });
}
export async function enregistrerBoutique(b) {
  const id = maBoutique();
  garder('demo.boutiques', { ...reprendre('demo.boutiques', {}), [id]: { ...listeBoutiques().find((x) => x.id === id), ...b, id } });
  return attendre(listeBoutiques().find((x) => x.id === id));
}
