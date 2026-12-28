import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LignesCommande from '../../components/LignesCommande';
import { Etat } from '../../components/Page';
import Suivi from '../../components/Suivi';
import { useDonnees, useMagasin } from '../../context/Magasin';
import { ETATS, rangEtat } from '../../data/references';
import { api } from '../../services/api';
import { fcfa, pluriel } from '../../services/outils';
import PageVendeur from './PageVendeur';

const TON = { recue: ['Nouvelle', 'peche'], preparee: ['Préparée', 'peche'], 'en-route': ['En route', 'peche'], livree: ['Livrée', 'vert'] };

export function LigneCommande({ commande: c, active }) {
  const [texte, ton] = TON[c.etat];
  return (
    <Link to={`/vendeur/commandes/${c.numero}`} className="ligne-commande" aria-current={active ? 'true' : undefined}>
      <div><strong>{c.numero}</strong><small>{c.client.prenom} {c.client.nom} · {pluriel(c.articles, 'article')}</small></div>
      <span>{fcfa(c.total)}</span><span className={`badge ${ton}`}>{texte}</span>
    </Link>
  );
}

export default function Commandes() {
  const { numero } = useParams();
  const { donnees, chargement, erreur, recharger } = useDonnees(() => api.commandesVendeur());
  const { annoncer } = useMagasin();
  const [envoi, setEnvoi] = useState(false);
  const choisie = donnees?.find((c) => c.numero === numero) ?? (numero ? null : donnees?.[0]);
  const rang = choisie ? rangEtat(choisie.etat) : 0;
  const suivant = ETATS[rang + 1];
  async function avancer() {
    setEnvoi(true);
    try { await api.changerEtat(choisie.numero, suivant.id); recharger(); annoncer({ texte: `${choisie.numero} : ${suivant.nom.toLowerCase()}` }); } catch (e) { annoncer({ texte: e.message }); }
    setEnvoi(false);
  }
  return (
    <PageVendeur titre="Commandes" retour={numero ? '/vendeur/commandes' : '/vendeur'} texteRetour={numero ? 'Retour aux commandes' : 'Retour au tableau de bord'}>
      <Etat chargement={chargement && !donnees} erreur={erreur}>
        {donnees?.length ? (
          <div className={`vendeur-commandes ${numero ? 'avec-detail' : ''}`}>
            <section className="carte liste-commandes">{donnees.map((c) => <LigneCommande key={c.numero} commande={c} active={c === choisie} />)}</section>
            {choisie && (
              <section className="carte detail">
                <h2>Commande {choisie.numero}</h2>
                <Suivi rang={rang} />
                <LignesCommande commande={choisie} vendeur />
                {choisie.partagee && <p className="petit-texte">Cette commande contient aussi des articles d’autres boutiques.</p>}
                <address><strong>{choisie.client.prenom} {choisie.client.nom}</strong><br /><a href={`tel:${choisie.client.telephone.replace(/\s/g, '')}`}>{choisie.client.telephone}</a><br />{choisie.livraison === 'retrait' ? 'Retrait sur place' : `${choisie.client.adresse}, ${choisie.client.region}`}</address>
                {suivant && <button type="button" className="bouton rouge plein" disabled={envoi} onClick={avancer}>{ETATS[rang].action}</button>}
              </section>
            )}
            {!choisie && <section className="carte vide"><p>Cette commande est introuvable.</p></section>}
          </div>
        ) : <div className="carte vide"><h2>Aucune commande</h2><p>Vos commandes apparaîtront ici dès le premier achat.</p></div>}
      </Etat>
    </PageVendeur>
  );
}
