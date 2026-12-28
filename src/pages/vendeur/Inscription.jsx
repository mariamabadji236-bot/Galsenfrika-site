import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { NoteDemo } from '../../components/Achat';
import Champ, { requis, verifier } from '../../components/Champ';
import Page, { Bilan } from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { api } from '../../services/api';
import { ecrire, imageUrl, lire, telephoneValide } from '../../services/outils';
import { FormulaireConnexion } from '../acheteur/Compte';

export function Vendre() {
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Devenir vendeur" className="page-vendre">
      <div className="deux-colonnes vendre">
        <div>
          <h1 className="titre-page">Vendez vos créations sur GALSENFRIKA</h1>
          <ol className="etapes-vendre"><li>Créez votre boutique</li><li>Ajoutez vos produits</li><li>Recevez vos commandes</li></ol>
          <div className="boutons"><Link to="/vendre/creer" className="bouton rouge">Créer ma boutique</Link><Link to="/vendre/connexion" className="bouton contour">J’ai déjà une boutique</Link></div>
        </div>
        <img className="grande-image" src={imageUrl('images/vendeur.jpg')} alt="Deux professionnels du textile examinent un rouleau de tissu bleu" />
      </div>
    </Page>
  );
}

export function CreerBoutique() {
  const aller = useNavigate();
  const [erreurs, setErreurs] = useState({});
  const [envoi, setEnvoi] = useState(false);
  const v = lire('demande', {}, 'sessionStorage');
  async function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, {
      nom: requis('Indiquez le nom de votre boutique.'), responsable: requis('Indiquez votre nom complet.'),
      telephone: (t) => (telephoneValide(t) ? null : 'Entrez un numéro sénégalais, par exemple 77 456 78 90.'), ville: requis('Indiquez votre ville.'),
      email: (m) => (/^\S+@\S+\.\S+$/.test(m) ? null : 'Vérifiez l’adresse e-mail.'), motDePasse: (m) => (m.length >= 8 ? null : 'Au moins 8 caractères.'),
    });
    setErreurs(r.erreurs);
    if (!r.ok) return;
    setEnvoi(true);
    try {
      await api.demanderBoutique(r.valeurs);
      const { motDePasse, ...sansMotDePasse } = r.valeurs;
      ecrire('demande', sansMotDePasse, 'sessionStorage');
      aller('/vendre/demande');
    } catch (x) { setErreurs({ general: x.message }); setEnvoi(false); }
  }
  return (
    <Page retour="/vendre" texteRetour="Retour" titreCourt="Créer ma boutique" titre="Créer ma boutique">
      <form className="carte formulaire moyen" onSubmit={envoyer} noValidate>
        <Champ label="Nom de la boutique" name="nom" autoComplete="organization" defaultValue={v.nom} erreur={erreurs.nom} />
        <Champ label="Votre nom complet" name="responsable" autoComplete="name" defaultValue={v.responsable} erreur={erreurs.responsable} />
        <div className="duo-champs">
          <Champ label="Téléphone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+221 77 000 00 00" defaultValue={v.telephone} erreur={erreurs.telephone} />
          <Champ label="Ville" name="ville" autoComplete="address-level2" defaultValue={v.ville} erreur={erreurs.ville} />
        </div>
        <Champ label="E-mail" name="email" type="email" autoComplete="email" defaultValue={v.email} erreur={erreurs.email} />
        <Champ label="Mot de passe" name="motDePasse" type="password" autoComplete="new-password" erreur={erreurs.motDePasse} />
        <NoteDemo>Démonstration : inventez un mot de passe, il n’est pas enregistré.</NoteDemo>
        {erreurs.general && <p className="erreur" role="alert">{erreurs.general}</p>}
        <button className="bouton rouge plein" disabled={envoi}>Envoyer ma demande</button>
      </form>
    </Page>
  );
}

export function Demande() {
  const { setVendeur } = useMagasin();
  const [reponse, setReponse] = useState(null);
  const [erreur, setErreur] = useState(null);
  const voir = () => api.reponseDemande().then((r) => { setErreur(r.statut === 'en-attente' ? 'Pas encore de réponse. Nous vous préviendrons par SMS et par e-mail.' : null); setReponse(r); }).catch((e) => setErreur(e.message));
  if (reponse?.statut === 'validee') {
    return <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Ma boutique"><Bilan titre="Votre boutique est validée !"><p>Vous pouvez ajouter vos premiers produits.</p><Link to="/vendeur" className="bouton rouge plein" onClick={() => setVendeur(reponse.boutique)}>Ouvrir mon espace vendeur</Link></Bilan></Page>;
  }
  if (reponse?.statut === 'refusee') {
    return <Page retour="/vendre" texteRetour="Retour" titreCourt="Ma boutique"><Bilan type="echec" titre="Votre demande est à corriger"><p>Certaines informations doivent être corrigées avant l’ouverture de votre compte.</p>{reponse.motifs?.length > 0 && <ul className="motifs">{reponse.motifs.map((m) => <li key={m}>{m}</li>)}</ul>}<Link to="/vendre/creer" className="bouton rouge plein">Corriger ma demande</Link></Bilan></Page>;
  }
  return (
    <Page retour="/vendre/creer" texteRetour="Modifier mes informations" titreCourt="Demande envoyée">
      <Bilan type="attente" titre="Votre demande est envoyée"><p>Réponse sous 48 h, par SMS et par e-mail.</p>{erreur && <p className="petit-texte" role="status">{erreur}</p>}<button type="button" className="bouton rouge plein" onClick={voir}>Voir la réponse</button></Bilan>
    </Page>
  );
}

export function ConnexionVendeur() {
  const { vendeur, setVendeur } = useMagasin();
  if (vendeur) return <Navigate to="/vendeur" replace />;
  return (
    <Page retour="/vendre" texteRetour="Retour" titreCourt="Ma boutique" titre="J’ai déjà une boutique">
      <div className="carte formulaire etroit"><FormulaireConnexion connecter={async (t, m) => setVendeur(await api.connecterVendeur(t, m))} /></div>
    </Page>
  );
}
