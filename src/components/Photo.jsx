import { imageUrl } from '../services/outils';
import Icone from './Icone';

export default function Photo({ src, alt = '', className = '', prioritaire }) {
  if (!src) return <div className={`photo photo-absente ${className}`}><Icone nom="cube" taille={24} /><span>Photo à venir</span></div>;
  return <img className={`photo ${className}`} src={imageUrl(src)} alt={alt} loading={prioritaire ? 'eager' : 'lazy'} decoding="async" />;
}
export const photoProduit = (id) => `images/produits/${id}.jpg`;
