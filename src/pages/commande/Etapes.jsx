import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { PageAchat, Recapitulatif } from '../../components/Achat';
import Champ, { requis, verifier } from '../../components/Champ';
import Page from '../../components/Page';
import { useMagasin } from '../../context/Magasin';
import { LIVRAISONS, REGIONS } from '../../data/references';
import { api } from '../../services/api';
import { fcfa, telephoneLisible, telephoneValide } from '../../services/outils';
import { FormulaireConnexion } from '../acheteur/Compte';

/** Renvoie l'étape à laquelle il faut revenir si une information manque. */
export function useEtapeManquante(besoinInfos) {
  const { lignes, chargement, achat } = useMagasin();
  if (chargement) return null;
  if (!lignes.length) return '/panier';
  if (besoinInfos && !achat.infos) return '/commande/informations';
  return null;
}

export function CommentCommander() {
  const { setAcheteur } = useMagasin();
  const aller = useNavigate();
  const manque = useEtapeManquante();
  if (manque) return <Navigate to={manque} replace />;
  return (
    <Page retour="/panier" texteRetour="Retour au panier" titreCourt="Commande" titre="Comment voulez-vous commander ?" intro="Un compte permet de suivre vos commandes. Vous pouvez aussi commander sans compte.">
      <div className="deux-colonnes egales">
        <section className="carte formulaire"><h2>J’ai déjà un compte</h2><FormulaireConnexion connecter={async (t, m) => { setAcheteur(await api.connecterAcheteur(t, m)); aller('/commande/informations'); }} /></section>
        <section className="carte formulaire invite"><h2>Commander en invité</h2><p>Aucun compte requis. Vous indiquez seulement vos coordonnées pour la livraison.</p><Link to="/commande/informations" className="bouton contour plein">Commander en invité</Link></section>
      </div>
    </Page>
  );
}

export function Informations() {
  const { achat, majAchat, acheteur } = useMagasin();
  const aller = useNavigate();
  const [erreurs, setErreurs] = useState({});
  const manque = useEtapeManquante();
  if (manque) return <Navigate to={manque} replace />;
  const v = achat.infos ?? acheteur ?? {};
  function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, {
      prenom: requis('Indiquez votre prénom.'), nom: requis('Indiquez votre nom.'),
      telephone: (t) => (telephoneValide(t) ? null : 'Entrez un numéro sénégalais, par exemple 77 456 78 90.'),
      adresse: requis('Indiquez votre adresse ou un repère.'), ville: requis('Indiquez votre ville.'),
    });
    setErreurs(r.erreurs);
    if (!r.ok) return;
    majAchat({ infos: { ...r.valeurs, telephone: telephoneLisible(r.valeurs.telephone) } });
    aller('/commande/livraison');
  }
  return (
    <PageAchat etape={1} retour="/panier" texteRetour="Retour au panier" titre="Vos informations" recap={<Recapitulatif><button form="infos" className="bouton rouge plein">Continuer</button></Recapitulatif>}>
      <form id="infos" className="carte formulaire" onSubmit={envoyer} noValidate>
        <div className="duo-champs">
          <Champ label="Prénom" name="prenom" autoComplete="given-name" defaultValue={v.prenom} erreur={erreurs.prenom} />
          <Champ label="Nom" name="nom" autoComplete="family-name" defaultValue={v.nom} erreur={erreurs.nom} />
        </div>
        <Champ label="Téléphone" name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+221 77 000 00 00" defaultValue={v.telephone} erreur={erreurs.telephone} />
        <Champ label="Adresse" name="adresse" autoComplete="street-address" placeholder="Quartier, rue ou repère" defaultValue={v.adresse} erreur={erreurs.adresse} />
        <div className="duo-champs">
          <Champ label="Région" name="region" options={REGIONS} defaultValue={v.region ?? 'Dakar'} />
          <Champ label="Ville" name="ville" autoComplete="address-level2" defaultValue={v.ville} erreur={erreurs.ville} />
        </div>
      </form>
    </PageAchat>
  );
}

export function Livraison() {
  const { achat, majAchat } = useMagasin();
  const aller = useNavigate();
  const manque = useEtapeManquante(true);
  if (manque) return <Navigate to={manque} replace />;
  // La livraison en 24 h n'existe qu'à Dakar.
  const possible = (l) => l.id !== 'rapide' || achat.infos?.region === 'Dakar';
  const choisie = possible({ id: achat.livraison }) ? achat.livraison : 'domicile';
  return (
    <PageAchat etape={2} retour="/commande/informations" texteRetour="Retour aux informations" titre="Comment voulez-vous recevoir votre commande ?" recap={(
      <Recapitulatif avecLivraison><button type="button" className="bouton rouge plein" onClick={() => { majAchat({ livraison: choisie }); aller('/commande/paiement'); }}>Continuer vers le paiement</button></Recapitulatif>
    )}>
      <div className="options-liste" role="radiogroup" aria-label="Mode de livraison">
        {LIVRAISONS.map((l) => (
          <label key={l.id} className={`carte option ${possible(l) ? '' : 'bloquee'}`}>
            <input type="radio" name="livraison" checked={choisie === l.id} disabled={!possible(l)} onChange={() => majAchat({ livraison: l.id })} />
            <span><strong>{l.nom}</strong><small>{l.detail}</small></span>
            <b>{l.prix ? fcfa(l.prix) : 'Gratuit'}</b>
          </label>
        ))}
      </div>
    </PageAchat>
  );
}
