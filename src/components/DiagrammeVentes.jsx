import { fcfa } from '../services/outils';

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

/** Diagramme des ventes de l'année en cours, de janvier à décembre. */
export default function DiagrammeVentes({ mois }) {
  const maintenant = new Date();
  const montants = MOIS.map(() => 0);
  mois.forEach((m) => {
    const d = new Date(m.mois);
    if (d.getFullYear() === maintenant.getFullYear()) montants[d.getMonth()] = m.montant;
  });
  const max = Math.max(1, ...montants);

  return (
    <section className="carte diagramme">
      <h2>Ventes par mois</h2>
      <ol className="diagramme-barres">
        {montants.map((v, i) => (
          <li key={MOIS[i]} tabIndex={0} aria-label={`${MOIS[i]} : ${fcfa(v)}`} className={i === maintenant.getMonth() ? 'actuel' : ''}>
            <span>{fcfa(v)}</span>
            <i style={{ height: `${(v / max) * 270}px` }} />
            <b aria-hidden="true">{MOIS[i][0]}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}
