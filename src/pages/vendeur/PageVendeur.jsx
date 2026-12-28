import { Link, useOutletContext } from 'react-router-dom';
import Icone from '../../components/Icone';
import { Retour } from '../../components/Page';

export default function PageVendeur({ retour = '/vendeur', texteRetour = 'Retour au tableau de bord', titreCourt, titre, action, children }) {
  const { ouvrirMenu } = useOutletContext();
  return (
    <>
      <div className="barre-mobile">
        <Link to={retour} className="bouton-icone" aria-label={texteRetour}><Icone nom="gauche" /></Link>
        <span className="barre-titre">{titreCourt ?? titre}</span>
        <button type="button" className="bouton-icone" aria-label="Ouvrir le menu" onClick={ouvrirMenu}><Icone nom="menu" /></button>
      </div>
      <div className="vendeur-page">
        <div className="ligne-retour"><Retour vers={retour}>{texteRetour}</Retour></div>
        {titre && <div className="vendeur-titre"><h1 className="titre-page">{titre}</h1>{action}</div>}
        {children}
      </div>
    </>
  );
}
export const Badge = ({ enStock }) => <span className={`badge ${enStock ? 'vert' : 'rose'}`}>{enStock ? 'En vente' : 'Épuisé'}</span>;
