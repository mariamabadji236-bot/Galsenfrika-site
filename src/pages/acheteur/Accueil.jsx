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

const PHRASE_VIDEO = 'Du coton au vêtement : fleur de coton, tissu, couture et ensemble confectionné';
// La vidéo est verticale : sur grand écran, deux exemplaires côte à côte, à deux moments
// différents, remplissent la section en limitant le recadrage.
const MOMENTS = [0, 6.6];
const ECRAN_LARGE = '(min-width: 901px)';
// Hauteur du sujet dans l'image au fil du temps [secondes, 0 = haut, 1 = bas].
const CADRAGE = [[0, .52], [2.4, .45], [3, .38], [3.9, .38], [4.3, .58], [5.6, .58], [5.9, .46], [6.7, .46], [6.9, .52], [7.8, .52], [8, .46], [8.6, .46], [8.8, .74], [9.3, .46], [10, .36], [13.2, .36]];

function sujetA(t) {
  const i = CADRAGE.findIndex(([s]) => s >= t);
  if (i <= 0) return CADRAGE.at(i)[1];
  const [t0, y0] = CADRAGE[i - 1];
  const [t1, y1] = CADRAGE[i];
  return y0 + ((y1 - y0) * (t - t0)) / (t1 - t0);
}

// Place la partie visible de la vidéo sur le sujet, quelle que soit la taille de l'écran.
function cadrer(v) {
  if (!v.videoWidth) return;
  const hauteur = Math.max(v.clientHeight, (v.clientWidth * v.videoHeight) / v.videoWidth);
  const visible = v.clientHeight / hauteur;
  const position = visible > .99 ? .5 : Math.min(1, Math.max(0, (sujetA(v.currentTime) - visible / 2) / (1 - visible)));
  v.style.objectPosition = `50% ${(position * 100).toFixed(2)}%`;
}

function FondVideo() {
  const videos = useRef([]);
  const [lecture, setLecture] = useState(false);
  const [large, setLarge] = useState(() => window.matchMedia(ECRAN_LARGE).matches);
  useEffect(() => {
    const ecran = window.matchMedia(ECRAN_LARGE);
    const changer = () => setLarge(ecran.matches);
    ecran.addEventListener('change', changer);
    return () => ecran.removeEventListener('change', changer);
  }, []);
  const lire = () => videos.current.forEach((v) => v?.play().catch(() => {}));
  useEffect(() => {
    let image;
    const suivre = () => { videos.current.forEach((v) => v && cadrer(v)); image = requestAnimationFrame(suivre); };
    suivre();
    // Si le navigateur bloque la lecture automatique, l'image et le bouton restent affichés.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) lire();
    return () => cancelAnimationFrame(image);
  }, [large]);
  const basculer = () => (lecture ? videos.current.forEach((v) => v?.pause()) : lire());
  return (
    <>
      <div className="heros-fond" role="img" aria-label={PHRASE_VIDEO}>
        {(large ? MOMENTS : MOMENTS.slice(0, 1)).map((moment, i) => (
          <video
            key={moment}
            ref={(v) => { videos.current[i] = v; }}
            src={imageUrl('video/coton-galsenfrika.mp4')}
            poster={i === 0 ? imageUrl('video/coton-galsenfrika.jpg') : undefined}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
            onLoadedMetadata={(e) => { e.currentTarget.currentTime = moment; }}
            onPlay={i === 0 ? () => setLecture(true) : undefined}
            onPause={i === 0 ? () => setLecture(false) : undefined}
          />
        ))}
      </div>
      <button type="button" className="heros-pause" onClick={basculer} aria-label={lecture ? 'Mettre la vidéo en pause' : 'Lire la vidéo'}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          {lecture ? <path d="M9 6v12M15 6v12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /> : <path d="M8 5.5v13l11-6.5z" fill="currentColor" />}
        </svg>
      </button>
    </>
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
        <FondVideo />
        <div className="large-accueil heros-contenu">
          <h1>Le textile local, <em>près de chez vous</em></h1>
          <p>Découvrez des créations confectionnées par des marques et ateliers locaux, avec des prix transparents et des informations détaillées.</p>
          <div className="boutons">
            <Link to="/catalogue" className="bouton rouge"><span>Découvrir <span className="seulement-ordi-texte">le catalogue</span><span className="seulement-mobile-texte">nos produits</span></span></Link>
            <Link to="/vendre" className="bouton contour">Devenir vendeur</Link>
          </div>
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
