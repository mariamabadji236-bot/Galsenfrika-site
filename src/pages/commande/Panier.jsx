import { Link, useNavigate } from 'react-router-dom';
import { PageAchat, Recapitulatif } from '../../components/Achat';
import Icone from '../../components/Icone';
import Page, { Etat } from '../../components/Page';
import Photo from '../../components/Photo';
import { useMagasin } from '../../context/Magasin';
import { fcfa, photoLigne } from '../../services/outils';

export default function Panier() {
  const { lignes, chargement, erreur, changerQuantite, supprimer, acheteur } = useMagasin();
  const aller = useNavigate();
  if (!lignes.length) {
    return (
      <Page retour="/catalogue" texteRetour="Retour au catalogue" titreCourt="Mon panier" titre="Mon panier">
        <Etat chargement={chargement} erreur={erreur}>
          <div className="carte vide"><span className="pastille attente"><Icone nom="panier" taille={30} /></span><h2>Votre panier est vide</h2><p>Découvrez le catalogue et ajoutez vos articles préférés.</p><Link to="/catalogue" className="bouton rouge">Découvrir le catalogue</Link></div>
        </Etat>
      </Page>
    );
  }
  const indisponible = lignes.some((l) => !l.produit.enStock);
  return (
    <PageAchat etape={0} retour="/catalogue" texteRetour="Continuer mes achats" titre="Mon panier" recap={(
      <Recapitulatif><button type="button" className="bouton rouge plein" disabled={indisponible} onClick={() => aller(acheteur ? '/commande/informations' : '/commande')}>Valider la commande</button></Recapitulatif>
    )}>
      <div className="carte panier">
        {lignes.map((l) => (
          <div key={l.cle} className="article">
            <Link to={`/produit/${l.produitId}`}><Photo src={photoLigne(l.produit, l.couleur)} /></Link>
            <div className="article-infos">
              <strong><Link to={`/produit/${l.produitId}`}>{l.produit.nom}</Link></strong>
              <small>{[l.taille && `Taille ${l.taille}`, l.couleur, l.produit.boutiqueNom].filter(Boolean).join(' · ')}</small>
              {!l.produit.enStock && <small className="erreur">Ce produit n’est plus disponible. Supprimez-le pour continuer.</small>}
              <button type="button" className="lien-rouge" onClick={() => supprimer(l.cle)} aria-label={`Supprimer ${l.produit.nom}`}>Supprimer</button>
            </div>
            <div className="quantite">
              <button type="button" aria-label={`Moins de ${l.produit.nom}`} disabled={l.quantite === 1} onClick={() => changerQuantite(l.cle, l.quantite - 1)}><Icone nom="moins" taille={16} /></button>
              <span aria-live="polite">{l.quantite}</span>
              <button type="button" aria-label={`Plus de ${l.produit.nom}`} onClick={() => changerQuantite(l.cle, l.quantite + 1)}><Icone nom="plus" taille={16} /></button>
            </div>
            <span className="article-prix">{fcfa(l.produit.prix * l.quantite)}</span>
          </div>
        ))}
      </div>
    </PageAchat>
  );
}
