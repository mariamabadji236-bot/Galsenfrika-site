import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CarteProduit, { BoutonFavori } from '../../components/CarteProduit';
import Fenetre from '../../components/Fenetre';
import Icone from '../../components/Icone';
import Page, { Etat } from '../../components/Page';
import Photo from '../../components/Photo';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { COULEURS, MESURES, TAILLES } from '../../data/references';
import { volerVersPanier } from '../../services/animations';
import { api } from '../../services/api';
import { fcfa } from '../../services/outils';

export default function Produit() {
  const { id } = useParams();
  const { donnees: produit, chargement, erreur } = useDonnees(() => api.produit(id), [id]);
  return (
    <Page retour="/catalogue" texteRetour="Retour au catalogue" titreCourt="Fiche produit" className="page-produit">
      <Etat chargement={chargement} erreur={erreur}>{produit && <Fiche key={produit.id} produit={produit} />}</Etat>
    </Page>
  );
}

function Fiche({ produit }) {
  const { produits, ajouter, annoncer, lignes, changerQuantite, supprimer } = useMagasin();
  const aller = useNavigate();
  const { nom, prix, enStock, boutique, boutiqueNom, ville, tailles = [], couleurs = [], matiere, origine, photosCouleurs } = produit;
  const photos = produit.photos?.length ? produit.photos : [produit.image];
  const [photo, setPhoto] = useState(0);
  const [taille, setTaille] = useState(tailles.includes('M') ? 'M' : tailles[0] ?? null);
  const [couleur, setCouleur] = useState(couleurs[0] ?? null);
  const [fenetre, setFenetre] = useState(null); // guide, indisponible ou ajoute
  const cadre = useRef(null);
  const minuterie = useRef(null);
  useEffect(() => () => clearTimeout(minuterie.current), []);
  const fermer = () => setFenetre(null);
  const image = photosCouleurs?.[couleur] ?? photos[photo];
  const ligne = lignes.find((l) => l.cle === [produit.id, taille, couleur].join('|'));
  function mettreAuPanier() {
    ajouter(produit, { taille, couleur });
    volerVersPanier(cadre.current?.querySelector('.photo'));
    // Sur mobile, la fenêtre s'ouvre une fois la photo arrivée dans le panier.
    if (window.matchMedia('(max-width: 900px)').matches) { annoncer(null); clearTimeout(minuterie.current); minuterie.current = setTimeout(() => setFenetre('ajoute'), 850); }
  }
  useEffect(() => { document.title = `${nom} – GALSENFRIKA`; return () => { document.title = 'GALSENFRIKA – Le textile local, près de chez vous'; }; }, [nom]);

  const proches = produits.filter((p) => p.id !== produit.id && p.categories.some((c) => produit.categories.includes(c))).slice(0, 7);
  return (
    <>
      <div className="fiche">
        <div className="fiche-photos">
          <div className="fiche-grande" ref={cadre}>
            <Photo key={image} src={image} alt={couleur ? `${nom}, ${couleur.toLowerCase()}` : nom} className={`pivote ${photosCouleurs && image !== produit.image ? 'haut' : ''}`} prioritaire />
            <BoutonFavori produit={produit} />
          </div>
          {photosCouleurs ? (
            <div className="vignettes">
              {couleurs.map((c) => <button key={c} type="button" aria-label={`Voir en ${c.toLowerCase()}`} aria-pressed={c === couleur} onClick={() => setCouleur(c)}><Photo src={photosCouleurs[c]} /></button>)}
            </div>
          ) : photos.length > 1 && (
            <div className="vignettes">
              {photos.map((p, i) => <button key={i} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)}><Photo src={p} /></button>)}
            </div>
          )}
        </div>
        <div className="fiche-infos">
          <h1>{nom}</h1>
          <p className="fiche-vendeur">Vendeur : <Link to={`/marques/${boutique}`}>{boutiqueNom}</Link> · {ville}</p>
          <p className="fiche-prix">{fcfa(prix)}</p>
          <p className={`stock ${enStock ? '' : 'non'}`}>{enStock ? 'En stock' : 'Indisponible pour le moment'}</p>
          {(matiere || origine) && (
            <div className="provenance"><span><Icone nom="valide" taille={16} /></span><div><strong>Provenance et matière confirmées</strong><small>{[origine, matiere].filter(Boolean).join(', ')}</small></div></div>
          )}
          <p className="fiche-texte">{produit.description || `Proposé par ${boutiqueNom}, à ${ville}.`}</p>
          {tailles.length > 0 && (
            <fieldset><legend>Taille</legend>
              <button type="button" className="lien-rouge guide" onClick={() => setFenetre('guide')}>Guide des tailles</button>
              <div className="options">{TAILLES.filter((t) => tailles.includes(t) || t === 'XL').map((t) => <button key={t} type="button" className="choix" data-epuisee={!tailles.includes(t) || undefined} aria-label={tailles.includes(t) ? undefined : `${t}, indisponible`} aria-pressed={taille === t} onClick={() => (tailles.includes(t) ? setTaille(t) : setFenetre('indisponible'))}>{t}</button>)}</div>
            </fieldset>
          )}
          {couleurs.length > 0 && (
            <fieldset><legend>Couleur <span>{couleur}</span></legend>
              <div className="options">{couleurs.map((c) => <button key={c} type="button" className="couleur" style={{ background: COULEURS[c] }} aria-label={c} aria-pressed={couleur === c} onClick={() => setCouleur(c)} />)}</div>
            </fieldset>
          )}
          <div className="achat-fixe">
            <div className="seulement-mobile"><small>{[couleur, taille && `taille ${taille}`].filter(Boolean).join(', ') || nom}</small><strong>{fcfa(prix)}</strong></div>
            <button type="button" className="bouton rouge plein" disabled={!enStock} onClick={mettreAuPanier}>{enStock ? 'Ajouter au panier' : 'Produit indisponible'}</button>
          </div>
        </div>
      </div>
      {fenetre === 'guide' && (
        <Fenetre titre="Guide des tailles" fermer={fermer}>
          <p>Mesures du vêtement à plat, en centimètres.</p>
          <table><thead><tr><th>Taille</th><th>Poitrine</th><th>Longueur</th><th>Épaules</th></tr></thead><tbody>{MESURES.map(([t, ...m]) => <tr key={t}><th>{t}</th>{m.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table>
          <p className="petit-texte">Un doute ? Demandez conseil depuis la page <Link to="/contact">Contact</Link>.</p>
          <button type="button" className="bouton rouge plein" onClick={fermer}>J’ai compris</button>
        </Fenetre>
      )}
      {fenetre === 'indisponible' && (
        <Fenetre titre="Taille indisponible" fermer={fermer} centree>
          <p>Cette taille est épuisée pour le moment. Choisissez une autre taille pour continuer.</p>
          <div className="options">{tailles.map((t) => <button key={t} type="button" className="choix" aria-pressed={taille === t} onClick={() => setTaille(t)}>{t}</button>)}</div>
          <button type="button" className="bouton rouge plein" onClick={fermer}>Choisir la taille {taille}</button>
        </Fenetre>
      )}
      {fenetre === 'ajoute' && ligne && (
        <Fenetre titre="Produit ajouté au panier" fermer={fermer} centree>
          <div className="ligne ajoutee"><Photo src={image} /><div><strong>{nom}</strong><small>{[taille && `Taille ${taille}`, couleur].filter(Boolean).join(' · ')}</small><b className="prix">{fcfa(prix * ligne.quantite)}</b></div></div>
          <div className="ajout-reglage">
            <div className="quantite"><button type="button" aria-label="Moins" disabled={ligne.quantite === 1} onClick={() => changerQuantite(ligne.cle, ligne.quantite - 1)}><Icone nom="moins" taille={16} /></button><span aria-live="polite">{ligne.quantite}</span><button type="button" aria-label="Plus" onClick={() => changerQuantite(ligne.cle, ligne.quantite + 1)}><Icone nom="plus" taille={16} /></button></div>
            <button type="button" className="lien-rouge" onClick={() => { supprimer(ligne.cle); fermer(); }}>Supprimer</button>
          </div>
          <button type="button" className="bouton rouge plein" onClick={() => aller('/panier')}>Voir le panier</button>
          <button type="button" className="bouton contour plein" onClick={fermer}>Continuer mes achats</button>
        </Fenetre>
      )}
      {proches.length > 0 && <section className="proches"><h2>Vous aimerez aussi</h2><div className="grille-7">{proches.map((p) => <CarteProduit key={p.id} produit={p} compacte />)}</div></section>}
    </>
  );
}
