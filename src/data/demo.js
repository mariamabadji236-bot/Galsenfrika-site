// Données d'exemple du mode démonstration.
export const BOUTIQUES = [
  { id: 'maison-teranga', nom: 'Maison Teranga', initiales: 'MT', ville: 'Dakar', specialite: 'Prêt-à-porter', matiere: 'Coton', presentation: 'Vêtements en coton faits et cousus à Dakar.', telephone: '+221 77 000 00 00', email: 'contact@maisonteranga.sn', photos: ['robe-longue-imprimee', 'chouchous-en-tissu-lot-de-4', 'robe-midi-en-wax'] },
  { id: 'atelier-dakar', nom: 'Atelier Dakar', initiales: 'AD', ville: 'Dakar', specialite: 'Coton', matiere: 'Coton', presentation: 'Pièces en coton confectionnées à Dakar.', photos: ['pantalon-ample', 'chemise-en-coton', 'peignoir-chale-a-ceinture'] },
  { id: 'tisserands-de-thies', nom: 'Tisserands de Thiès', initiales: 'TT', ville: 'Thiès', specialite: 'Pagne tissé', matiere: 'Pagne tissé', presentation: 'Sacs et tenues en pagne tissé, faits à Thiès.', photos: ['sac-en-pagne-tisse', 'caftan-blanc-a-bande-tissee', 'sac'] },
  { id: 'saint-louis-indigo', nom: 'Saint-Louis Indigo', initiales: 'SI', ville: 'Saint-Louis', specialite: 'Teinture', matiere: 'Coton teint', presentation: 'Tissus et vêtements teints à Saint-Louis.', photos: ['tissu-en-coton-en-couleur', 'jupe-a-etages', 'tissu-vichy-en-couleurs'] },
  { id: 'aissa-dione-textile', nom: 'Aissa dione textile', initiales: 'AT', ville: 'Dakar', specialite: 'Tissage', matiere: 'Textile tissé', presentation: 'Textile tissé à Dakar.', photos: ['jupe-a-volants', 'pantalon-droit', 'draps-colores-plies'] },
];

// Précisions connues pour certains produits. Les autres n'affichent que ce qui est vérifié.
export const DETAILS = {
  'chemise-en-coton': {
    description: 'Chemise ample en coton, légère et facile à porter. Faite à Dakar.',
    matiere: 'Coton 100 %',
    origine: 'Fabriqué à Dakar',
    couleurs: ['Blanc', 'Bleu', 'Rouge'],
    photosCouleurs: { 'Blanc': 'images/produits/chemise-en-coton.jpg', 'Bleu': 'images/produits/chemise-en-coton-couleur-bleu.jpg', 'Rouge': 'images/produits/chemise-en-coton-couleur-rouge.jpg' },
  },
  'jogging-ample': { couleurs: ['Gris', 'Bleu roi', 'Marron', 'Bleu ciel'], photosCouleurs: { 'Gris': 'images/produits/jogging-ample-gris.jpg', 'Bleu roi': 'images/produits/jogging-ample-bleu-roi.jpg', 'Marron': 'images/produits/jogging-ample-marron.jpg', 'Bleu ciel': 'images/produits/jogging-ample-bleu-ciel.jpg' } },
  'pantalon-droit': { couleurs: ['Bleu marine', 'Noir', 'Blanc', 'Marron'], photosCouleurs: { 'Bleu marine': 'images/produits/pantalon-droit-bleu-marine.jpg', 'Noir': 'images/produits/pantalon-droit-noir.jpg', 'Blanc': 'images/produits/pantalon-droit-blanc.jpg', 'Marron': 'images/produits/pantalon-droit-marron.jpg' } },
  'jupe-a-etages': { couleurs: ['Bleu ciel', 'Rose', 'Lilas', 'Bordeaux'], photosCouleurs: { 'Bleu ciel': 'images/produits/jupe-a-etages-bleu-ciel.jpg', 'Rose': 'images/produits/jupe-a-etages-rose.jpg', 'Lilas': 'images/produits/jupe-a-etages-lilas.jpg', 'Bordeaux': 'images/produits/jupe-a-etages-bordeaux.jpg' } },
  't-shirt-uni-7-couleurs': { couleurs: ['Bleu roi', 'Noir', 'Bordeaux', 'Orange', 'Gris', 'Violet', 'Rose'] },
};

const jour = (n) => new Date(Date.now() - n * 864e5).toISOString();
const client = (prenom, nom, telephone, adresse) => ({ prenom, nom, telephone, adresse, region: 'Dakar', ville: 'Dakar' });
const awa = client('Awa', 'Diop', '+221 77 456 78 90', 'Sacré-Cœur 3');

export const COMMANDES = [
  { numero: 'GSF-000123', date: jour(0), client: awa, compte: 'demo', livraison: 'domicile', paiement: { moyen: 'wave', statut: 'paye' }, lignes: [{ produitId: 'sac-cabas-fleuri', nom: 'Sac cabas fleuri', prix: 6000, quantite: 1, boutique: 'maison-teranga' }, { produitId: 't-shirt-en-coton', nom: 'T-shirt en coton', prix: 3000, quantite: 1, taille: 'L', boutique: 'maison-teranga' }], etats: { 'maison-teranga': 'recue' } },
  { numero: 'GSF-000122', date: jour(1), client: client('Moussa', 'Fall', '+221 77 000 00 02', 'Médina'), livraison: 'retrait', paiement: { moyen: 'orange-money', statut: 'paye' }, lignes: [{ produitId: 'sac-cabas-fleuri', nom: 'Sac cabas fleuri', prix: 6000, quantite: 1, boutique: 'maison-teranga' }], etats: { 'maison-teranga': 'recue' } },
  { numero: 'GSF-000121', date: jour(4), client: client('Fatou', 'Ndiaye', '+221 77 000 00 03', 'Ouakam'), livraison: 'retrait', paiement: { moyen: 'wave', statut: 'paye' }, lignes: [{ produitId: 'robe-longue-imprimee', nom: 'Robe longue imprimée', prix: 4000, quantite: 1, taille: 'M', boutique: 'maison-teranga' }], etats: { 'maison-teranga': 'livree' } },
  { numero: 'GSF-000120', date: jour(6), client: client('Ibrahima', 'Sow', '+221 77 000 00 04', 'Yoff'), livraison: 'retrait', paiement: { moyen: 'carte', statut: 'paye' }, lignes: [{ produitId: 'sac-cabas-fleuri', nom: 'Sac cabas fleuri', prix: 6000, quantite: 1, boutique: 'maison-teranga' }], etats: { 'maison-teranga': 'livree' } },
  { numero: 'GSF-000118', date: jour(12), client: awa, compte: 'demo', livraison: 'retrait', paiement: { moyen: 'wave', statut: 'paye' }, lignes: [{ produitId: 't-shirt-imprime', nom: 'T-shirt imprimé', prix: 3000, quantite: 1, taille: 'M', boutique: 'atelier-dakar' }], etats: { 'atelier-dakar': 'livree' } },
];

// Ventes des 12 derniers mois de la boutique d'exemple, le mois en cours en dernier.
export const VENTES_MENSUELLES = [12800, 17600, 15300, 22400, 19700, 28800, 26800, 35200, 32000, 41600, 37700, 38000];
export const LIVREES_AVANT = 7;
export const VUES_BOUTIQUE = 126;
