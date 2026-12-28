import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import { Etat } from '../../components/Page';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { apparait } from '../../services/animations';
import { api } from '../../services/api';
import { imageUrl } from '../../services/outils';

const VITRINE = ['chemise-blanche', 't-shirt-imprime', 'robe-midi-en-wax', 'sac'];
const FILTRES = [['tout', 'Tout'], ['t-shirts', 'T-shirts'], ['chemises', 'Chemises'], ['robes', 'Robes'], ['pantalons', 'Pantalons'], ['jupes', 'Jupes'], ['accessoires', 'Accessoires']];

function Arche() {
  const video = useRef(null);
  const [lecture, setLecture] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Si le navigateur bloque la lecture automatique, l'image et le bouton restent affichés.
    video.current.play().catch(() => {});
  }, []);
  const basculer = () => (video.current.paused ? video.current.play().catch(() => {}) : video.current.pause());
  return (
    <div className="arche">
      <video
        ref={video}
        src={imageUrl('video/coton-galsenfrika.mp4')}
        poster={imageUrl('video/coton-galsenfrika.jpg')}
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Du coton au vêtement : fleur de coton, tissu, couture et ensemble confectionné"
        onPlay={() => setLecture(true)}
        onPause={() => setLecture(false)}
      />
      <button type="button" className="arche-bouton" onClick={basculer} aria-label={lecture ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          {lecture ? <path d="M9 6v12M15 6v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M8 5.5v13l11-6.5z" fill="currentColor" />}
        </svg>
      </button>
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
        <h2 ref={apparait}>Produits <em>mis en avant</em></h2>
        <p ref={apparait}>Des pièces confectionnées par des ateliers locaux, à prix transparents.</p>
        <div className="filtres-accueil" role="group" aria-label="Filtrer par catégorie">
          {FILTRES.map(([id, nom]) => <button key={id} type="button" className="pastille-filtre" aria-pressed={filtre === id} onClick={() => setFiltre(id)}>{nom}</button>)}
        </div>
        <Etat chargement={chargement} erreur={erreur}>
          <div key={filtre} className="grille-4">{choix.map((p) => <CarteProduit key={p.id} produit={p} />)}</div>
        </Etat>
        <Link to="/catalogue" className="bouton contour centre">Voir tout le catalogue</Link>
      </section>
    </>
  );
}
