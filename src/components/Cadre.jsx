import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';
import Icone from './Icone';
import Annonce from './Annonce';

export function Logo({ clair }) {
  return (
    <Link to="/" className="logo" aria-label="GALSENFRIKA, accueil">
      <img src={`${import.meta.env.BASE_URL}images/${clair ? 'logo-clair' : 'logo'}.png`} alt="GALSENFRIKA" width="118" height="43" />
    </Link>
  );
}
export function BoutonPanier() {
  const { nbArticles } = useMagasin();
  return (
    <Link to="/panier" className="bouton-icone" data-panier aria-label={`Panier, ${nbArticles} article${nbArticles > 1 ? 's' : ''}`}>
      <Icone nom="panier" />
      {nbArticles > 0 && <span key={nbArticles} className="compteur">{nbArticles}</span>}
    </Link>
  );
}

function EnTete({ accueil, grand }) {
  const { vendeur } = useMagasin();
  // Sur l'accueil, la barre est transparente par-dessus la vidéo tant qu'on est tout en haut.
  const [enHaut, setEnHaut] = useState(() => window.scrollY < 10);
  useEffect(() => {
    const suivre = () => setEnHaut(window.scrollY < 10);
    suivre();
    window.addEventListener('scroll', suivre, { passive: true });
    return () => window.removeEventListener('scroll', suivre);
  }, [accueil]);
  const transparente = accueil && enHaut;
  return (
    <header className={`en-tete ${accueil ? 'en-tete-accueil' : ''} ${grand ? '' : 'en-tete-interieur'} ${transparente ? 'en-tete-transparent' : ''}`}>
      <div className={accueil ? 'large-accueil' : 'large'}>
        <Logo clair={transparente} />
        <nav className="navigation" aria-label="Navigation principale">
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
          <NavLink to="/marques">Marques locales</NavLink>
          <NavLink to={vendeur ? '/vendeur' : '/vendre'}>Espace vendeur</NavLink>
        </nav>
        <div className="actions-tete">
          <Link to="/catalogue?chercher" className="bouton-icone" aria-label="Rechercher"><Icone nom="recherche" /></Link>
          <BoutonPanier />
          <Link to="/compte" className="bouton rouge petit seulement-ordi"><Icone nom="compte" taille={18} /> Mon compte</Link>
          <Link to="/menu" className="bouton-icone seulement-mobile" aria-label="Ouvrir le menu"><Icone nom="menu" /></Link>
        </div>
      </div>
    </header>
  );
}

export default function Cadre() {
  const { pathname } = useLocation();
  const accueil = pathname === '/';
  return (
    <div className="cadre">
      <a className="aller-contenu" href="#contenu" onClick={(e) => { e.preventDefault(); document.getElementById('contenu')?.focus(); }}>Aller au contenu</a>
      <EnTete accueil={accueil} grand={accueil || pathname === '/catalogue'} />
      <main id="contenu" tabIndex={-1}><Outlet /></main>
      <footer className={accueil ? 'pied sombre' : 'pied'}>
        <div className={accueil ? 'large-accueil' : 'large'}>
          {accueil && <strong>GALSENFRIKA</strong>}
          <nav aria-label="Informations">
            <Link to="/a-propos">À propos</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/conditions">Conditions de vente et de livraison</Link>
          </nav>
          {!accueil && <span className="copie">© {new Date().getFullYear()} GALSENFRIKA</span>}
        </div>
      </footer>
      <Annonce />
    </div>
  );
}
