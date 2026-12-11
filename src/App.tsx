import React, { Suspense, useCallback, useEffect, useState } from 'react';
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

type RouteState =
  | { view: 'home' }
  | { view: 'admin' }
  | { view: 'page'; slug: string };

function parseLocationRoute(): RouteState {
  if (typeof window === 'undefined') return { view: 'home' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin-drz') return { view: 'admin' };
  if (path.startsWith('/p/')) {
    const slug = decodeURIComponent(path.slice(3)).trim();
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
    const onPop = () => setRoute(parseLocationRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (nextPath: string, nextRoute: RouteState) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (route.view === 'admin') {
    return (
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
    />
  );
}
