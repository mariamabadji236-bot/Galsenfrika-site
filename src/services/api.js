import * as serveur from './serveur';
import * as demonstration from './demonstration';

// Un seul interrupteur : si VITE_API_URL est rempli, le site utilise votre serveur.
export const MODE_DEMO = !import.meta.env.VITE_API_URL;
export const api = MODE_DEMO ? demonstration : serveur;
