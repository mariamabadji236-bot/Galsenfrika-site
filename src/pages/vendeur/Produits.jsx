import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Champ, { requis, verifier } from '../../components/Champ';
import Icone from '../../components/Icone';
import { Bilan, Etat } from '../../components/Page';
import Photo from '../../components/Photo';
import { useDonnees, useMagasin } from '../../context/Magasin';
import { CATEGORIES, TAILLES } from '../../data/references';
import { api } from '../../services/api';
import { fcfa } from '../../services/outils';
import PageVendeur, { Badge } from './PageVendeur';

const nomCategorie = (p) => CATEGORIES.find((c) => c.id === p.categories[0])?.nom;

export function MesProduits() {
  const { donnees, chargement, erreur } = useDonnees(() => api.produitsVendeur());
  return (
    <PageVendeur titre="Mes produits" action={<Link to="/vendeur/produits/nouveau" className="bouton rouge">+ Ajouter un produit</Link>}>
      <Etat chargement={chargement} erreur={erreur}>
        <div className="carte liste-produits">
          {donnees?.map((p) => <div key={p.id} className="ligne"><Photo src={p.image} /><div><strong>{p.nom}</strong><small>{nomCategorie(p)}</small></div><span className="article-prix">{fcfa(p.prix)}</span><Badge enStock={p.enStock} /><Link to={`/vendeur/produits/${p.id}`} className="lien-rouge" aria-label={`Modifier ${p.nom}`}>Modifier</Link></div>)}
          {!donnees?.length && <div className="vide"><h2>Aucun produit</h2><p>Ajoutez votre premier produit pour commencer à vendre.</p></div>}
        </div>
      </Etat>
    </PageVendeur>
  );
}

/** Réduit la photo avant l'envoi : plus rapide sur une connexion mobile. */
function reduire(fichier, cote = 1000) {
  return new Promise((ok, non) => {
    const url = URL.createObjectURL(fichier);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, cote / Math.max(img.width, img.height));
      const toile = document.createElement('canvas');
      toile.width = Math.round(img.width * k); toile.height = Math.round(img.height * k);
      toile.getContext('2d').drawImage(img, 0, 0, toile.width, toile.height);
      URL.revokeObjectURL(url); ok(toile.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => { URL.revokeObjectURL(url); non(new Error('Cette image ne peut pas être lue. Choisissez une photo JPG ou PNG.')); };
    img.src = url;
  });
}

export function FormulaireProduit() {
  const { id } = useParams();
  const { donnees, chargement, erreur } = useDonnees(() => (id ? api.produitsVendeur().then((l) => l.find((p) => p.id === id) ?? Promise.reject(new Error('Ce produit est introuvable.'))) : Promise.resolve({})), [id]);
  return (
    <PageVendeur retour="/vendeur/produits" texteRetour="Retour à mes produits" titre={id ? 'Modifier le produit' : 'Ajouter un produit'}>
      <Etat chargement={chargement} erreur={erreur}>{donnees && <Formulaire key={id ?? 'nouveau'} produit={donnees} />}</Etat>
    </PageVendeur>
  );
}

