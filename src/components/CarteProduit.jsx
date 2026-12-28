import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';
import { apparait, volerVersPanier } from '../services/animations';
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

/** Bouton + : il devient un réglage « − 1 + », ou propose les tailles s'il faut choisir. */
function Ajout({ produit, carte }) {
  const { ajouter, lignes, changerQuantite, supprimer } = useMagasin();
  const [ouvert, setOuvert] = useState(false);
  const { id, nom, tailles = [], couleurs = [] } = produit;
  const siennes = lignes.filter((l) => l.produitId === id);
  const total = siennes.reduce((s, l) => s + l.quantite, 0);
  const mettre = (options) => { ajouter(produit, options); volerVersPanier(carte.current?.querySelector('.photo')); };

  // Les couleurs se choisissent sur la fiche, où l'on voit les photos.
  if (couleurs.length) return <Link to={`/produit/${id}`} className="ajout" aria-label={`Choisir les options de ${nom}`}><Icone nom="plus" taille={17} /></Link>;
  if (tailles.length) {
    return (
      <>
        <button type="button" className={`ajout ${total ? 'choisi' : ''}`} aria-expanded={ouvert} aria-label={`Choisir la taille de ${nom}${total ? `, ${total} dans le panier` : ''}`} onClick={() => setOuvert((o) => !o)}>
          {total && !ouvert ? <b key={total}>{total}</b> : <Icone nom={ouvert ? 'fermer' : 'plus'} taille={17} />}
        </button>
        {ouvert && (
          <div className="tailles-rapides" role="group" aria-label={`Taille de ${nom}`} onKeyDown={(e) => e.key === 'Escape' && setOuvert(false)}>
            {tailles.map((t) => <button key={t} type="button" aria-label={`Ajouter en taille ${t}`} onClick={() => { mettre({ taille: t }); setOuvert(false); }}>{t}</button>)}
          </div>
        )}
      </>
    );
  }
  const ligne = siennes[0];
  if (!ligne) return <button type="button" className="ajout" aria-label={`Ajouter ${nom} au panier`} onClick={() => mettre()}><Icone nom="plus" taille={17} /></button>;
  return (
    <div className="reglage" role="group" aria-label={`Quantité de ${nom}`}>
      <button type="button" aria-label={ligne.quantite === 1 ? `Retirer ${nom} du panier` : 'Un de moins'} onClick={() => (ligne.quantite === 1 ? supprimer(ligne.cle) : changerQuantite(ligne.cle, ligne.quantite - 1))}><Icone nom="moins" taille={15} /></button>
      <b key={ligne.quantite} aria-live="polite">{ligne.quantite}</b>
      <button type="button" aria-label="Un de plus" disabled={ligne.quantite >= 20} onClick={() => mettre()}><Icone nom="plus" taille={15} /></button>
    </div>
  );
}

export default function CarteProduit({ produit, compacte }) {
  const carte = useRef(null);
  const { id, nom, prix, enStock, tailles = [], boutiqueNom } = produit;
  const plage = tailles.length ? ` · ${tailles[0]}–${tailles.at(-1)}` : '';
  useLayoutEffect(() => apparait(carte.current), []);
  return (
    <article ref={carte} className={`carte-produit ${compacte ? 'compacte' : ''} ${enStock ? '' : 'epuisee'}`}>
      <div className="cadre-photo">
        <Link to={`/produit/${id}`} tabIndex={-1} aria-hidden="true"><Photo src={produit.image} /></Link>
        <span className={`etiquette ${enStock ? 'verte' : 'noire'}`}>{enStock ? 'En stock' : produit.image ? 'Épuisé' : 'Indisponible'}</span>
        <BoutonFavori produit={produit} />
      </div>
      <h3><Link to={`/produit/${id}`}>{nom}</Link></h3>
      <p className="vendeur">{enStock ? `${boutiqueNom}${plage}` : 'Bientôt de retour'}</p>
      <div className="bas-carte">
        <span className="prix">{fcfa(prix)}</span>
        {enStock && <Ajout produit={produit} carte={carte} />}
      </div>
    </article>
  );
}
