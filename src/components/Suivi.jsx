import { ETATS } from '../data/references';

export default function Suivi({ rang }) {
  return <ol className="suivi">{ETATS.map((e, i) => <li key={e.id} className={i <= rang ? 'fait' : ''} aria-current={i === rang ? 'step' : undefined}>{e.nom}</li>)}</ol>;
}
