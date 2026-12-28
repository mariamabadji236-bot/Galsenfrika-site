import { Link } from 'react-router-dom';
import { useMagasin } from '../context/Magasin';

export default function Annonce() {
  const { message, annoncer } = useMagasin();
  return (
    <div className="annonce-zone" role="status" aria-live="polite">
      {message && (
        <div className="annonce">
          <span>{message.texte}</span>
          {message.lien && <Link to={message.lien} onClick={() => annoncer(null)}>{message.action}</Link>}
        </div>
      )}
    </div>
  );
}
