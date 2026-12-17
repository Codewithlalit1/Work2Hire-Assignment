import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './base.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><main className="shell"><h1>Folio</h1></main></StrictMode>,
);
