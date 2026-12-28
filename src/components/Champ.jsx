import { useId, useState } from 'react';

export default function Champ({ label, erreur: recue, aide, options, className = '', onInput, ...props }) {
  const id = useId();
  // Le message disparaît dès que la personne corrige le champ, et revient si elle renvoie une erreur.
  const [corrigee, setCorrigee] = useState(null);
  const erreur = recue && recue !== corrigee ? recue.texte : null;
  const Balise = options ? 'select' : props.rows ? 'textarea' : 'input';
  const note = erreur || aide;
  return (
    <div className={`champ ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Balise id={id} aria-invalid={erreur ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} onInput={(e) => { setCorrigee(recue); onInput?.(e); }} {...props}>
        {options?.map((o) => <option key={o.id ?? o} value={o.id ?? o}>{o.nom ?? o}</option>)}
      </Balise>
      {note && <small id={`${id}-note`} className={erreur ? 'erreur' : ''}>{note}</small>}
    </div>
  );
}

/** Lit un formulaire, vérifie les règles et renvoie { valeurs, erreurs }. */
export function verifier(formulaire, regles) {
  const valeurs = Object.fromEntries([...new FormData(formulaire)].map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]));
  const erreurs = {};
  Object.entries(regles).forEach(([nom, regle]) => {
    const message = regle(valeurs[nom] ?? '', valeurs);
    if (message) erreurs[nom] = { texte: message };
  });
  const premier = Object.keys(erreurs)[0];
  if (premier) formulaire.elements[premier]?.focus?.();
  return { valeurs, erreurs, ok: !premier };
}
export const requis = (m) => (v) => (v ? null : m);
