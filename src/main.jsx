import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/newsreader/standard-italic.css';
import './styles.css';
import App from './App';
import { Magasin } from './context/Magasin';

// « memoire » sert seulement à l'aperçu, où l'adresse de la page ne peut pas changer.
const Routeur = { hash: HashRouter, memoire: MemoryRouter }[import.meta.env.VITE_ROUTEUR] ?? BrowserRouter;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Routeur>
      <Magasin>
        <App />
      </Magasin>
    </Routeur>
  </StrictMode>,
);
