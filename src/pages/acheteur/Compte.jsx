import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import Champ, { requis, verifier } from '../../components/Champ';
import Page, { Etat } from '../../components/Page';
import Suivi from '../../components/Suivi';
import LignesCommande from '../../components/LignesCommande';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { ETATS, LIVRAISONS, PAIEMENTS, rangEtat } from '../../data/references';
import { api, MODE_DEMO } from '../../services/api';
import { dateCourte, fcfa, pluriel, telephoneValide } from '../../services/outils';

export function FormulaireConnexion({ bouton = 'Se connecter', connecter }) {
  const [erreurs, setErreurs] = useState({});
  const [aide, setAide] = useState(false);
  async function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, { telephone: (v) => (telephoneValide(v) ? null : 'Entrez un numéro sénégalais, par exemple 77 456 78 90.'), motDePasse: requis('Entrez votre mot de passe.') });
    setErreurs(r.erreurs);
    if (!r.ok) return;
    try { await connecter(r.valeurs.telephone, r.valeurs.motDePasse); } catch (x) { setErreurs({ general: x.message }); }
  }
  return (
    <form onSubmit={envoyer} noValidate>
      <Champ label="Numéro de téléphone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+221 77 000 00 00" erreur={erreurs.telephone} />
      <Champ label="Mot de passe" name="motDePasse" type="password" autoComplete="current-password" erreur={erreurs.motDePasse} />
      {MODE_DEMO && <p className="note-demo">Démonstration : n’importe quel mot de passe fonctionne. N’utilisez pas un vrai mot de passe.</p>}
      {erreurs.general && <p className="erreur" role="alert">{erreurs.general}</p>}
      <button className="bouton rouge plein">{bouton}</button>
      <button type="button" className="lien-rouge" onClick={() => setAide(true)}>Mot de passe oublié ?</button>
      {aide && <p className="petit-texte">Écrivez-nous depuis la page <Link to="/contact">Contact</Link> avec votre numéro de téléphone.</p>}
    </form>
  );
}

export function Connexion() {
  const { setAcheteur, acheteur } = useMagasin();
  const aller = useNavigate();
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Mon compte" titre="Mon compte">
      {acheteur ? <Profil /> : <div className="carte formulaire etroit"><h2>J’ai déjà un compte</h2><FormulaireConnexion connecter={async (t, m) => { setAcheteur(await api.connecterAcheteur(t, m)); aller('/compte'); }} /></div>}
    </Page>
  );
}

function Profil() {
  const { acheteur, setAcheteur } = useMagasin();
  if (!acheteur) return <div className="carte profil"><strong>Vous n’êtes pas connecté</strong><p>Connectez-vous pour retrouver vos commandes sur tous vos appareils.</p><Link to="/connexion" className="bouton contour plein">Se connecter</Link></div>;
  return (
    <div className="carte profil">
      <strong>{acheteur.prenom} {acheteur.nom}</strong><p>{acheteur.telephone}</p><p>{acheteur.adresse}</p>
      <button type="button" className="lien-rouge" onClick={() => { api.deconnecterAcheteur().catch(() => {}); setAcheteur(null); }}>Se déconnecter</button>
    </div>
  );
}

const modeLivraison = (c) => LIVRAISONS.find((l) => l.id === c.livraison)?.nom;

export function Compte() {
  const { donnees, chargement, erreur } = useDonnees(() => api.mesCommandes());
  const { acheteur } = useMagasin();
  // Avec un vrai serveur, un visiteur non connecté n'a pas d'historique : on l'invite à se connecter.
  const cacherErreur = erreur && !acheteur && !MODE_DEMO;
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Mes commandes" titre="Mon compte">
      <div className="compte">
        <aside><nav className="menu-compte" aria-label="Mon compte"><Link to="/compte" aria-current="page">Mes commandes</Link><Link to="/favoris">Mes favoris</Link></nav><Profil /></aside>
        <section>
          <h2 className="titre-section">Mes commandes</h2>
          <Etat chargement={chargement} erreur={cacherErreur ? null : erreur}>
            {(donnees ?? []).map((c) => (
              <article key={c.numero} className="carte commande">
                <div className="commande-tete"><div><strong>{c.numero}</strong><small>{pluriel(c.articles, 'article')} · {modeLivraison(c)}</small></div><strong className="prix-serif">{fcfa(c.total)}</strong></div>
                <Suivi rang={rangEtat(c.etat)} />
                <Link to={`/compte/commandes/${c.numero}`} className="lien-rouge">Voir le détail</Link>
              </article>
            ))}
            {!donnees?.length && <div className="vide"><h2>Aucune commande</h2><p>Vos commandes apparaîtront ici.</p><Link to="/catalogue" className="bouton rouge">Découvrir le catalogue</Link></div>}
          </Etat>
        </section>
      </div>
    </Page>
  );
}

export function Commande() {
  const { numero } = useParams();
  const { donnees: c, chargement, erreur } = useDonnees(() => api.commande(numero), [numero]);
  const rang = c ? rangEtat(c.etat) : 0;
  return (
    <Page retour="/compte" texteRetour="Retour à mes commandes" titreCourt="Ma commande" titre={`Commande ${numero}`} intro={c ? dateCourte(c.date) : ' '}>
      <Etat chargement={chargement} erreur={erreur}>
        {c && (
          <div className="deux-colonnes detail-commande">
            <section className="carte">
              <h2>Suivi</h2>
              <ol className="suivi-vertical">{ETATS.map((e, i) => <li key={e.id} className={i <= rang ? 'fait' : ''} aria-current={i === rang ? 'step' : undefined}>{e.acheteur}</li>)}</ol>
              <h2>Livraison</h2>
              <p>{modeLivraison(c)}<br />{c.client.prenom} {c.client.nom} · {c.client.telephone}{c.livraison !== 'retrait' && <><br />{c.client.adresse}, {c.client.region}</>}</p>
            </section>
            <section className="carte">
              <h2>Articles</h2>
              <LignesCommande commande={c} />
              <p className="petit-texte">Payé avec {PAIEMENTS[c.paiement.moyen]}</p>
              {c.paiement.reference && <Link to={`/commande/recu/${c.numero}`} className="lien-rouge">Voir le reçu</Link>}
            </section>
          </div>
        )}
      </Etat>
    </Page>
  );
}

export function Favoris() {
  const { produits, favoris, chargement, erreur } = useMagasin();
  const liste = produits.filter((p) => favoris.includes(p.id));
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Mes favoris" titre="Mes favoris">
      <Etat chargement={chargement} erreur={erreur}>
        {liste.length ? <div className="grille-7">{liste.map((p) => <CarteProduit key={p.id} produit={p} compacte />)}</div> : <div className="vide"><h2>Aucun favori</h2><p>Touchez le cœur d’un produit pour le retrouver ici.</p><Link to="/catalogue" className="bouton rouge">Découvrir le catalogue</Link></div>}
      </Etat>
    </Page>
  );
}
