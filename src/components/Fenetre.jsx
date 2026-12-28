import { useEffect, useRef } from 'react';
import Icone from './Icone';

/** Fenêtre : feuille qui monte du bas sur mobile, centrée sur ordinateur. */
export default function Fenetre({ titre, fermer, centree, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className={`fenetre ${centree ? 'fenetre-centree' : ''}`} aria-label={titre} onCancel={(e) => { e.preventDefault(); fermer(); }} onClick={(e) => e.target === ref.current && fermer()}>
      <div className="fenetre-corps">
        <div className="fenetre-tete"><h2>{titre}</h2><button type="button" className="bouton-icone" aria-label="Fermer" onClick={fermer}><Icone nom="fermer" /></button></div>
        {children}
      </div>
    </dialog>
  );
}
