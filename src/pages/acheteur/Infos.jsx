import { useState } from 'react';
import { Link } from 'react-router-dom';
import Champ, { requis, verifier } from '../../components/Champ';
import Icone from '../../components/Icone';
import Page, { Bilan } from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { LIVRAISONS } from '../../data/references';
import { api } from '../../services/api';
import { fcfa, imageUrl } from '../../services/outils';

export function Menu() {
  const { vendeur } = useMagasin();
  const liens = [['/', 'Accueil'], ['/catalogue', 'Catalogue'], ['/marques', 'Marques locales'], ['/panier', 'Panier'], ['/favoris', 'Mes favoris'], ['/compte', 'Mes commandes'], ['/connexion', 'Mon compte'], [vendeur ? '/vendeur' : '/vendre', 'Espace vendeur']];
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Menu">
      <nav className="menu-plein" aria-label="Menu">{liens.map(([vers, nom]) => <Link key={nom} to={vers}>{nom}<Icone nom="droite" /></Link>)}</nav>
      <Link to="/vendre" className="bouton rouge plein">Devenir vendeur</Link>
    </Page>
  );
}

const MISSION = [
  ['boutique', 'Valoriser le textile local', 'Mettre en lumière le savoir-faire textile sénégalais auprès d’un public large.'],
  ['recu', 'Soutenir les marques sénégalaises', 'Offrir une vitrine claire et accessible aux ateliers et créateurs locaux.'],
  ['valide', 'Prix et provenance transparents', 'Afficher uniquement les informations vérifiées sur la matière, l’origine et les tarifs.'],
];
export function APropos() {
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="À propos">
      <div className="deux-colonnes">
        <img className="grande-image" src={imageUrl('images/a-propos.jpg')} alt="Boîte GALSENFRIKA, bobines de fil et fleurs de coton" />
        <div>
          <h1 className="titre-page">Notre mission</h1>
          <ul className="missions">{MISSION.map(([i, t, d]) => <li key={t} className="carte"><span className={`carre ${i}`}><Icone nom={i} /></span><div><strong>{t}</strong><p>{d}</p></div></li>)}</ul>
          <div className="boutons"><Link to="/catalogue" className="bouton rouge">Explorer le catalogue</Link><Link to="/vendre" className="bouton contour">Devenir partenaire</Link></div>
        </div>
      </div>
    </Page>
  );
}

export function Contact() {
  const [erreurs, setErreurs] = useState({});
  const [etat, setEtat] = useState('saisie');
  async function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, { nom: requis('Indiquez votre nom.'), contact: requis('Indiquez un téléphone ou un e-mail.'), message: requis('Écrivez votre message.') });
    setErreurs(r.erreurs);
    if (!r.ok) return;
    try { await api.envoyerMessage(r.valeurs); setEtat('envoye'); } catch (x) { setErreurs({ general: x.message }); }
  }
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Contact" titre={etat === 'saisie' ? 'Nous contacter' : undefined}>
      {etat === 'envoye' ? <Bilan titre="Votre message est envoyé"><p>Nous vous répondrons dès que possible.</p><Link to="/" className="bouton rouge plein">Retour à l’accueil</Link></Bilan> : (
        <form className="carte formulaire etroit" onSubmit={envoyer} noValidate>
          <Champ label="Votre nom" name="nom" autoComplete="name" erreur={erreurs.nom} />
          <Champ label="Téléphone ou e-mail" name="contact" erreur={erreurs.contact} />
          <Champ label="Votre message" name="message" rows={5} erreur={erreurs.message} />
          {erreurs.general && <p className="erreur" role="alert">{erreurs.general}</p>}
          <button className="bouton rouge plein">Envoyer</button>
        </form>
      )}
    </Page>
  );
}

export function Conditions() {
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Conditions" titre="Conditions de vente et de livraison" className="texte-long">
      <h2>Livraison</h2>
      <ul>{LIVRAISONS.map((l) => <li key={l.id}><strong>{l.nom}</strong> : {l.detail.toLowerCase()}, {l.prix ? fcfa(l.prix) : 'gratuit'}.</li>)}</ul>
      <h2>Prix</h2>
      <p>Les prix sont affichés en francs CFA. Le total, livraison comprise, est toujours indiqué avant le paiement.</p>
      <h2>Paiement</h2>
      <p>Vous pouvez payer avec Wave, Orange Money ou une carte bancaire (Visa, Mastercard).</p>
      <h2>Suivi</h2>
      <p>Chaque commande a un numéro et peut être suivie depuis la page <Link to="/compte">Mes commandes</Link> : reçue, préparée, en route, livrée.</p>
      <h2>Une question ?</h2>
      <p>Écrivez-nous depuis la page <Link to="/contact">Contact</Link>.</p>
    </Page>
  );
}

export function Introuvable() {
  return <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Page introuvable"><Bilan type="echec" titre="Cette page n’existe pas"><p>Le lien est peut-être ancien ou mal écrit.</p><Link to="/catalogue" className="bouton rouge plein">Voir le catalogue</Link></Bilan></Page>;
}
