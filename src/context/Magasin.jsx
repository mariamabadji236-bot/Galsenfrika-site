import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LIVRAISONS } from '../data/references';
import { api } from '../services/api';
import { ecrire, lire } from '../services/outils';

const Contexte = createContext(null);
export const useMagasin = () => useContext(Contexte);

function useMemoire(cle, defaut, zone) {
  const [v, set] = useState(() => lire(cle, defaut, zone));
  useEffect(() => { ecrire(cle, v, zone); }, [cle, v, zone]);
  return [v, set];
}

export function Magasin({ children }) {
  const [catalogue, setCatalogue] = useState({ produits: [], chargement: true, erreur: null });
  const [panier, setPanier] = useMemoire('panier', []);
  const [favoris, setFavoris] = useMemoire('favoris', []);
  const [acheteur, setAcheteur] = useMemoire('acheteur', null);
  const [vendeur, setVendeur] = useMemoire('vendeur', null);
  const [achat, setAchat] = useMemoire('achat', { infos: null, livraison: 'domicile', numero: null }, 'sessionStorage');
  const [message, setMessage] = useState(null);

  const rechargerCatalogue = useCallback(() => api.produits()
    .then((produits) => setCatalogue({ produits, chargement: false, erreur: null }))
    .catch((e) => setCatalogue({ produits: [], chargement: false, erreur: e.message })), []);
  useEffect(() => { rechargerCatalogue(); }, [rechargerCatalogue]);
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(null), 3200);
    return () => clearTimeout(t);
  }, [message]);

  const valeur = useMemo(() => {
    const lignes = panier
      .map((l) => ({ ...l, produit: catalogue.produits.find((p) => p.id === l.produitId) }))
      .filter((l) => l.produit);
    const sousTotal = lignes.reduce((s, l) => s + l.produit.prix * l.quantite, 0);
    const livraison = LIVRAISONS.find((l) => l.id === achat.livraison) ?? LIVRAISONS[0];
    return {
      ...catalogue, rechargerCatalogue, lignes, sousTotal, livraison, message, annoncer: setMessage,
      nbArticles: lignes.reduce((s, l) => s + l.quantite, 0),
      ajouter(produit, { taille = null, couleur = null } = {}) {
        const cle = [produit.id, taille, couleur].join('|');
        setPanier((p) => (p.some((l) => l.cle === cle)
          ? p.map((l) => (l.cle === cle ? { ...l, quantite: Math.min(l.quantite + 1, 20) } : l))
          : [...p, { cle, produitId: produit.id, taille, couleur, quantite: 1 }]));
        setMessage({ texte: `${produit.nom} : ajouté au panier`, lien: '/panier', action: 'Voir le panier' });
      },
      changerQuantite: (cle, quantite) => setPanier((p) => p.map((l) => (l.cle === cle ? { ...l, quantite: Math.max(1, Math.min(quantite, 20)) } : l))),
      supprimer: (cle) => setPanier((p) => p.filter((l) => l.cle !== cle)),
      viderPanier: () => setPanier([]),
      favoris,
      basculerFavori: (id) => setFavoris((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
      acheteur, setAcheteur, vendeur, setVendeur, achat,
      majAchat: (m) => setAchat((a) => ({ ...a, ...m })),
    };
  }, [catalogue, rechargerCatalogue, panier, favoris, acheteur, vendeur, achat, message, setPanier, setFavoris, setAcheteur, setVendeur, setAchat]);

  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useDonnees(charger, cles = []) {
  const [etat, setEtat] = useState({ donnees: null, chargement: true, erreur: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recharger = useCallback(() => {
    let actif = true;
    charger()
      .then((donnees) => actif && setEtat({ donnees, chargement: false, erreur: null }))
      .catch((e) => actif && setEtat({ donnees: null, chargement: false, erreur: e.message }));
    return () => { actif = false; };
  }, cles);
  useEffect(() => { setEtat((e) => ({ ...e, chargement: true })); return recharger(); }, [recharger]);
  return { ...etat, recharger, setDonnees: (donnees) => setEtat({ donnees, chargement: false, erreur: null }) };
}
