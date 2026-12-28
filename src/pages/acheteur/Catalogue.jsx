import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import Icone from '../../components/Icone';
import { Etat, Retour } from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { CATEGORIES, COULEURS, GROUPES, TAILLES } from '../../data/references';
import { fcfa, pluriel, sansAccent } from '../../services/outils';

const EN_TETE = ['chemise-en-coton', 't-shirt-en-coton', 'robe-longue-imprimee', 'tissu-en-coton-en-couleur', 'sac-en-pagne-tisse', 'draps-en-coton'];
const MAX = 50000;
const SANS_FILTRE = { groupe: 'tout', max: MAX, taille: null, couleur: null, stock: false };
const PAR_PAGE = 12;

export default function Catalogue() {
  const { produits, chargement, erreur } = useMagasin();
  const [params, setParams] = useSearchParams();
  const recherche = params.get('q') ?? '';
  const veutChercher = params.has('chercher');
  const champ = useRef(null);
  const [brouillon, setBrouillon] = useState(SANS_FILTRE);
  const [filtres, setFiltres] = useState(SANS_FILTRE);
  const [tri, setTri] = useState('pertinence');
  const [ouvert, setOuvert] = useState(false);
  const [limite, setLimite] = useState(PAR_PAGE);

  useEffect(() => { if (veutChercher) champ.current?.focus(); }, [veutChercher]);
  useEffect(() => setLimite(PAR_PAGE), [recherche, filtres, tri]);

  const liste = useMemo(() => {
    const mots = sansAccent(recherche).split(/\s+/).filter(Boolean);
    const dansGroupe = (p) => filtres.groupe === 'tout' || p.categories.some((c) => CATEGORIES.find((x) => x.id === c)?.groupe === filtres.groupe);
    const r = produits.filter((p) => {
      const texte = sansAccent(`${p.nom} ${p.boutiqueNom} ${p.categories.join(' ')}`);
      return mots.every((m) => texte.includes(m)) && dansGroupe(p) && p.prix <= filtres.max
        && (!filtres.stock || p.enStock)
        && (!filtres.taille || p.tailles?.includes(filtres.taille))
        && (!filtres.couleur || p.couleurs?.includes(filtres.couleur));
    });
    if (tri === 'prix-bas') return r.sort((a, b) => a.prix - b.prix);
    if (tri === 'prix-haut') return r.sort((a, b) => b.prix - a.prix);
    if (tri === 'nouveautes') return r; // ordre du catalogue : les derniers ajouts en premier
    const rang = (p) => { const i = EN_TETE.indexOf(p.id); return i < 0 ? 99 : i; };
    return r.sort((a, b) => rang(a) - rang(b));
  }, [produits, recherche, filtres, tri]);

  const appliquer = () => { setFiltres(brouillon); setOuvert(false); };
  const effacer = () => { setBrouillon(SANS_FILTRE); setFiltres(SANS_FILTRE); setParams({}); };
  const basculer = (cle, v) => setBrouillon((b) => ({ ...b, [cle]: b[cle] === v ? null : v }));
  const filtreActif = JSON.stringify(filtres) !== JSON.stringify(SANS_FILTRE) || recherche;

  return (
    <div className="page large">
      <div className="ligne-retour seulement-ordi-flex">
        <Retour vers="/">Retour à l’accueil</Retour>
        <PastillesCategories />
      </div>
      <h1 className="titre-page seulement-mobile">Le <em>catalogue</em></h1>
      <div className="catalogue">
        <aside className={`carte filtres ${ouvert ? 'ouvert' : ''}`} aria-label="Filtres">
          <div className="filtres-tete"><h2>Filtres</h2><button type="button" className="bouton-icone seulement-mobile" aria-label="Fermer les filtres" onClick={() => setOuvert(false)}><Icone nom="fermer" /></button></div>
          <fieldset><legend>Catégorie</legend>
            {GROUPES.map((g) => <button key={g.id} type="button" className="choix" aria-pressed={brouillon.groupe === g.id} onClick={() => setBrouillon((b) => ({ ...b, groupe: g.id }))}>{g.nom}</button>)}
          </fieldset>
          <fieldset><legend>Prix</legend>
            <input type="range" min="0" max={MAX} step="500" value={brouillon.max} aria-label="Prix maximum" aria-valuetext={fcfa(brouillon.max)} onChange={(e) => setBrouillon((b) => ({ ...b, max: Number(e.target.value) }))} style={{ '--part': `${(brouillon.max / MAX) * 100}%` }} />
            <p className="petit-texte">0 — {fcfa(brouillon.max)}</p>
          </fieldset>
          <fieldset><legend>Taille</legend>
            {TAILLES.map((t) => <button key={t} type="button" className="choix" aria-pressed={brouillon.taille === t} onClick={() => basculer('taille', t)}>{t}</button>)}
          </fieldset>
          <fieldset><legend>Couleur</legend>
            {Object.keys(COULEURS).map((c) => <button key={c} type="button" className="couleur" style={{ background: COULEURS[c] }} aria-label={c} title={c} aria-pressed={brouillon.couleur === c} onClick={() => basculer('couleur', c)} />)}
          </fieldset>
          <label className="case"><input type="checkbox" checked={brouillon.stock} onChange={(e) => setBrouillon((b) => ({ ...b, stock: e.target.checked }))} /> En stock uniquement</label>
          <button type="button" className="bouton rouge plein" onClick={appliquer}>Appliquer</button>
        </aside>

        <section className="resultats">
          <div className="resultats-tete seulement-ordi-flex">
            <h1 className="titre-page">Catalogue</h1>
            <Link to="/categories" className="lien-rouge">Voir toutes les catégories</Link>
          </div>
          <form className="recherche" role="search" onSubmit={(e) => { e.preventDefault(); champ.current?.blur(); }}>
            <Icone nom="recherche" />
            <input ref={champ} type="search" placeholder="Rechercher un produit" aria-label="Rechercher un produit" value={recherche} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
          </form>
          <div className="seulement-mobile"><PastillesCategories tout /></div>
          <div className="resultats-barre">
            <span aria-live="polite">{pluriel(liste.length, 'produit')}</span>
            <button type="button" className="pastille-filtre seulement-mobile-flex" onClick={() => setOuvert(true)}><Icone nom="filtres" taille={16} /> Filtres</button>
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
            {liste.length ? <div className="grille-3">{liste.slice(0, limite).map((p) => <CarteProduit key={p.id} produit={p} />)}</div>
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

export function PastillesCategories({ active, tout }) {
  return (
    <nav className="pastilles" aria-label="Catégories">
      {tout && <Link to="/categories">Toutes</Link>}
      {CATEGORIES.map((c) => <Link key={c.id} to={`/categories/${c.id}`} aria-current={active === c.id ? 'page' : undefined}>{c.nom}</Link>)}
    </nav>
  );
}
