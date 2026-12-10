import {lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Additive route: the canonical application registry and default experience remain unchanged.
// The preserved 29-world Studio is loaded only when the visitor explicitly opens /studio.
const WorldStudioApp = lazy(() => import('./world-studio/App.tsx'));

// GitHub Pages has no SPA subpath fallback, so the canonical entrypoint is a query flag or hash.
const isStudioRoute =
  window.location.pathname.replace(/\/+$/, '').endsWith('/studio') ||
  new URLSearchParams(window.location.search).has('studio') ||
  window.location.hash === '#studio';

createRoot(document.getElementById('root')!).render(
  isStudioRoute ? (
    <Suspense fallback={<div style={{color:'#d1fae5',padding:24}}>Loading LeeWay World Studio…</div>}>
      <WorldStudioApp />
    </Suspense>
  ) : (
    <App />
  )
);
