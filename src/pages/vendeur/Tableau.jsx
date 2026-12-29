import { Link } from 'react-router-dom';
import DiagrammeVentes from '../../components/DiagrammeVentes';
import { Etat } from '../../components/Page';
import Photo from '../../components/Photo';
import { useDonnees, useMagasin } from '../../context/Magasin';
import { api } from '../../services/api';
import { fcfa } from '../../services/outils';
import { LigneCommande } from './Commandes';
import PageVendeur, { Badge } from './PageVendeur';

export default function Tableau() {
  const { vendeur } = useMagasin();
  const { donnees, chargement, erreur } = useDonnees(() => Promise.all([api.produitsVendeur(), api.commandesVendeur(), api.ventes()]));
  const [produits = [], commandes = [], ventes] = donnees ?? [];
  const aPreparer = commandes.filter((c) => c.etat === 'recue');
  return (
    <PageVendeur retour="/" texteRetour="Retour au site" titreCourt="Espace vendeur" titre={`Bonjour, ${vendeur.nom}`} action={<Link to="/vendeur/produits/nouveau" className="bouton rouge">+ Ajouter un produit</Link>}>
      <Etat chargement={chargement} erreur={erreur}>
        <div className="chiffres quatre">
          <div className="carte"><span>Produits en vente</span><strong>{produits.filter((p) => p.enStock).length}</strong></div>
          <div className="carte"><span>Commandes à préparer</span><strong className={aPreparer.length ? 'rouge-texte' : ''}>{aPreparer.length}</strong></div>
          <div className="carte"><span>Ventes du mois</span><strong>{fcfa(ventes?.duMois ?? 0)}</strong></div>
          <div className="carte seulement-mobile"><span>Vues de la boutique</span><strong>{ventes?.vues ?? 0}</strong></div>
        </div>
        {ventes && <DiagrammeVentes mois={ventes.mois} />}
        <div className="vendeur-deux">
          <section className="carte"><h2>Commandes à préparer</h2>
            {aPreparer.slice(0, 3).map((c) => <LigneCommande key={c.numero} commande={c} />)}
            {!aPreparer.length && <p className="petit-texte">Aucune commande à préparer pour le moment.</p>}
            <Link to="/vendeur/commandes" className="bouton contour plein">Voir toutes les commandes</Link>
          </section>
          <section className="carte"><h2>Mes produits</h2>
            {produits.slice(0, 3).map((p) => <Link key={p.id} to={`/vendeur/produits/${p.id}`} className="ligne"><Photo src={p.image} /><div><strong>{p.nom}</strong><small>{fcfa(p.prix)}</small></div><Badge enStock={p.enStock} /></Link>)}
            {!produits.length && <p className="petit-texte">Ajoutez votre premier produit pour commencer à vendre.</p>}
            <Link to="/vendeur/produits" className="bouton contour plein">Voir tous mes produits</Link>
          </section>
        </div>
      </Etat>
    </PageVendeur>
  );
}
