import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import Icone from '../../components/Icone';
import { Etat, Retour } from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { CATEGORIES, COULEURS, TAILLES } from '../../data/references';
import { fcfa, pluriel, sansAccent } from '../../services/outils';

const EN_TETE = ['chemise-en-coton', 't-shirt-en-coton', 'robe-longue-imprimee', 'tissu-en-coton-en-couleur', 'sac-en-pagne-tisse', 'draps-en-coton'];
const MAX = 50000;
const SANS_FILTRE = { rayons: [], min: 0, max: MAX, tailles: [], couleurs: [], stock: false };
// Cases à cocher du panneau : un rayon entier, ou une seule catégorie (les tissus).
const RAYONS = [
  { id: 'vetements', nom: 'Vêtements' },
  { id: 'tissus', nom: 'Tissus' },
  { id: 'accessoires', nom: 'Accessoires' },
  { id: 'maison', nom: 'Linge de maison' },
];
const dansRayon = (p, rayon) => p.categories.some((c) => c === rayon || CATEGORIES.find((x) => x.id === c)?.groupe === rayon);
const correspond = (p, f) => p.prix >= f.min && (f.max >= MAX || p.prix <= f.max)
  && (!f.stock || p.enStock)
  && (!f.rayons.length || f.rayons.some((r) => dansRayon(p, r)))
  && (!f.tailles.length || f.tailles.some((t) => p.tailles?.includes(t)))
  && (!f.couleurs.length || f.couleurs.some((c) => p.couleurs?.includes(c)));
const PAR_PAGE = 12;
const PETIT_ECRAN = '(max-width: 900px)';

function usePetitEcran() {
  const [petit, setPetit] = useState(() => window.matchMedia(PETIT_ECRAN).matches);
  useEffect(() => {
    const m = window.matchMedia(PETIT_ECRAN);
    const suivre = () => setPetit(m.matches);
    m.addEventListener('change', suivre);
    return () => m.removeEventListener('change', suivre);
  }, []);
  return petit;
}

export default function Catalogue() {
  const { produits, chargement, erreur } = useMagasin();
  const [params, setParams] = useSearchParams();
  const recherche = params.get('q') ?? '';
  const veutChercher = params.has('chercher');
  const champ = useRef(null);
  const [filtres, setFiltres] = useState(SANS_FILTRE);
  const [tri, setTri] = useState('pertinence');
  const [ouvert, setOuvert] = useState(false);
  const [limite, setLimite] = useState(PAR_PAGE);
  const petitEcran = usePetitEcran();

  useEffect(() => { if (veutChercher) champ.current?.focus(); }, [veutChercher]);
  useEffect(() => setLimite(PAR_PAGE), [recherche, filtres, tri]);

  const trouves = useMemo(() => {
    const mots = sansAccent(recherche).split(/\s+/).filter(Boolean);
    return produits.filter((p) => {
      const texte = sansAccent(`${p.nom} ${p.boutiqueNom} ${p.categories.join(' ')}`);
      return mots.every((m) => texte.includes(m));
    });
  }, [produits, recherche]);

  const liste = useMemo(() => {
    const r = trouves.filter((p) => correspond(p, filtres));
    if (tri === 'prix-bas') return r.sort((a, b) => a.prix - b.prix);
    if (tri === 'prix-haut') return r.sort((a, b) => b.prix - a.prix);
    if (tri === 'nouveautes') return r; // ordre du catalogue : les derniers ajouts en premier
    const rang = (p) => { const i = EN_TETE.indexOf(p.id); return i < 0 ? 99 : i; };
    return r.sort((a, b) => rang(a) - rang(b));
  }, [trouves, filtres, tri]);

  const effacer = () => { setFiltres(SANS_FILTRE); setParams({}); };
  const basculer = (cle, v) => setFiltres((b) => ({ ...b, [cle]: b[cle].includes(v) ? b[cle].filter((x) => x !== v) : [...b[cle], v] }));
  const nombreFiltres = filtres.rayons.length + filtres.tailles.length + filtres.couleurs.length + (filtres.stock ? 1 : 0) + (filtres.min > 0 || filtres.max < MAX ? 1 : 0);
  const filtreActif = nombreFiltres > 0 || recherche;

  return (
    <div className="page large">
      <div className="ligne-retour seulement-ordi-flex">
        <Retour vers="/">Retour à l’accueil</Retour>
        <PastillesCategories />
      </div>
      <h1 className="titre-page seulement-mobile">Le <em>catalogue</em></h1>
      <div className={`catalogue ${ouvert && !petitEcran ? 'avec-filtres' : ''}`}>
        {ouvert && (
          <PanneauFiltres enFenetre={petitEcran} filtres={filtres} setFiltres={setFiltres} basculer={basculer} fermer={() => setOuvert(false)} />
        )}
        <section className="resultats">
          <div className="resultats-tete seulement-ordi-flex">
            <h1 className="titre-page">Catalogue</h1>
            <Link to="/categories" className="lien-rouge">Voir toutes les catégories</Link>
          </div>
          <div className="barre-recherche">
            <form className="recherche" role="search" onSubmit={(e) => { e.preventDefault(); champ.current?.blur(); }}>
              <Icone nom="recherche" />
              <input ref={champ} type="search" placeholder="Rechercher…" aria-label="Rechercher un produit" value={recherche} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
            </form>
            <button type="button" className="bouton-filtrer" aria-expanded={ouvert} onClick={() => setOuvert((o) => !o)}>
              <Icone nom="filtres" taille={18} /> Filtrer{nombreFiltres > 0 && <b aria-label={`${nombreFiltres} actifs`}>{nombreFiltres}</b>}
            </button>
          </div>
          <div className="seulement-mobile"><PastillesCategories tout /></div>
          <div className="resultats-barre">
            <span aria-live="polite">{pluriel(liste.length, 'produit')}</span>
            <label className="tri">Trier :
              <select value={tri} onChange={(e) => setTri(e.target.value)}>
                <option value="pertinence">pertinence</option>
                <option value="nouveautes">nouveautés</option>
                <option value="prix-bas">prix croissant</option>
                <option value="prix-haut">prix décroissant</option>
              </select>
            </label>
          </div>
          <Etat chargement={chargement} erreur={erreur}>
            {liste.length ? <div className={ouvert && !petitEcran ? 'grille-3' : 'grille-4'}>{liste.slice(0, limite).map((p) => <CarteProduit key={p.id} produit={p} />)}</div>
              : <div className="vide"><h2>Aucun produit trouvé</h2><p>Essayez un autre mot ou enlevez des filtres.</p></div>}
          </Etat>
          <div className="boutons centre">
            {liste.length > limite && <button type="button" className="bouton contour" onClick={() => setLimite((l) => l + PAR_PAGE)}>Voir plus de produits</button>}
            {filtreActif && <button type="button" className="bouton lien" onClick={effacer}>Effacer les filtres</button>}
          </div>
        </section>
      </div>
    </div>
  );
}

