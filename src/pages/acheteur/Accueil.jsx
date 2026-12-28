import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import { Etat } from '../../components/Page';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { api } from '../../services/api';
import { imageUrl } from '../../services/outils';

const VITRINE = ['chemise-blanche', 't-shirt-imprime', 'robe-midi-en-wax', 'sac'];
const FILTRES = [['tout', 'Tout'], ['t-shirts', 'T-shirts'], ['chemises', 'Chemises'], ['robes', 'Robes'], ['pantalons', 'Pantalons'], ['jupes', 'Jupes'], ['accessoires', 'Accessoires']];
const VUES = ['images/hero-coton.jpg', 'images/produits/tissu-en-coton-en-couleur.jpg', 'images/produits/tissu-a-rayures-colorees.jpg'];

function Arche() {
  const [vue, setVue] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setVue((v) => (v + 1) % VUES.length), 4500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="arche" aria-hidden="true">
      {VUES.map((v, i) => <img key={v} src={imageUrl(v)} alt="" className={i === vue ? 'visible' : ''} />)}
    </div>
  );
}

export default function Accueil() {
  const { produits, chargement, erreur } = useMagasin();
  const { donnees: marques } = useDonnees(() => api.boutiques());
  const [filtre, setFiltre] = useState('tout');
  const vitrine = VITRINE.map((id) => produits.find((p) => p.id === id)).filter(Boolean);
  const choix = filtre === 'tout'
    ? (vitrine.length ? vitrine : produits.slice(0, 4))
    : produits.filter((p) => p.categories.includes(filtre) && p.enStock).slice(0, 4);
  const noms = (marques ?? []).slice(0, 4);

  return (
    <>
      <section className="heros">
        <div className="trame" aria-hidden="true" />
        <div className="large-accueil heros-grille">
          <div>
            <h1>Le textile local, <em>près de chez vous</em></h1>
            <p>Découvrez des créations confectionnées par des marques et ateliers locaux, avec des prix transparents et des informations détaillées.</p>
            <div className="boutons">
              <Link to="/catalogue" className="bouton rouge"><span>Découvrir <span className="seulement-ordi-texte">le catalogue</span><span className="seulement-mobile-texte">nos produits</span></span></Link>
              <Link to="/vendre" className="bouton contour">Devenir vendeur</Link>
            </div>
          </div>
          <Arche />
        </div>
      </section>

      <section className="large-accueil bandeau" aria-label="Marques locales">
        <div className="defile">
          {[0, 1].map((n) => (
            <ul key={n} aria-hidden={n === 1}>
              {noms.map((m) => <li key={m.id}><Link to={`/marques/${m.id}`} tabIndex={n ? -1 : 0}>{m.nom}</Link></li>)}
            </ul>
          ))}
        </div>
      </section>

      <section className="large-accueil selection">
        <h2>Produits <em>mis en avant</em></h2>
        <p>Des pièces confectionnées par des ateliers locaux, à prix transparents.</p>
        <div className="filtres-accueil" role="group" aria-label="Filtrer par catégorie">
          {FILTRES.map(([id, nom]) => <button key={id} type="button" className="pastille-filtre" aria-pressed={filtre === id} onClick={() => setFiltre(id)}>{nom}</button>)}
        </div>
        <Etat chargement={chargement} erreur={erreur}>
          <div className="grille-4">{choix.map((p) => <CarteProduit key={p.id} produit={p} />)}</div>
        </Etat>
        <Link to="/catalogue" className="bouton contour centre">Voir tout le catalogue</Link>
      </section>
    </>
  );
}
