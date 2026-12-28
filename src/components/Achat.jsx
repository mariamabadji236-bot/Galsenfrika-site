import { Link } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';
import { MODE_DEMO } from '../services/api';
import { fcfa, photoLigne } from '../services/outils';
import { optionsLigne } from './LignesCommande';
import Page from './Page';
import Photo from './Photo';

const ETAPES = [['Panier', '/panier'], ['Informations', '/commande/informations'], ['Livraison', '/commande/livraison'], ['Paiement', '/commande/paiement']];

export function Etapes({ active }) {
  return (
    <ol className="etapes" aria-label="Étapes de la commande">
      {ETAPES.map(([nom, vers], i) => (
        <li key={nom} className={i < active ? 'faite' : i === active ? 'active' : ''} aria-current={i === active ? 'step' : undefined}>
          {i < active ? <Link to={vers}><b>{i + 1}</b> {nom}</Link> : <span><b>{i + 1}</b> {nom}</span>}
        </li>
      ))}
    </ol>
  );
}

export function Recapitulatif({ avecLivraison, children }) {
  const { lignes, sousTotal, livraison } = useMagasin();
  return (
    <aside className="carte recap" aria-label="Récapitulatif">
      <h2>Récapitulatif</h2>
      {lignes.map((l) => (
        <div key={l.cle} className="ligne">
          <Photo src={photoLigne(l.produit, l.couleur)} />
          <div><strong>{l.produit.nom}</strong><small>{optionsLigne(l)}</small></div>
          <span>{fcfa(l.produit.prix * l.quantite)}</span>
        </div>
      ))}
      <div className="ligne-total"><span>Sous-total</span><span>{fcfa(sousTotal)}</span></div>
      <div className="ligne-total"><span>Livraison</span><span>{!avecLivraison ? 'À l’étape suivante' : livraison.prix ? fcfa(livraison.prix) : 'Gratuit'}</span></div>
      <div className="ligne-total grand"><span>Total</span><strong>{fcfa(sousTotal + (avecLivraison ? livraison.prix : 0))}</strong></div>
      {children}
    </aside>
  );
}

export function PageAchat({ etape, retour, texteRetour, titre, recap, children }) {
  return (
    <Page retour={retour} texteRetour={texteRetour} titreCourt="Commande" className="page-achat">
      <Etapes active={etape} />
      <h1 className="titre-page">{titre}</h1>
      <div className={recap ? 'achat' : 'achat sans-recap'}>
        <div className="achat-contenu">{children}</div>
        {recap}
      </div>
    </Page>
  );
}

export const NoteDemo = ({ children }) => (MODE_DEMO ? <p className="note-demo">{children}</p> : null);
