import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import '../style.css';

const Admin = lazy(() => import('./Admin'));
const adminRoute = /^\/admin\/?$/.test(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {adminRoute ? <Suspense fallback={<p className="container" role="status">Carregando painel…</p>}><Admin /></Suspense> : <App />}
  </StrictMode>,
);
