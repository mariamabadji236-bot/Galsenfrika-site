import { fcfa } from '../services/outils';

const MOIS = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
const NOMS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const court = (n) => (n >= 1000 ? `${String(Math.round(n / 100) / 10).replace('.', ',')} k` : String(n));

/** Arrondit le haut de l'axe à une valeur lisible (10 000, 20 000, 40 000…). */
function plafond(max) {
  const base = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 10].map((k) => k * base).find((v) => v >= max);
}

/** Diagramme des ventes de l'année en cours, de janvier à décembre. */
export default function DiagrammeVentes({ mois }) {
  const maintenant = new Date();
  const annee = maintenant.getFullYear();
  const montants = MOIS.map(() => 0);
  mois.forEach((m) => {
    const d = new Date(m.mois);
    if (d.getFullYear() === annee) montants[d.getMonth()] = m.montant;
  });
  const total = montants.reduce((s, v) => s + v, 0);
  const haut = plafond(Math.max(1000, ...montants));
  const meilleur = montants.indexOf(Math.max(...montants));
  const actuel = maintenant.getMonth();

  return (
    <section className="carte diagramme">
      <div className="diagramme-tete"><h2>Ventes par mois en {annee}</h2><p>Total : <strong>{fcfa(total)}</strong></p></div>
      <div className="diagramme-zone">
        <div className="diagramme-axe" aria-hidden="true">{[4, 3, 2, 1, 0].map((i) => <span key={i} style={{ bottom: `${i * 25}%` }}>{court((haut * i) / 4)}</span>)}</div>
        <ol className="diagramme-barres">
          {montants.map((v, i) => (
            <li key={MOIS[i]} tabIndex={0} aria-label={`${NOMS[i]} : ${fcfa(v)}`} className={`${i === actuel ? 'actuel' : ''} ${v && (i === actuel || i === meilleur) ? 'marque' : ''}`}>
              <i style={{ height: `${(v / haut) * 100}%` }}><span>{court(v)}</span></i>
              <b aria-hidden="true">{MOIS[i]}</b>
            </li>
          ))}
        </ol>
      </div>
      <details>
        <summary>Voir le détail en tableau</summary>
        <table><tbody>{NOMS.map((n, i) => <tr key={n}><th scope="row">{n}</th><td>{fcfa(montants[i])}</td></tr>)}</tbody></table>
      </details>
    </section>
  );
}
