const D = {
  recherche: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></>,
  panier: <><path d="M5 8h14v12.5H5z" /><path d="M9 10V6.5a3 3 0 0 1 6 0V10" /></>,
  compte: <><circle cx="12" cy="7.5" r="3.5" /><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5" /></>,
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  fermer: <path d="m6 6 12 12M18 6 6 18" />,
  gauche: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  droite: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  coeur: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  moins: <path d="M5 12h14" />,
  boutique: <><path d="M4 10v10h16V10" /><path d="M3.5 4h17l1 5a3 3 0 0 1-3 2 3 3 0 0 1-3.2-2 3 3 0 0 1-3.3 2 3 3 0 0 1-3.3-2 3 3 0 0 1-3.2 2 3 3 0 0 1-3-2z" /><path d="M8 15h8v5" /></>,
  recu: <><path d="M6 3.5h13V20l-2.2-1.5L14.7 20l-2.2-1.5L10.3 20l-2.2-1.5L6 20z" /><path d="M9.5 8h6M9.5 12h6" /></>,
  boite: <><path d="M4 8h16v12H4zM3 4h18v4H3z" /><path d="M10 12h4" /></>,
  cube: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
  valide: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  filtres: <path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4.5v5M8 14.5v5" />,
  telephone: <><rect x="7" y="2.5" width="10" height="19" rx="2.2" /><path d="M11 18.5h2" /></>,
  carte: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18" /></>,
};
export default function Icone({ nom, taille = 20, plein = false }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 24 24" fill={plein ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {D[nom]}
    </svg>
  );
}
