import { Link, useParams } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import Icone from '../../components/Icone';
import Page, { Etat } from '../../components/Page';
import Photo, { photoProduit } from '../../components/Photo';
import { useMagasin } from '../../context/Magasin';
import { CATEGORIES } from '../../data/references';
import { apparait } from '../../services/animations';
import { pluriel } from '../../services/outils';
import { PastillesCategories } from './Catalogue';
import { Introuvable } from './Infos';

export function Categories() {
  return (
    <Page retour="/catalogue" texteRetour="Retour au catalogue" titreCourt="Catégories" titre="Choisir une catégorie" intro="Cliquez sur une catégorie pour voir ses produits.">
      <div className="grille-categories">
        {CATEGORIES.map((c) => (
          <Link key={c.id} ref={apparait} to={`/categories/${c.id}`} className="carte carte-categorie">
            <div className="duo">{c.photos.map((p) => <Photo key={p} src={photoProduit(p)} />)}</div>
            <div className="carte-ligne"><div><strong>{c.id === 'robes' ? 'Robes et tenues' : c.titre}</strong><small>Voir les produits</small></div><Icone nom="droite" /></div>
          </Link>
        ))}
      </div>
    </Page>
  );
}

export function Categorie() {
  const { id } = useParams();
  const { produits, chargement, erreur } = useMagasin();
  const categorie = CATEGORIES.find((c) => c.id === id);
  if (!categorie) return <Introuvable />;
  const liste = produits.filter((p) => p.categories.includes(id));
  return (
    <Page retour="/categories" texteRetour="Retour aux catégories" titreCourt={categorie.nom} titre={categorie.titre} intro={chargement ? ' ' : pluriel(liste.length, 'produit')} aDroite={<PastillesCategories active={id} />}>
      <Etat chargement={chargement} erreur={erreur}>
        <div className="grille-7">{liste.map((p) => <CarteProduit key={p.id} produit={p} compacte />)}</div>
      </Etat>
    </Page>
  );
}
