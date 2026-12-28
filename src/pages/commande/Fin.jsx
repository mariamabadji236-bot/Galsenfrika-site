import { Link, useParams } from 'react-router-dom';
import Page, { Bilan, Etat } from '../../components/Page';
import { useDonnees, useMagasin } from '../../context/Magasin';
import { LIVRAISONS, PAIEMENTS } from '../../data/references';
import { api } from '../../services/api';
import { dateHeure, fcfa, masquer } from '../../services/outils';

const APERCU = import.meta.env.VITE_ROUTEUR === 'memoire';

const lignesRecu = (c) => [
  ['Payé avec', PAIEMENTS[c.paiement.moyen]],
  ['Référence', c.paiement.reference],
  ['Date', dateHeure(c.paiement.date ?? c.date)],
  ['Commande', c.numero],
  c.paiement.telephone && ['Numéro débité', masquer(c.paiement.telephone)],
  ...c.lignes.map((l) => [`${l.nom}${l.quantite > 1 ? ` × ${l.quantite}` : ''}`, fcfa(l.prix * l.quantite)]),
  [LIVRAISONS.find((l) => l.id === c.livraison).nom, c.fraisLivraison ? fcfa(c.fraisLivraison) : 'Gratuit'],
].filter(Boolean);

async function telechargerRecu(c) {
  await document.fonts?.ready;
  const lignes = [...lignesRecu(c), ['Total', fcfa(c.total)]];
  const toile = document.createElement('canvas');
  toile.width = 1080; toile.height = 420 + lignes.length * 74;
  const x = toile.getContext('2d');
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, toile.width, toile.height);
  x.fillStyle = '#8E1A16'; x.fillRect(0, 0, toile.width, 14);
  x.font = '700 52px "Newsreader Variable", serif'; x.fillText('GALSENFRIKA', 80, 120);
  x.fillStyle = '#231917'; x.font = '700 60px "Newsreader Variable", serif'; x.fillText('Paiement validé', 80, 220);
  x.fillText(fcfa(c.total), 80, 300);
  lignes.forEach(([a, b], i) => {
    const y = 390 + i * 74; const dernier = i === lignes.length - 1;
    x.font = `${dernier ? 700 : 500} 32px "Manrope Variable", sans-serif`;
    x.fillStyle = dernier ? '#231917' : '#6B5C59'; x.textAlign = 'left'; x.fillText(a, 80, y);
    x.fillStyle = '#231917'; x.textAlign = 'right'; x.fillText(b, 1000, y);
    x.fillStyle = '#EDE3DF'; x.fillRect(80, y + 24, 920, 2);
  });
  toile.toBlob((blob) => {
    const lien = document.createElement('a');
    lien.href = URL.createObjectURL(blob); lien.download = `recu-${c.numero}.png`; lien.click();
    setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
  });
}

export function Recu() {
  const { numero } = useParams();
  const { annoncer } = useMagasin();
  const { donnees: c, chargement, erreur } = useDonnees(() => api.commande(numero), [numero]);
  const telecharger = () => (APERCU ? annoncer({ texte: 'Le téléchargement fonctionne sur le site, pas dans cet aperçu.' }) : telechargerRecu(c).then(() => annoncer({ texte: 'Reçu téléchargé' })));
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Reçu">
      <Etat chargement={chargement} erreur={erreur}>
        {c && c.paiement.statut === 'paye' && (
          <Bilan titre="Paiement validé" large>
            <p className="montant">{fcfa(c.total)}</p>
            <dl className="details">{lignesRecu(c).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}<div className="total"><dt>Total</dt><dd>{fcfa(c.total)}</dd></div></dl>
            <Link to={`/compte/commandes/${numero}`} className="bouton rouge plein">Voir ma commande</Link>
            <button type="button" className="bouton contour plein" onClick={telecharger}>Télécharger le reçu</button>
          </Bilan>
        )}
        {c && c.paiement.statut !== 'paye' && <Bilan type="attente" titre="Paiement en attente"><p>Cette commande n’a pas encore été payée.</p><Link to="/panier" className="bouton rouge plein">Retour au panier</Link></Bilan>}
      </Etat>
    </Page>
  );
}

export function Merci() {
  const { numero } = useParams();
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Confirmation">
      <Bilan titre="Merci, votre commande est confirmée !">
        <p>Numéro de commande : <strong>{numero}</strong></p>
        <Link to={`/compte/commandes/${numero}`} className="bouton rouge plein">Suivre ma commande</Link>
        <Link to="/catalogue" className="bouton contour plein">Continuer mes achats</Link>
      </Bilan>
    </Page>
  );
}
