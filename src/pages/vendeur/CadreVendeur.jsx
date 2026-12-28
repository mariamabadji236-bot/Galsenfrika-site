import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Annonce from '../../components/Annonce';
import { Logo } from '../../components/Cadre';
import Icone from '../../components/Icone';
import { Retour } from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { api } from '../../services/api';

const LIENS = [['/vendeur', 'Tableau de bord'], ['/vendeur/produits', 'Mes produits'], ['/vendeur/commandes', 'Commandes'], ['/vendeur/ventes', 'Ventes'], ['/vendeur/boutique', 'Ma boutique']];

export default function CadreVendeur() {
  const [ouvert, setOuvert] = useState(false);
  const { setVendeur } = useMagasin();
  const { pathname } = useLocation();
  const aller = useNavigate();
  useEffect(() => setOuvert(false), [pathname]);
  const sortir = async () => { await api.deconnecterVendeur().catch(() => {}); setVendeur(null); aller('/vendre'); };
  return (
    <div className="vendeur-cadre">
      <aside className={`vendeur-menu ${ouvert ? 'ouvert' : ''}`}>
        <div className="vendeur-menu-tete"><div><Logo /><p>Espace vendeur</p></div><button type="button" className="bouton-icone seulement-mobile" aria-label="Fermer le menu" onClick={() => setOuvert(false)}><Icone nom="fermer" /></button></div>
        <nav aria-label="Espace vendeur">{LIENS.map(([vers, nom]) => <NavLink key={vers} to={vers} end={vers === '/vendeur'}>{nom}<Icone nom="droite" taille={18} /></NavLink>)}</nav>
        <div className="vendeur-menu-bas"><button type="button" className="lien-rouge" onClick={sortir}>Se déconnecter</button><Retour vers="/">Retour au site</Retour></div>
      </aside>
      <main id="contenu"><Outlet context={{ ouvrirMenu: () => setOuvert(true) }} /></main>
      <Annonce />
    </div>
  );
}
