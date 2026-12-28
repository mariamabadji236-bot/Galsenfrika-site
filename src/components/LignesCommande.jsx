import { useMagasin } from '../context/Magasin';
import { LIVRAISONS } from '../data/references';
import { fcfa, photoLigne } from '../services/outils';
import Photo from './Photo';

export const optionsLigne = (l, avecVendeur) => [l.taille && `Taille ${l.taille}`, l.couleur, avecVendeur, l.quantite > 1 && `× ${l.quantite}`].filter(Boolean).join(' · ');

export default function LignesCommande({ commande: c, vendeur }) {
  const { produits } = useMagasin();
  const livraison = LIVRAISONS.find((l) => l.id === c.livraison);
  return (
    <div className="lignes">
      {c.lignes.map((l, i) => (
        <div key={i} className="ligne">
          <Photo src={photoLigne(produits.find((p) => p.id === l.produitId), l.couleur)} />
          <div><strong>{l.nom}</strong><small>{optionsLigne(l)}</small></div>
          <span>{fcfa(l.prix * l.quantite)}</span>
        </div>
      ))}
      {!c.partagee && <div className="ligne-total"><span>{livraison.nom}</span><span>{c.fraisLivraison ? fcfa(c.fraisLivraison) : 'Gratuit'}</span></div>}
      <div className="ligne-total grand"><span>{c.partagee ? 'Vos articles' : vendeur ? 'Total payé' : 'Total'}</span><strong>{fcfa(c.total)}</strong></div>
    </div>
  );
}
