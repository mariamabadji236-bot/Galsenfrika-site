import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { NoteDemo, PageAchat, Recapitulatif } from '../../components/Achat';
import Champ, { requis, verifier } from '../../components/Champ';
import Icone from '../../components/Icone';
import Page, { Bilan, Etat } from '../../components/Page';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { api, MODE_DEMO } from '../../services/api';
import { fcfa, imageUrl, masquer, telephoneLisible, telephoneValide } from '../../services/outils';
import { useEtapeManquante } from './Etapes';

const LogoPaiement = ({ moyen, alt = '' }) => <img className="logo-paiement" src={imageUrl(`images/${moyen}.png`)} alt={alt} width="52" height="52" />;

/** Crée la commande (une seule fois) puis lance le paiement. */
function usePayer() {
  const { achat, lignes, viderPanier, majAchat } = useMagasin();
  const aller = useNavigate();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  async function payer(moyen, telephone) {
    if (envoi) return;
    setEnvoi(true); setErreur(null);
    try {
      const commande = await api.creerCommande({
        client: achat.infos, livraison: achat.livraison,
        lignes: lignes.map(({ produitId, taille, couleur, quantite }) => ({ produitId, taille, couleur, quantite })),
      });
      const paiement = await api.lancerPaiement(commande.numero, { moyen, telephone });
      // Avec un vrai prestataire, le serveur renvoie l'adresse de sa page de paiement sécurisée.
      if (paiement?.redirection) { window.location.assign(paiement.redirection); return; }
      if (moyen === 'carte') {
        await api.confirmerPaiement(commande.numero, {});
        aller(`/commande/merci/${commande.numero}`, { replace: true });
        viderPanier(); majAchat({ infos: null, livraison: 'domicile' });
      } else aller(`/commande/paiement/${moyen}/${commande.numero}`);
    } catch (e) { setErreur(e.message); setEnvoi(false); }
  }
  return { payer, envoi, erreur };
}

export function ChoixPaiement() {
  const manque = useEtapeManquante(true);
  if (manque) return <Navigate to={manque} replace />;
  const Choix = ({ vers, icone, nom, detail }) => (
    <Link to={vers} className="carte option"><span className="carre"><Icone nom={icone} /></span><span><strong>{nom}</strong><small>{detail}</small></span><Icone nom="droite" /></Link>
  );
  return (
    <PageAchat etape={3} retour="/commande/livraison" texteRetour="Retour à la livraison" titre="Comment voulez-vous payer ?" recap={<Recapitulatif avecLivraison />}>
      <div className="options-liste">
        <Choix vers="/commande/paiement/mobile" icone="telephone" nom="Mobile money" detail="Wave ou Orange Money" />
        <Choix vers="/commande/paiement/carte" icone="carte" nom="Carte bancaire" detail="Visa, Mastercard" />
      </div>
    </PageAchat>
  );
}

export function MobileMoney() {
  const { achat, acheteur, sousTotal, livraison } = useMagasin();
  const [moyen, setMoyen] = useState('wave');
  const [erreurs, setErreurs] = useState({});
  const { payer, envoi, erreur } = usePayer();
  const manque = useEtapeManquante(true);
  if (manque) return <Navigate to={manque} replace />;
  function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, { telephone: (t) => (telephoneValide(t) ? null : 'Entrez un numéro sénégalais, par exemple 77 456 78 90.') });
    setErreurs(r.erreurs);
    if (r.ok) payer(moyen, telephoneLisible(r.valeurs.telephone));
  }
  return (
    <PageAchat etape={3} retour="/commande/paiement" texteRetour="Changer de moyen de paiement" titre="Payer par mobile money" recap={(
      <Recapitulatif avecLivraison><button form="mobile" className="bouton rouge plein" disabled={envoi}>{envoi ? 'Un instant…' : `Payer ${fcfa(sousTotal + livraison.prix)}`}</button></Recapitulatif>
    )}>
      <form id="mobile" className="options-liste" onSubmit={envoyer} noValidate>
        {[['wave', 'Wave'], ['orange-money', 'Orange Money']].map(([id, nom]) => (
          <label key={id} className={`carte option ${id}`}><input type="radio" name="moyen" checked={moyen === id} onChange={() => setMoyen(id)} /><LogoPaiement moyen={id} /><span><strong>{nom}</strong><small>Vous validez sur votre téléphone</small></span></label>
        ))}
        <div className="carte formulaire">
          <Champ label={`Numéro ${moyen === 'wave' ? 'Wave' : 'Orange Money'}`} name="telephone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={(achat.infos ?? acheteur)?.telephone} erreur={erreurs.telephone} />
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
          <NoteDemo>Démonstration : aucun argent n’est débité.</NoteDemo>
        </div>
      </form>
    </PageAchat>
  );
}

