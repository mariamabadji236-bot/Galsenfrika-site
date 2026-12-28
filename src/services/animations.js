// Animations du site. Elles sont coupées si le visiteur a demandé moins de mouvements sur son appareil.
const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DOUX = 'cubic-bezier(.2, .8, .2, 1)';

let observateur;
function observer() {
  observateur ??= new IntersectionObserver((entrees) => {
    entrees.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      observateur.unobserve(target);
      target.style.opacity = '';
      target.animate(
        [{ opacity: 0, transform: 'translateY(40px) scale(.95)' }, { opacity: 1, transform: 'none' }],
        { duration: 620, delay: Math.min(i, 8) * 75, easing: DOUX, fill: 'backwards' },
      );
    });
  }, { threshold: 0.05 });
  return observateur;
}

/** À poser en ref : l'élément monte et apparaît quand il arrive à l'écran, l'un après l'autre. */
export function apparait(el) {
  if (!el || calme() || !('IntersectionObserver' in window)) return undefined;
  el.style.opacity = '0';
  observer().observe(el);
  return () => observer().unobserve(el);
}

/** Une copie de la photo s'envole vers l'icône du panier, qui rebondit à l'arrivée. */
export function volerVersPanier(photo) {
  const panier = [...document.querySelectorAll('[data-panier]')].find((e) => e.offsetParent !== null || e.getClientRects().length);
  if (!panier || calme()) return;
  const rebond = () => panier.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.28) rotate(-8deg)' }, { transform: 'scale(.92) rotate(5deg)' }, { transform: 'scale(1)' }],
    { duration: 450, easing: 'ease-out' },
  );
  if (!photo || photo.tagName !== 'IMG') { rebond(); return; }
  const de = photo.getBoundingClientRect();
  const vers = panier.getBoundingClientRect();
  const largeur = Math.min(de.width * 0.8, 200);
  const hauteur = largeur * 1.2;
  const copie = photo.cloneNode();
  copie.removeAttribute('loading');
  copie.className = 'photo-volante';
  copie.alt = '';
  Object.assign(copie.style, { width: `${largeur}px`, height: `${hauteur}px`, left: `${de.left + (de.width - largeur) / 2}px`, top: `${de.top + (de.height - hauteur) / 2}px` });
  document.body.append(copie);
  const dx = vers.left + vers.width / 2 - (de.left + de.width / 2);
  const dy = vers.top + vers.height / 2 - (de.top + de.height / 2);
  const vol = copie.animate([
    { transform: 'none', opacity: 1, offset: 0 },
    { transform: `translate(${dx * 0.12}px, ${dy * 0.3 - 40}px) scale(.8) rotate(-6deg)`, opacity: 1, offset: 0.35 },
    { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(14deg)`, opacity: 0.5, offset: 1 },
  ], { duration: 780, easing: 'cubic-bezier(.45, .05, .4, 1)' });
  vol.onfinish = () => { copie.remove(); rebond(); };
  vol.oncancel = () => copie.remove();
}
