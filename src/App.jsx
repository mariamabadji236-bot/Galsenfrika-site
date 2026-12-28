import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Cadre from './components/Cadre';
import { useMagasin } from './context/Magasin';
import Accueil from './pages/acheteur/Accueil';
import Catalogue from './pages/acheteur/Catalogue';
import { Categories, Categorie } from './pages/acheteur/Categories';
import Produit from './pages/acheteur/Produit';
import { Marques, Marque } from './pages/acheteur/Marques';
import { APropos, Conditions, Contact, Introuvable, Menu } from './pages/acheteur/Infos';
import { Commande, Compte, Connexion, Favoris } from './pages/acheteur/Compte';
import Panier from './pages/commande/Panier';
import { Informations, Livraison } from './pages/commande/Etapes';
import { Carte, ChoixPaiement, Echec, MobileMoney, OrangeMoney, Wave } from './pages/commande/Paiement';
import { Merci, Recu } from './pages/commande/Fin';
import { ConnexionVendeur, CreerBoutique, Demande, Vendre } from './pages/vendeur/Inscription';
import CadreVendeur from './pages/vendeur/CadreVendeur';
import Tableau from './pages/vendeur/Tableau';
import { MesProduits, FormulaireProduit, ProduitPublie } from './pages/vendeur/Produits';
import Commandes from './pages/vendeur/Commandes';
import { MaBoutique, Ventes } from './pages/vendeur/Boutique';

function HautDePage() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}
function VendeurSeulement({ children }) {
  const { vendeur } = useMagasin();
  return vendeur ? children : <Navigate to="/vendre" replace />;
}

export default function App() {
  return (
    <>
      <HautDePage />
      <Routes>
        <Route element={<Cadre />}>
          <Route index element={<Accueil />} />
          <Route path="catalogue" element={<Catalogue />} />
          <Route path="categories" element={<Categories />} />
          <Route path="categories/:id" element={<Categorie />} />
          <Route path="produit/:id" element={<Produit />} />
          <Route path="marques" element={<Marques />} />
          <Route path="marques/:id" element={<Marque />} />
          <Route path="favoris" element={<Favoris />} />
          <Route path="menu" element={<Menu />} />
          <Route path="a-propos" element={<APropos />} />
          <Route path="contact" element={<Contact />} />
          <Route path="conditions" element={<Conditions />} />
          <Route path="connexion" element={<Connexion />} />
          <Route path="compte" element={<Compte />} />
          <Route path="compte/commandes/:numero" element={<Commande />} />
          <Route path="panier" element={<Panier />} />
          <Route path="commande">
            <Route index element={<Navigate to="/commande/informations" replace />} />
            <Route path="informations" element={<Informations />} />
            <Route path="livraison" element={<Livraison />} />
            <Route path="paiement" element={<ChoixPaiement />} />
            <Route path="paiement/mobile" element={<MobileMoney />} />
            <Route path="paiement/carte" element={<Carte />} />
            <Route path="paiement/wave/:numero" element={<Wave />} />
            <Route path="paiement/orange-money/:numero" element={<OrangeMoney />} />
            <Route path="paiement/echec/:numero" element={<Echec />} />
            <Route path="recu/:numero" element={<Recu />} />
            <Route path="merci/:numero" element={<Merci />} />
          </Route>
          <Route path="vendre" element={<Vendre />} />
          <Route path="vendre/creer" element={<CreerBoutique />} />
          <Route path="vendre/demande" element={<Demande />} />
          <Route path="vendre/connexion" element={<ConnexionVendeur />} />
          <Route path="*" element={<Introuvable />} />
        </Route>
        <Route path="vendeur" element={<VendeurSeulement><CadreVendeur /></VendeurSeulement>}>
          <Route index element={<Tableau />} />
          <Route path="produits" element={<MesProduits />} />
          <Route path="produits/nouveau" element={<FormulaireProduit key="nouveau" />} />
          <Route path="produits/:id" element={<FormulaireProduit />} />
          <Route path="produits/:id/publie" element={<ProduitPublie />} />
          <Route path="commandes" element={<Commandes />} />
          <Route path="commandes/:numero" element={<Commandes />} />
          <Route path="ventes" element={<Ventes />} />
          <Route path="boutique" element={<MaBoutique />} />
        </Route>
      </Routes>
    </>
  );
}