const chiffres = (v) => v.replace(/\D/g, '');
function carteValide(v) {
  const n = chiffres(v);
  if (n.length < 13 || n.length > 19) return false;
  return [...n].reverse().reduce((s, c, i) => { let x = Number(c); if (i % 2) { x *= 2; if (x > 9) x -= 9; } return s + x; }, 0) % 10 === 0;
}
function dateValide(v) {
  const m = v.match(/^(\d\d)\s*\/\s*(\d\d)$/);
  if (!m || m[1] < 1 || m[1] > 12) return false;
  return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date();
}

export function Carte() {
  const { sousTotal, livraison } = useMagasin();
  const [erreurs, setErreurs] = useState({});
  const { payer, envoi, erreur } = usePayer();
  const manque = useEtapeManquante(true);
  if (manque && !envoi) return <Navigate to={manque} replace />;
  function envoyer(e) {
    e.preventDefault();
    if (MODE_DEMO) {
      const r = verifier(e.currentTarget, {
        numero: (v) => (carteValide(v) ? null : 'Vérifiez le numéro de carte.'), expiration: (v) => (dateValide(v) ? null : 'Date au format MM/AA, non dépassée.'),
        cvc: (v) => (/^\d{3,4}$/.test(v) ? null : '3 chiffres au dos de la carte.'), titulaire: requis('Indiquez le nom écrit sur la carte.'),
      });
      setErreurs(r.erreurs);
      if (!r.ok) return;
    }
    // Les données de la carte ne quittent jamais cette page : elles ne sont ni envoyées ni enregistrées.
    payer('carte');
  }
  const formater = (e) => { e.target.value = chiffres(e.target.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '); };
  const formaterDate = (e) => { const n = chiffres(e.target.value).slice(0, 4); e.target.value = n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n; };
  return (
    <PageAchat etape={3} retour="/commande/paiement" texteRetour="Changer de moyen de paiement" titre="Payer par carte bancaire" recap={(
      <Recapitulatif avecLivraison><button form="carte" className="bouton rouge plein" disabled={envoi}>{envoi ? 'Un instant…' : `Payer ${fcfa(sousTotal + livraison.prix)}`}</button></Recapitulatif>
    )}>
      <form id="carte" className="carte formulaire" onSubmit={envoyer} noValidate autoComplete="off">
        {MODE_DEMO ? (
          <>
            <NoteDemo>Démonstration : n’entrez pas votre vraie carte. Utilisez le numéro de test 4242 4242 4242 4242.</NoteDemo>
            <Champ label="Numéro de carte" name="numero" inputMode="numeric" placeholder="0000 0000 0000 0000" onInput={formater} erreur={erreurs.numero} />
            <div className="duo-champs">
              <Champ label="Date d’expiration" name="expiration" inputMode="numeric" placeholder="MM/AA" onInput={formaterDate} erreur={erreurs.expiration} />
              <Champ label="CVC" name="cvc" inputMode="numeric" maxLength={4} placeholder="123" erreur={erreurs.cvc} />
            </div>
            <Champ label="Nom sur la carte" name="titulaire" erreur={erreurs.titulaire} />
          </>
        ) : <p>Vous allez être dirigé vers la page sécurisée de notre partenaire de paiement pour saisir votre carte.</p>}
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
      </form>
    </PageAchat>
  );
}

function useConfirmation(numero) {
  const { viderPanier, majAchat } = useMagasin();
  const aller = useNavigate();
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(null);
  return {
    envoi, erreur,
    async confirmer(donnees) {
      setEnvoi(true); setErreur(null);
      try {
        const c = await api.confirmerPaiement(numero, donnees);
        if (c.paiement.statut === 'paye') {
          aller(`/commande/recu/${numero}`, { replace: true });
          viderPanier(); majAchat({ infos: null, livraison: 'domicile' });
        } else if (c.paiement.statut === 'echoue') aller(`/commande/paiement/echec/${numero}`, { replace: true });
        else { setErreur('Le paiement n’est pas encore confirmé. Validez sur votre téléphone puis réessayez.'); setEnvoi(false); }
      } catch (e) { setErreur(e.message); setEnvoi(false); }
    },
    async annuler() { await api.annulerPaiement(numero).catch(() => {}); aller('/commande/paiement/mobile', { replace: true }); },
  };
}

function Details({ commande: c }) {
  return (
    <dl className="details">
      <div><dt>Montant</dt><dd className="prix-serif">{fcfa(c.total)}</dd></div>
      <div><dt>Marchand</dt><dd>GALSENFRIKA</dd></div>
      <div><dt>Commande</dt><dd>{c.numero}</dd></div>
      <div><dt>Numéro</dt><dd>{masquer(c.paiement.telephone)}</dd></div>
    </dl>
  );
}

function PagePaiement({ children }) {
  const { numero } = useParams();
  const { donnees, chargement, erreur } = useDonnees(() => api.commande(numero), [numero]);
  return (
    <Page retour="/commande/paiement/mobile" texteRetour="Retour au paiement" titreCourt="Paiement">
      <Etat chargement={chargement} erreur={erreur}>
        {donnees && (donnees.paiement.statut === 'paye' ? <Navigate to={`/commande/recu/${numero}`} replace /> : children(donnees))}
      </Etat>
    </Page>
  );
}

export function Wave() {
  const { numero } = useParams();
  const { confirmer, annuler, envoi, erreur } = useConfirmation(numero);
  return (
    <PagePaiement>
      {(c) => (
        <section className="carte ecran-paiement wave">
          <LogoPaiement moyen="wave" alt="Wave" />
          <h1>Confirmez sur votre téléphone</h1>
          <p className="attente-wave"><span className="rond-attente" /> En attente de votre confirmation</p>
          <Details commande={c} />
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
          <button type="button" className="bouton bleu plein" disabled={envoi} onClick={() => confirmer({})}>J’ai validé sur Wave</button>
          <button type="button" className="bouton lien" onClick={annuler}>Annuler le paiement</button>
          <NoteDemo>Démonstration : aucune demande n’est envoyée sur votre téléphone. Appuyez sur « J’ai validé ».</NoteDemo>
        </section>
      )}
    </PagePaiement>
  );
}

export function OrangeMoney() {
  const { numero } = useParams();
  const { confirmer, annuler, envoi, erreur } = useConfirmation(numero);
  const [code, setCode] = useState('');
  return (
    <PagePaiement>
      {(c) => (
        <form className="carte ecran-paiement orange" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) confirmer({ code }); }}>
          <LogoPaiement moyen="orange-money" alt="Orange Money" />
          <h1>Saisissez votre code de paiement</h1>
          <p>Composez #144# sur votre téléphone pour obtenir un code à 4 chiffres.</p>
          <label className="code"><span className="sr">Code de paiement à 4 chiffres</span>
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={code} onChange={(e) => setCode(chiffres(e.target.value))} autoFocus />
            <span aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i === code.length ? 'ici' : ''}>{code[i] ?? ''}</i>)}</span>
          </label>
          <Details commande={c} />
          {erreur && <p className="erreur" role="alert">{erreur}</p>}
          <button className="bouton rouge plein" disabled={envoi || code.length < 4}>Valider</button>
          <button type="button" className="bouton lien" onClick={annuler}>Annuler le paiement</button>
          <NoteDemo>Démonstration : tapez 4 chiffres au hasard. 0000 montre un paiement refusé.</NoteDemo>
        </form>
      )}
    </PagePaiement>
  );
}

export function Echec() {
  return (
    <Page retour="/panier" texteRetour="Retour au panier" titreCourt="Paiement">
      <Bilan type="echec" titre="Le paiement n’a pas abouti">
        <p>Rien n’a été débité. Vérifiez votre solde et votre numéro, puis réessayez. Votre panier est toujours là.</p>
        <Link to="/commande/paiement/mobile" className="bouton rouge plein">Réessayer</Link>
        <Link to="/commande/paiement" className="bouton contour plein">Changer de moyen de paiement</Link>
      </Bilan>
    </Page>
  );
}