function Formulaire({ produit }) {
  const modification = Boolean(produit.id);
  const aller = useNavigate();
  const { rechargerCatalogue, annoncer } = useMagasin();
  const [tailles, setTailles] = useState(produit.tailles ?? ['S', 'M', 'L']);
  const [photos, setPhotos] = useState(produit.photos ?? (produit.image ? [produit.image] : []));
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const [etape, setEtape] = useState(1); // sur mobile, le formulaire se remplit en deux étapes
  const [retrait, setRetrait] = useState(false);

  async function ajouterPhotos(e) {
    const fichiers = [...e.target.files].slice(0, 5 - photos.length);
    e.target.value = '';
    try { const n = await Promise.all(fichiers.map((f) => reduire(f))); setPhotos((p) => [...p, ...n]); setErreurs((x) => ({ ...x, photos: null })); } catch (x) { setErreurs((y) => ({ ...y, photos: x.message })); }
  }
  async function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, { nom: requis('Donnez un nom au produit.'), prix: (v) => (Number(v.replace(/\D/g, '')) >= 100 ? null : 'Indiquez un prix d’au moins 100 FCFA.') });
    setErreurs(r.erreurs);
    if (!r.ok) { setEtape(1); return; }
    if (etape === 1 && window.matchMedia('(max-width: 900px)').matches) { setEtape(2); window.scrollTo(0, 0); return; }
    setEnvoi(true);
    const { nom, categorie, prix, matiere, description, dispo } = r.valeurs;
    try {
      const p = await api.enregistrerProduit({ ...produit, nom, matiere, description, prix: Number(prix.replace(/\D/g, '')), categories: produit.categories?.includes(categorie) ? produit.categories : [categorie], tailles: TAILLES.filter((t) => tailles.includes(t)), enStock: dispo !== 'non', image: photos[0] ?? null, photos });
      await rechargerCatalogue();
      if (modification) { annoncer({ texte: 'Modifications enregistrées' }); aller('/vendeur/produits'); } else aller(`/vendeur/produits/${p.id}/publie`, { replace: true });
    } catch (x) { setErreurs({ general: x.message }); setEnvoi(false); }
  }
  async function retirer() {
    try { await api.retirerProduit(produit.id); await rechargerCatalogue(); annoncer({ texte: 'Produit retiré de la vente' }); aller('/vendeur/produits'); } catch (x) { setErreurs({ general: x.message }); }
  }
  return (
    <form className={`ajout-produit etape-${etape}`} onSubmit={envoyer} noValidate>
      <div className="carte formulaire">
        <span className="badge peche seulement-mobile">Étape 1 sur 2 · Informations</span>
        <Champ label="Nom du produit" name="nom" placeholder="Ex. Chemise en coton" defaultValue={produit.nom} erreur={erreurs.nom} />
        <div className="duo-champs">
          <Champ label="Catégorie" name="categorie" options={CATEGORIES} defaultValue={produit.categories?.[0] ?? 'chemises'} />
          <Champ label="Prix (FCFA)" name="prix" inputMode="numeric" placeholder="6 000" defaultValue={produit.prix} erreur={erreurs.prix} />
        </div>
        <Champ label="Matière" name="matiere" placeholder="Ex. 100 % coton" defaultValue={produit.matiere} />
        <Champ label="Description" name="description" rows={3} placeholder="Coupe, entretien, particularités…" defaultValue={produit.description} />
        <fieldset><legend>Tailles disponibles</legend><div className="tailles">{TAILLES.map((t) => <button key={t} type="button" aria-pressed={tailles.includes(t)} onClick={() => setTailles((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))}>{t}</button>)}</div></fieldset>
        {modification && <Champ label="Disponibilité" name="dispo" options={[{ id: 'oui', nom: 'En vente' }, { id: 'non', nom: 'Épuisé' }]} defaultValue={produit.enStock ? 'oui' : 'non'} />}
        <button className="bouton rouge plein seulement-mobile">Continuer</button>
      </div>
      <div className="ajout-cote">
        <div className="seulement-mobile"><span className="badge peche">Étape 2 sur 2 · Photos</span> <button type="button" className="lien-rouge" onClick={() => setEtape(1)}>Modifier les informations</button></div>
        <section className="carte"><h2>Photos</h2>
          {photos.length ? (
            <div className="photos-produit">{photos.map((p, i) => <div key={i}><Photo src={p} alt={`Photo ${i + 1}`} />{i === 0 && <span className="principale">Principale</span>}<button type="button" aria-label={`Enlever la photo ${i + 1}`} onClick={() => setPhotos((l) => l.filter((_, n) => n !== i))}><Icone nom="fermer" taille={14} /></button></div>)}</div>
          ) : <Photo src={null} />}
          {photos.length < 5 && <label className="lien-rouge ajouter-photo">+ Ajouter une photo<input type="file" accept="image/*" multiple onChange={ajouterPhotos} /></label>}
          {erreurs.photos && <p className="erreur" role="alert">{erreurs.photos}</p>}
        </section>
        {erreurs.general && <p className="erreur" role="alert">{erreurs.general}</p>}
        <button className="bouton rouge plein" disabled={envoi}>{envoi ? 'Un instant…' : modification ? 'Enregistrer' : 'Mettre en vente'}</button>
        {modification && (retrait
          ? <div className="carte confirmer"><p>Retirer ce produit de la vente ? Il ne sera plus visible sur le site.</p><div className="boutons"><button type="button" className="bouton rouge" onClick={retirer}>Retirer</button><button type="button" className="bouton contour" onClick={() => setRetrait(false)}>Garder</button></div></div>
          : <button type="button" className="bouton lien" onClick={() => setRetrait(true)}>Retirer de la vente</button>)}
      </div>
    </form>
  );
}

export function ProduitPublie() {
  const { id } = useParams();
  const { donnees: p, chargement, erreur } = useDonnees(() => api.produit(id), [id]);
  return (
    <PageVendeur retour="/vendeur/produits" texteRetour="Retour à mes produits" titreCourt="Produit publié">
      <Etat chargement={chargement} erreur={erreur}>
        {p && <Bilan titre="Votre produit est en vente !"><div className="ligne"><Photo src={p.image} /><div><strong>{p.nom}</strong><small>{nomCategorie(p)}</small></div><span>{fcfa(p.prix)}</span></div><Link to="/vendeur/produits" className="bouton rouge plein">Voir mes produits</Link><Link to="/vendeur/produits/nouveau" className="bouton contour plein">Ajouter un autre produit</Link></Bilan>}
      </Etat>
    </PageVendeur>
  );
}