/** Sur téléphone, une fenêtre qui monte du bas ; sur ordinateur, une colonne à gauche des produits. */
function PanneauFiltres({ enFenetre, filtres, setFiltres, basculer, fermer }) {
  const boite = useRef(null);
  useEffect(() => { if (enFenetre && !boite.current.open) boite.current.showModal(); }, [enFenetre]);
  const { min, max } = filtres;
  const borner = (v) => Math.min(MAX, Math.max(0, Number(v) || 0));
  const changerMax = (v) => setFiltres((b) => ({ ...b, max: Math.max(borner(v), b.min) }));

  const contenu = (
    <div className="panneau">
      <span className="poignee" aria-hidden="true" />
      <div className="filtres-tete"><h2 id="titre-filtres">Filtres</h2><button type="button" className="fermer-filtres" aria-label="Fermer les filtres" onClick={fermer}><Icone nom="fermer" /></button></div>
      <div className="panneau-corps">
        <fieldset><legend>Catégorie</legend>
          {RAYONS.map((r) => <label key={r.id} className="case"><input type="checkbox" checked={filtres.rayons.includes(r.id)} onChange={() => basculer('rayons', r.id)} /> {r.nom}</label>)}
        </fieldset>
        <fieldset><legend>Prix (FCFA)</legend>
          <div className="prix-bornes">
            <span className="borne-zero">0</span>
            <div className="double" style={{ '--bas': `${(min / MAX) * 100}%`, '--haut': `${(max / MAX) * 100}%` }}>
              <input type="range" min="0" max={MAX} step="500" value={max} aria-label="Prix maximum" aria-valuetext={fcfa(max)} onChange={(e) => changerMax(e.target.value)} />
            </div>
            <input type="number" min="0" max={MAX} step="500" value={max} aria-label="Prix maximum" onChange={(e) => setFiltres((b) => ({ ...b, max: borner(e.target.value) }))} onBlur={(e) => changerMax(e.target.value)} />
          </div>
        </fieldset>
        <fieldset><legend>Taille</legend>
          {TAILLES.map((t) => <button key={t} type="button" className="choix" aria-pressed={filtres.tailles.includes(t)} onClick={() => basculer('tailles', t)}>{t}</button>)}
        </fieldset>
        <fieldset><legend>Couleur</legend>
          {Object.keys(COULEURS).map((c) => <button key={c} type="button" className="couleur" style={{ background: COULEURS[c] }} aria-label={c} title={c} aria-pressed={filtres.couleurs.includes(c)} onClick={() => basculer('couleurs', c)} />)}
        </fieldset>
        <label className="case"><input type="checkbox" checked={filtres.stock} onChange={(e) => setFiltres((b) => ({ ...b, stock: e.target.checked }))} /> En stock uniquement</label>
      </div>
    </div>
  );
  if (!enFenetre) return <aside className="filtres-colonne" aria-labelledby="titre-filtres">{contenu}</aside>;
  return (
    <dialog ref={boite} className="panneau-filtres" aria-labelledby="titre-filtres" onClose={fermer} onClick={(e) => { if (e.target === e.currentTarget) fermer(); }}>
      {contenu}
    </dialog>
  );
}

export function PastillesCategories({ active, tout }) {
  return (
    <nav className="pastilles" aria-label="Catégories">
      {tout && <Link to="/categories">Toutes</Link>}
      {CATEGORIES.map((c) => <Link key={c.id} to={`/categories/${c.id}`} aria-current={active === c.id ? 'page' : undefined}>{c.nom}</Link>)}
    </nav>
  );
}
