import React, { Component, Suspense, useCallback, useEffect, useState } from 'react';
import { PublicSite } from './components/PublicSite';
import type { PublicSiteBootstrap } from './shared/cmsTypes';
import {
  DEFAULT_CUSTOM_PAGES,
  DEFAULT_EVENTS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_SITE_CONTENT,
} from './shared/defaultSeedData';

const CmsDashboard = React.lazy(() =>
  import('./components/cms/CmsDashboard').then((m) => ({ default: m.CmsDashboard }))
);

class AdminErrorBoundary extends Component<
  { children: React.ReactNode; onBackHome: () => void },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode; onBackHome: () => void }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          data-surface="cream"
          style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px' }}
        >
          <div
            style={{
              maxWidth: '480px',
              width: '100%',
              border: '2px solid #1D1B1A',
              background: '#FFFFFF',
              padding: '24px',
            }}
          >
            <p className="t-micro" style={{ color: '#D4322B' }}>
              ERROR AL CARGAR EL PANEL
            </p>
            <p className="t-body" style={{ marginTop: '8px' }}>
              No se pudo cargar la vista de administración. Recarga la página para reintentar.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => window.location.reload()}
              >
                Recargar Panel
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  this.setState({ error: null });
                  this.props.onBackHome();
                }}
              >
                Volver al Sitio
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

type RouteState =
  | { view: 'home' }
  | { view: 'admin' }
  | { view: 'page'; slug: string };

function parseLocationRoute(): RouteState {
  if (typeof window === 'undefined') return { view: 'home' };
  const path = (window.location.pathname.replace(/\/+$/, '') || '/').toLowerCase();
  const hash = (window.location.hash || '').replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(window.location.search);

  if (
    path === '/admin-drz' ||
    path.endsWith('/admin-drz') ||
    path === '/p/admin-drz' ||
    hash === 'admin-drz' ||
    params.has('admin-drz')
  ) {
    return { view: 'admin' };
  }

  if (window.location.pathname.startsWith('/p/')) {
    const slug = decodeURIComponent(window.location.pathname.replace(/\/+$/, '').slice(3)).trim();
    if (slug) return { view: 'page', slug };
  }
  return { view: 'home' };
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(parseLocationRoute);
  const [bootstrap, setBootstrap] = useState<PublicSiteBootstrap>({
    siteContent: DEFAULT_SITE_CONTENT,
    menuItems: DEFAULT_MENU_ITEMS,
    events: DEFAULT_EVENTS,
    pages: DEFAULT_CUSTOM_PAGES,
  });

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as PublicSiteBootstrap;
      if (data && data.siteContent) {
        setBootstrap(data);
      }
    } catch (err) {
      console.error('Bootstrap fetch error:', err);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    const onRouteChange = () => setRoute(parseLocationRoute());
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const navigate = (nextPath: string, nextRoute: RouteState) => {
    if (window.location.pathname !== nextPath || window.location.hash || window.location.search) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route.view === 'admin') {
    return (
      <AdminErrorBoundary onBackHome={() => navigate('/', { view: 'home' })}>
        <Suspense
          fallback={
            <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#EFECE4' }}>
              <div style={{ border: '2px solid #1D1B1A', background: '#FFFFFF', padding: '20px 28px', fontWeight: 700 }}>
                Cargando panel administrativo...
              </div>
            </div>
          }
        >
          <CmsDashboard
            onBackToSite={() => navigate('/', { view: 'home' })}
            onSiteDataChanged={refreshBootstrap}
          />
        </Suspense>
      </AdminErrorBoundary>
    );
  }

  return (
    <PublicSite
      siteContent={bootstrap.siteContent}
      menuItems={bootstrap.menuItems}
      events={bootstrap.events}
      pages={bootstrap.pages}
      activePageSlug={route.view === 'page' ? route.slug : null}
      onNavigateHome={() => navigate('/', { view: 'home' })}
      onNavigatePage={(slug) => navigate(`/p/${encodeURIComponent(slug)}`, { view: 'page', slug })}
      onNavigateAdmin={() => navigate('/admin-drz', { view: 'admin' })}
    />
  );
}
