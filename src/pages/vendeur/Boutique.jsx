import { useState } from 'react';
import Champ, { requis, verifier } from '../../components/Champ';
import DiagrammeVentes from '../../components/DiagrammeVentes';
import { Etat } from '../../components/Page';
import { useDonnees, useMagasin } from '../../context/Magasin';
import { api } from '../../services/api';
import { fcfa, telephoneLisible, telephoneValide } from '../../services/outils';
import PageVendeur from './PageVendeur';

export function Ventes() {
  const { donnees: v, chargement, erreur } = useDonnees(() => api.ventes());
  return (
    <PageVendeur titre="Mes ventes" titreCourt="Ventes">
      <Etat chargement={chargement} erreur={erreur}>
        {v && (
          <>
            <div className="chiffres">
              <div className="carte"><span>Ventes du mois</span><strong>{fcfa(v.duMois)}</strong></div>
              <div className="carte"><span>Commandes livrées</span><strong>{v.livrees}</strong></div>
              <div className="carte"><span>Article le plus vendu</span><strong>{v.meilleur ?? '—'}</strong></div>
            </div>
            <DiagrammeVentes mois={v.mois} />
          </>
        )}
      </Etat>
    </PageVendeur>
  );
}

export function MaBoutique() {
  const { vendeur, setVendeur, rechargerCatalogue, annoncer } = useMagasin();
  const [erreurs, setErreurs] = useState({});
  async function envoyer(e) {
    e.preventDefault();
    const r = verifier(e.currentTarget, { nom: requis('Indiquez le nom de la boutique.'), telephone: (t) => (telephoneValide(t) ? null : 'Vérifiez le numéro de téléphone.'), ville: requis('Indiquez votre ville.'), email: (m) => (/^\S+@\S+\.\S+$/.test(m) ? null : 'Vérifiez l’adresse e-mail.') });
    setErreurs(r.erreurs);
    if (!r.ok) return;
    try { setVendeur(await api.enregistrerBoutique({ ...r.valeurs, telephone: telephoneLisible(r.valeurs.telephone) })); rechargerCatalogue(); annoncer({ texte: 'Boutique enregistrée' }); } catch (x) { setErreurs({ general: x.message }); }
  }
  return (
    <PageVendeur titre="Ma boutique">
      <form className="carte formulaire moyen" onSubmit={envoyer} noValidate>
        <Champ label="Nom de la boutique" name="nom" defaultValue={vendeur.nom} erreur={erreurs.nom} />
        <Champ label="Présentation" name="presentation" defaultValue={vendeur.presentation} />
        <div className="duo-champs"><Champ label="Téléphone" name="telephone" type="tel" defaultValue={vendeur.telephone} erreur={erreurs.telephone} /><Champ label="Ville" name="ville" defaultValue={vendeur.ville} erreur={erreurs.ville} /></div>
        <Champ label="E-mail" name="email" type="email" defaultValue={vendeur.email} erreur={erreurs.email} />
        {erreurs.general && <p className="erreur" role="alert">{erreurs.general}</p>}
        <button className="bouton rouge plein">Enregistrer</button>
      </form>
    </PageVendeur>
  );
}
