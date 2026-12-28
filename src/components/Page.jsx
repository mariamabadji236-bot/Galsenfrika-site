import { Link } from 'react-router-dom';
import { BoutonPanier } from './Cadre';
import Icone from './Icone';

export function Retour({ vers, children }) {
  return <Link to={vers} className="retour"><span className="bouton-icone"><Icone nom="gauche" /></span><span>{children}</span></Link>;
}

/** Page intérieure : lien de retour sur ordinateur, barre avec titre court sur mobile. */
export default function Page({ retour, texteRetour, titreCourt, titre, intro, aDroite, className = '', children, menu = '/menu' }) {
  return (
    <>
      <div className="barre-mobile">
        {retour && <Link to={retour} className="bouton-icone" aria-label={texteRetour}><Icone nom="gauche" /></Link>}
        <span className="barre-titre">{titreCourt ?? titre}</span>
        {menu === '/menu' && <BoutonPanier />}
        <Link to={menu} className="bouton-icone" aria-label="Ouvrir le menu"><Icone nom="menu" /></Link>
      </div>
      <div className={`page large ${className}`}>
        {retour && <div className="ligne-retour"><Retour vers={retour}>{texteRetour}</Retour>{aDroite}</div>}
        {titre && <h1 className="titre-page">{titre}</h1>}
        {intro && <p className="intro">{intro}</p>}
        {children}
      </div>
    </>
  );
}

export function Etat({ chargement, erreur, children }) {
  if (erreur) return <div className="vide" role="alert"><p>{erreur}</p></div>;
  if (chargement) return <div className="vide" aria-busy="true"><span className="rond-attente" /><span className="sr">Chargement</span></div>;
  return children;
}

export function Bilan({ type = 'valide', titre, children, large }) {
  return (
    <section className={`carte bilan ${large ? 'bilan-large' : ''}`}>
      <span className={`pastille ${type}`}>{type === 'attente' ? '…' : <Icone nom={type === 'echec' ? 'fermer' : 'valide'} taille={34} />}</span>
      <h1>{titre}</h1>
      {children}
    </section>
  );
}
