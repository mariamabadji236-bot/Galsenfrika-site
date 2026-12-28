export const CATEGORIES = [
  { id: 'chemises', nom: 'Chemises', titre: 'Chemises', photos: ['chemise-en-coton', 'chemise-indigo'], groupe: 'vetements' },
  { id: 't-shirts', nom: 'T-shirts', titre: 'T-shirts', photos: ['t-shirt-en-coton', 't-shirt-imprime'], groupe: 'vetements' },
  { id: 'pantalons', nom: 'Pantalons', titre: 'Pantalons', photos: ['jogging-ample', 'pantalon-raye-rose'], groupe: 'vetements' },
  { id: 'jupes', nom: 'Jupes', titre: 'Jupes', photos: ['jupe-a-etages', 'jupe-a-volants'], groupe: 'vetements' },
  { id: 'tissus', nom: 'Tissus', titre: 'Tissus', photos: ['tissu-en-coton-en-couleur', 'tissu-bogolan-a-motifs'], groupe: 'maison' },
  { id: 'robes', nom: 'Robes', titre: 'Robes et tenues traditionnelles', photos: ['robe-longue-imprimee', 'robe-midi-en-wax'], groupe: 'vetements' },
  { id: 'draps', nom: 'Draps', titre: 'Draps', photos: ['parure-de-lit-a-triangles', 'draps-colores-plies'], groupe: 'maison' },
  { id: 'accessoires', nom: 'Accessoires', titre: 'Accessoires', photos: ['chouchous-en-tissu-lot-de-4', 'ceinture-tressee'], groupe: 'accessoires' },
  { id: 'sacs', nom: 'Sacs', titre: 'Sacs en tissu', photos: ['sac-en-pagne-tisse', 'sac'], groupe: 'accessoires' },
  { id: 'linge-de-maison', nom: 'Linge de maison', titre: 'Linge de maison', photos: ['peignoir-chale-a-ceinture', 'parure-de-lit-blanche-rayee'], groupe: 'maison' },
];

export const GROUPES = [
  { id: 'tout', nom: 'Tout' },
  { id: 'vetements', nom: 'Vêtements' },
  { id: 'accessoires', nom: 'Accessoires' },
  { id: 'maison', nom: 'Linge de maison' },
];

export const TAILLES = ['S', 'M', 'L', 'XL'];

export const COULEURS = {
  Blanc: '#F3EFEC',
  Gris: '#A9A6AE',
  Noir: '#231917',
  Bleu: '#2447A3',
  'Bleu ciel': '#8FC1EA',
  'Bleu roi': '#1F4FC4',
  'Bleu marine': '#1D2340',
  Rouge: '#B01A22',
  Bordeaux: '#7A1230',
  Marron: '#5F3F2C',
  Orange: '#F2541B',
  Rose: '#DD8096',
  Lilas: '#A98BDD',
  Violet: '#4B2480',
};

export const LIVRAISONS = [
  { id: 'domicile', nom: 'Livraison à domicile', detail: 'Chez vous en 2 à 4 jours', prix: 2000 },
  { id: 'rapide', nom: 'Livraison rapide', detail: 'Chez vous en 24 h, à Dakar', prix: 4000 },
  { id: 'retrait', nom: 'Retrait sur place', detail: 'Vous venez chercher votre commande', prix: 0 },
];

export const PAIEMENTS = {
  wave: 'Wave',
  'orange-money': 'Orange Money',
  carte: 'Carte bancaire',
};

export const REGIONS = [
  'Dakar', 'Diourbel', 'Fatick', 'Kaffrine', 'Kaolack', 'Kédougou', 'Kolda',
  'Louga', 'Matam', 'Saint-Louis', 'Sédhiou', 'Tambacounda', 'Thiès', 'Ziguinchor',
];

// Villes et grandes communes proposées pour chaque région.
export const VILLES = {
  Dakar: ['Dakar', 'Bargny', 'Diamniadio', 'Guédiawaye', 'Keur Massar', 'Malika', 'Mbao', 'Parcelles Assainies', 'Pikine', 'Rufisque', 'Sangalkam', 'Sébikotane', 'Thiaroye', 'Yeumbeul'],
  Diourbel: ['Diourbel', 'Bambey', 'Mbacké', 'Touba'],
  Fatick: ['Fatick', 'Diofior', 'Foundiougne', 'Gossas', 'Passy', 'Sokone'],
  Kaffrine: ['Kaffrine', 'Birkelane', 'Koungheul', 'Malem Hodar', 'Nganda'],
  Kaolack: ['Kaolack', 'Gandiaye', 'Guinguinéo', 'Kahone', 'Ndoffane', 'Nioro du Rip'],
  'Kédougou': ['Kédougou', 'Salémata', 'Saraya'],
  Kolda: ['Kolda', 'Dabo', 'Médina Yoro Foulah', 'Vélingara'],
  Louga: ['Louga', 'Dahra', 'Kébémer', 'Linguère'],
  Matam: ['Matam', 'Kanel', 'Ourossogui', 'Ranérou', 'Sémmé', 'Thilogne', 'Waoundé'],
  'Saint-Louis': ['Saint-Louis', 'Dagana', 'Ndioum', 'Podor', 'Richard-Toll', 'Ross-Béthio'],
  'Sédhiou': ['Sédhiou', 'Bounkiling', 'Goudomp', 'Marsassoum'],
  Tambacounda: ['Tambacounda', 'Bakel', 'Diawara', 'Goudiry', 'Kidira', 'Koumpentoum'],
  'Thiès': ['Thiès', 'Joal-Fadiouth', 'Khombole', 'Mbour', 'Mékhé', 'Pout', 'Saly', 'Tivaouane'],
  Ziguinchor: ['Ziguinchor', 'Bignona', 'Oussouye', 'Thionck-Essyl'],
};

// Les étapes suivies par l'acheteur et le vendeur.
export const ETATS = [
  { id: 'recue', nom: 'Reçue', acheteur: 'Commande confirmée', action: 'Marquer comme préparée' },
  { id: 'preparee', nom: 'Préparée', acheteur: 'En préparation chez le vendeur', action: 'Marquer en route' },
  { id: 'en-route', nom: 'En route', acheteur: 'Expédiée', action: 'Marquer comme livrée' },
  { id: 'livree', nom: 'Livrée', acheteur: 'Livrée', action: null },
];
export const rangEtat = (id) => ETATS.findIndex((e) => e.id === id);

// Mesures du vêtement à plat, en centimètres.
export const MESURES = [
  ['S', 104, 72, 44],
  ['M', 110, 74, 46],
  ['L', 116, 76, 48],
  ['XL', 122, 78, 50],
];
