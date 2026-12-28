import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CarteProduit from '../../components/CarteProduit';
import Icone from '../../components/Icone';
import Page, { Etat } from '../../components/Page';
import Photo, { photoProduit } from '../../components/Photo';
import { useMagasin, useDonnees } from '../../context/Magasin';
import { apparait } from '../../services/animations';
import { api } from '../../services/api';
import { sansAccent } from '../../services/outils';

export function Marques() {
  const { donnees, chargement, erreur } = useDonnees(() => api.boutiques());
  const [q, setQ] = useState('');
  const liste = (donnees ?? []).filter((b) => sansAccent(`${b.nom} ${b.ville} ${b.specialite}`).includes(sansAccent(q)));
  return (
    <Page retour="/" texteRetour="Retour à l’accueil" titreCourt="Marques locales" titre="Découvrir les marques locales" intro="Cliquez sur une marque pour voir sa présentation.">
      <div className="recherche recherche-marques"><Icone nom="recherche" /><input type="search" placeholder="Rechercher une marque" aria-label="Rechercher une marque" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <Etat chargement={chargement} erreur={erreur}>
        <div className="grille-marques">
          {liste.map((b) => (
            <Link key={b.id} ref={apparait} to={`/marques/${b.id}`} className="carte carte-marque">
              {b.photos?.length > 0 && <div className="trio">{b.photos.slice(0, 3).map((p) => <Photo key={p} src={photoProduit(p)} />)}</div>}
              <div className="carte-ligne"><span className="initiales">{b.initiales}</span><div><strong>{b.nom}</strong><small>{b.ville} · {b.specialite}</small></div><Icone nom="droite" /></div>
            </Link>
          ))}
        </div>
        {liste.length === 0 && <div className="vide"><h2>Aucune marque trouvée</h2><p>Vérifiez l’orthographe ou essayez un autre nom.</p></div>}
      </Etat>
    </Page>
  );
}

export function Marque() {
  const { id } = useParams();
  const { produits } = useMagasin();
  const { donnees: b, chargement, erreur } = useDonnees(() => api.boutique(id), [id]);
  const siens = produits.filter((p) => p.boutique === id);
  return (
    <Page retour="/marques" texteRetour="Retour aux marques" titreCourt={b?.nom ?? 'Marque'}>
      <Etat chargement={chargement} erreur={erreur}>
        {b && (
          <>
            <section className="carte presentation">
              <span className="initiales grandes">{b.initiales}</span>
              <div><h1>{b.nom}</h1><p>{b.ville}, Sénégal · {b.specialite}</p></div>
              <p className="presentation-texte">{b.presentation}</p>
              <ul className="puces">{b.matiere && <li>Matière : {b.matiere}</li>}<li>Origine : {b.ville}</li></ul>
            </section>
            <h2 className="titre-section">Ses produits</h2>
            {siens.length ? <div className="grille-4 grille-marque">{siens.map((p) => <CarteProduit key={p.id} produit={p} />)}</div> : <div className="vide"><p>Cette marque n’a pas encore de produit en vente.</p></div>}
          </>
        )}
      </Etat>
    </Page>
  );
}
