import { Link } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';
import { fcfa } from '../services/outils';
import Icone from './Icone';
import Photo from './Photo';

export function BoutonFavori({ produit, className = 'favori' }) {
  const { favoris, basculerFavori } = useMagasin();
  const actif = favoris.includes(produit.id);
  return (
    <button type="button" className={className} aria-pressed={actif} aria-label={`${actif ? 'Retirer' : 'Ajouter'} ${produit.nom} ${actif ? 'des' : 'aux'} favoris`} onClick={() => basculerFavori(produit.id)}>
      <Icone nom="coeur" taille={18} plein={actif} />
    </button>
  );
}

export default function CarteProduit({ produit, compacte }) {
  const { ajouter } = useMagasin();
  const { id, nom, prix, enStock, tailles = [], couleurs = [], boutiqueNom } = produit;
  const plage = tailles.length ? ` · ${tailles[0]}–${tailles.at(-1)}` : '';
  // S'il faut choisir une taille ou une couleur, le + ouvre la fiche au lieu d'ajouter au hasard.
  const choix = tailles.length > 0 || couleurs.length > 0;
  return (
    <article className={`carte-produit ${compacte ? 'compacte' : ''} ${enStock ? '' : 'epuisee'}`}>
      <div className="cadre-photo">
        <Link to={`/produit/${id}`} tabIndex={-1} aria-hidden="true"><Photo src={produit.image} /></Link>
        <span className={`etiquette ${enStock ? 'verte' : 'noire'}`}>{enStock ? 'En stock' : produit.image ? 'Épuisé' : 'Indisponible'}</span>
        <BoutonFavori produit={produit} />
      </div>
      <h3><Link to={`/produit/${id}`}>{nom}</Link></h3>
      <p className="vendeur">{enStock ? `${boutiqueNom}${plage}` : 'Bientôt de retour'}</p>
      <div className="bas-carte">
        <span className="prix">{fcfa(prix)}</span>
        {enStock && (choix
          ? <Link to={`/produit/${id}`} className="ajout" aria-label={`Choisir les options de ${nom}`}><Icone nom="plus" taille={17} /></Link>
          : <button type="button" className="ajout" aria-label={`Ajouter ${nom} au panier`} onClick={() => ajouter(produit)}><Icone nom="plus" taille={17} /></button>)}
      </div>
    </article>
  );
}
