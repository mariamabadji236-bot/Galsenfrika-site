import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';
import { apparait, volerVersPanier } from '../services/animations';
import { fcfa } from '../services/outils';
import Icone from './Icone';
import Photo from './Photo';

const COEUR = 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z';

/** Cœur qui se remplit de bas en haut, comme un verre : une vague monte à l'intérieur du contour. */
export function BoutonFavori({ produit, className = 'favori' }) {
  const { favoris, basculerFavori } = useMagasin();
  const actif = favoris.includes(produit.id);
  // Le petit rebond ne joue qu'après un clic, pas à l'affichage d'un favori déjà enregistré.
  const [clique, setClique] = useState(false);
  const masque = useId();
  return (
    <button type="button" className={`${className} ${clique ? 'clique' : ''}`} aria-pressed={actif} aria-label={`${actif ? 'Retirer' : 'Ajouter'} ${produit.nom} ${actif ? 'des' : 'aux'} favoris`} onClick={() => { setClique(true); basculerFavori(produit.id); }}>
      <svg className="coeur" viewBox="3 4 18 18" width="18" height="18" aria-hidden="true">
        <clipPath id={masque}><path d={COEUR} /></clipPath>
        <g clipPath={`url(#${masque})`}>
          <path className="liquide" d="M-12 0q3-1.6 6 0t6 0t6 0t6 0t6 0t6 0t6 0V22H-12Z" />
        </g>
        <path d={COEUR} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** Tailles, prix et bouton d'ajout ; une fois l'article dans le panier, le bouton devient « − 1 + ». */
function Achat({ produit, carte }) {
  const { ajouter, lignes, changerQuantite, supprimer } = useMagasin();
  const [choisie, setChoisie] = useState(null);
  const [demande, setDemande] = useState(false);
  const { id, nom, prix, enStock, tailles = [], couleurs = [] } = produit;
  const siennes = lignes.filter((l) => l.produitId === id);
  const taille = choisie ?? siennes[0]?.taille ?? null;
  const ligne = siennes.find((l) => !tailles.length || l.taille === taille);
  const mettre = () => {
    if (tailles.length && !taille) { setDemande(true); return; }
    ajouter(produit, tailles.length ? { taille } : undefined);
    volerVersPanier(carte.current?.querySelector('.photo'));
  };

  let action;
  if (!enStock) action = <Link to={`/produit/${id}`} className="action-carte discrete" aria-label={`Voir ${nom}`}>Voir l’article</Link>;
  // Les couleurs se choisissent sur la fiche, où l'on voit les photos.
  else if (couleurs.length) action = <Link to={`/produit/${id}`} className="action-carte" aria-label={`Choisir les options de ${nom}`}>Choisir</Link>;
  else if (ligne) {
    action = (
      <div className="reglage" role="group" aria-label={`Quantité de ${nom}${taille ? ` en taille ${taille}` : ''}`}>
        <button type="button" aria-label={ligne.quantite === 1 ? `Retirer ${nom} du panier` : 'Un de moins'} onClick={() => (ligne.quantite === 1 ? supprimer(ligne.cle) : changerQuantite(ligne.cle, ligne.quantite - 1))}><Icone nom="moins" taille={15} /></button>
        <b key={ligne.quantite} aria-live="polite">{ligne.quantite}</b>
        <button type="button" aria-label="Un de plus" disabled={ligne.quantite >= 20} onClick={mettre}><Icone nom="plus" taille={15} /></button>
      </div>
    );
  } else {
    action = (
      <button type="button" className="action-carte" aria-label={tailles.length && !taille && demande ? `Choisir une taille pour ${nom}` : `Ajouter ${nom}${taille ? ` en taille ${taille}` : ''} au panier`} onClick={mettre}>
        {demande && !taille ? 'Taille ?' : `Ajouter${taille ? ` ${taille}` : ''}`}
      </button>
    );
  }

  return (
    <>
      {enStock && tailles.length > 0 && !couleurs.length && (
        <div className={`tailles-carte ${demande && !taille ? 'demandee' : ''} ${demande || taille ? 'ouvertes' : ''}`} role="group" aria-label={`Taille de ${nom}`}>
          {tailles.map((t) => <button key={t} type="button" aria-pressed={taille === t} className={siennes.some((l) => l.taille === t) ? 'au-panier' : ''} aria-label={`Taille ${t}`} onClick={() => setChoisie(t)}>{t}</button>)}
        </div>
      )}
      {(couleurs.length > 0 || !tailles.length) && (
        <p className="taille-unique">{[tailles.length && `${tailles[0]} à ${tailles.at(-1)}`, couleurs.length > 1 ? `${couleurs.length} couleurs` : !tailles.length && 'Taille unique'].filter(Boolean).join(' · ')}</p>
      )}
      <div className="bas-carte">
        <span className="prix">{fcfa(prix)}</span>
        {action}
      </div>
    </>
  );
}

export default function CarteProduit({ produit, compacte }) {
  const carte = useRef(null);
  const { id, nom, enStock, boutiqueNom } = produit;
  useLayoutEffect(() => apparait(carte.current), []);
  return (
    <article ref={carte} className={`carte-produit ${compacte ? 'compacte' : ''} ${enStock ? '' : 'epuisee'}`}>
      <div className="cadre-photo">
        <Link to={`/produit/${id}`} tabIndex={-1} aria-hidden="true"><Photo src={produit.image} /></Link>
        <BoutonFavori produit={produit} />
      </div>
      <div className="corps-carte">
        <div className="tete-carte">
          <span className="atelier">{boutiqueNom}</span>
          <span className="dispo">{enStock ? 'En stock' : produit.image ? 'Épuisé' : 'Indisponible'}</span>
        </div>
        <h3><Link to={`/produit/${id}`}>{nom}</Link></h3>
        <Achat produit={produit} carte={carte} />
      </div>
    </article>
  );
}
