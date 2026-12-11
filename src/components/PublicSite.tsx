import React, { useEffect, useMemo, useState } from 'react';
import type {
  CustomPage,
  HomeSectionKey,
  MenuItem,
  PatioEvent,
  SiteContent,
  SurfaceTheme,
} from '../shared/cmsTypes';
import { DynamicPageView } from './DynamicPageView';
import { HeroCanvas } from './HeroCanvas';
import {
  BitmapTextSvg,
  CapacityGridSvg,
  CheckerboardBandSvg,
  FoamHandSvg,
  FoodSpriteSvg,
  OfficialEmblemSvg,
  PixelIconSvg,
  PixelStarSvg,
  PixelWeaveSvg,
} from './PixelArt';
import { PixelMapSection } from './PixelMapSection';

interface CartEntry {
  label: string;
  price: number;
  qty: number;
}

interface CursorPixel {
  id: number;
  x: number;
  y: number;
  color: string;
  stage: 0 | 1 | 2;
}

export const PublicSite: React.FC<{
  siteContent: SiteContent;
  menuItems: MenuItem[];
  events: PatioEvent[];
  pages: CustomPage[];
  activePageSlug: string | null;
  onNavigateHome: () => void;
  onNavigatePage: (slug: string) => void;
  onNavigateAdmin: () => void;
}> = ({
  siteContent,
  menuItems,
  events,
  pages,
  activePageSlug,
  onNavigateHome,
  onNavigatePage,
  onNavigateAdmin,
}) => {
  const [motionOff, setMotionOff] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [headerSurface, setHeaderSurface] = useState<SurfaceTheme>('cream');
  const [topBtnSurface, setTopBtnSurface] = useState<SurfaceTheme>('cream');
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
  };
  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Motion body class sync
  useEffect(() => {
    document.body.classList.toggle('motion-off', motionOff);
  }, [motionOff]);

  // Surface observer on scroll
  useEffect(() => {
    const syncSurfaces = () => {
      const headerY = 64;
      const bottomY = window.innerHeight - 24;
      const sections = document.querySelectorAll<HTMLElement>('section[data-surface], footer[data-surface]');
      sections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        const surf = sec.getAttribute('data-surface') as SurfaceTheme | null;
        if (!surf) return;
        if (rect.top <= headerY && rect.bottom > headerY) setHeaderSurface(surf);
        if (rect.top <= bottomY && rect.bottom > bottomY) setTopBtnSurface(surf);
      });
      setShowTopBtn(window.scrollY > 360);
    };
    window.addEventListener('scroll', syncSurfaces, { passive: true });
    syncSurfaces();
    return () => window.removeEventListener('scroll', syncSurfaces);
  }, [activePageSlug]);

  // Quantized 16x16px cursor trail
  const [cursorPixels, setCursorPixels] = useState<CursorPixel[]>([]);
  useEffect(() => {
    if (motionOff) {
      setCursorPixels([]);
      return;
    }
    let lastKey = '';
    let seq = 0;
    const colors = ['#D4322B', '#E89D3C', '#2BA676', '#1D1B1A'];

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const gx = Math.floor(e.clientX / 16) * 16;
      const gy = Math.floor(e.clientY / 16) * 16;
      const key = `${gx},${gy}`;
      if (key === lastKey) return;
      lastKey = key;

      const id = ++seq;
      const color = colors[id % colors.length];
      setCursorPixels((prev) => [...prev.slice(-14), { id, x: gx, y: gy, color, stage: 0 }]);

      window.setTimeout(() => {
        setCursorPixels((prev) => prev.map((p) => (p.id === id ? { ...p, stage: 1 } : p)));
      }, 120);
      window.setTimeout(() => {
        setCursorPixels((prev) => prev.map((p) => (p.id === id ? { ...p, stage: 2 } : p)));
      }, 240);
      window.setTimeout(() => {
        setCursorPixels((prev) => prev.filter((p) => p.id !== id));
      }, 360);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [motionOff]);

  // Pixel Wipe
  const [wipeStage, setWipeStage] = useState<'idle' | 'in' | 'out'>('idle');
  const triggerWipeTo = (targetSelector: string) => {
    setMobileOpen(false);
    if (activePageSlug) {
      onNavigateHome();
      window.setTimeout(() => {
        const target = document.querySelector(targetSelector);
        target?.scrollIntoView({ behavior: 'auto' });
      }, 60);
      return;
    }
    const target = document.querySelector(targetSelector);
    if (!target) return;
    if (motionOff) {
      target.scrollIntoView({ behavior: 'auto' });
      return;
    }
    setWipeStage('in');
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: 'auto' });
      setWipeStage('out');
      window.setTimeout(() => setWipeStage('idle'), 260);
    }, 220);
  };

  // Copy helper
  const copyPlainText = (text: string, msg: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(msg),
        () => showToast(msg)
      );
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(msg);
    } catch {
      showToast(text);
    }
    ta.remove();
  };

  // Menu state
  const [activeMenuCat, setActiveMenuCat] = useState<'all' | 'burgers' | 'fries'>('all');
  const [globalVariant, setGlobalVariant] = useState<'simple' | 'papas'>('simple');
  const [itemVariants, setItemVariants] = useState<Record<string, 'simple' | 'papas'>>({});
  const [cart, setCart] = useState<Record<string, CartEntry>>({});

  const mainMenuItems = useMemo(
    () =>
      menuItems.filter((item) => {
        if (item.category !== 'burgers' && item.category !== 'fries') return false;
        return activeMenuCat === 'all' ? true : item.category === activeMenuCat;
      }),
    [menuItems, activeMenuCat]
  );

  const extrasItems = useMemo(
    () => menuItems.filter((item) => item.category === 'extras'),
    [menuItems]
  );

  const drinksItems = useMemo(
    () => menuItems.filter((item) => item.category === 'drinks'),
    [menuItems]
  );

  const changeCartQty = (key: string, label: string, price: number, delta: number) => {
    setCart((prev) => {
      const current = prev[key]?.qty ?? 0;
      const nextQty = Math.max(0, current + delta);
      const copy = { ...prev };
      if (nextQty === 0) {
        delete copy[key];
      } else {
        copy[key] = { label, price, qty: nextQty };
      }
      return copy;
    });
  };

  const cartSummary = useMemo(() => {
    const entries = Object.values(cart).filter((e) => e.qty > 0);
    const totalQty = entries.reduce((sum, e) => sum + e.qty, 0);
    const totalMXN = entries.reduce((sum, e) => sum + e.qty * e.price, 0);
    const detail = entries.map((e) => `${e.qty}x ${e.label}`).join(' · ');
    return { entries, totalQty, totalMXN, detail };
  }, [cart]);

  // WhatsApp Preview Modal
  const [waModal, setWaModal] = useState<{ title: string; text: string } | null>(null);

  const handleSendOrderWhatsApp = () => {
    if (cartSummary.entries.length === 0) {
      showToast('(Agrega al menos una burger, fries o extra a tu comanda)');
      return;
    }
    const lines = cartSummary.entries.map(
      (entry) => `- ${entry.qty}x ${entry.label} ($${entry.qty * entry.price})`
    );
    const messageText = `¡Hola Dos Rodríguez! Quiero hacer un pedido en Patio Escobedo:\n${lines.join('\n')}\nTotal estimado: $${cartSummary.totalMXN} MXN`;
    setWaModal({ title: 'Pedido Dos Rodríguez — WhatsApp', text: messageText });
  };

  // Patio Escobedo Calendar state
  const [activeDiscipline, setActiveDiscipline] = useState<string>('all');
  const [savedAgenda, setSavedAgenda] = useState<string[]>(() =>
    events.slice(0, 2).map((e) => e.id)
  );
  const [dismissedConflict, setDismissedConflict] = useState(false);
  const [modalEvent, setModalEvent] = useState<PatioEvent | null>(null);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (activeDiscipline === 'all') return true;
      if (activeDiscipline === 'agenda') return savedAgenda.includes(ev.id);
      return ev.discipline === activeDiscipline;
    });
  }, [events, activeDiscipline, savedAgenda]);

  const agendaConflict = useMemo(() => {
    const list = events.filter((ev) => savedAgenda.includes(ev.id));
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.isoDate === b.isoDate && a.startMin < b.endMin && b.startMin < a.endMin) {
          return [a, b] as const;
        }
      }
    }
    return null;
  }, [events, savedAgenda]);

  const toggleAgendaEvent = (eventId: string) => {
    setDismissedConflict(false);
    setSavedAgenda((prev) => {
      if (prev.includes(eventId)) {
        showToast('(Evento removido de Mi agenda)');
        return prev.filter((id) => id !== eventId);
      }
      showToast('(Guardado en Mi agenda)');
      return [...prev, eventId];
    });
  };

  const contactReasonsList = useMemo(
    () =>
      siteContent.contactReasons && siteContent.contactReasons.length > 0
        ? siteContent.contactReasons
        : ['Reservación de mesa / grupo'],
    [siteContent.contactReasons]
  );

  // Contact form state
  const [fName, setFName] = useState('');
  const [fContact, setFContact] = useState('');
  const [fReason, setFReason] = useState(contactReasonsList[0]);
  const [fDate, setFDate] = useState('');
  const [fMessage, setFMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ name?: boolean; contact?: boolean; message?: boolean }>({});
  const [formStatus, setFormStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [submittingForm, setSubmittingForm] = useState(false);

  useEffect(() => {
    if (!contactReasonsList.includes(fReason)) {
      setFReason(contactReasonsList[0]);
    }
  }, [contactReasonsList, fReason]);

  const orderedSections = useMemo(() => {
    const fallback = [
      { key: 'hero' as HomeSectionKey, label: '(00 / Good Mood Food)', navLabel: 'Inicio', visible: true, order: 1 },
      { key: 'menu' as HomeSectionKey, label: '(01 / Menú Oficial)', navLabel: '(Menú)', visible: true, order: 2 },
      { key: 'patio' as HomeSectionKey, label: '(02 / Patio Escobedo)', navLabel: '(Patio Escobedo)', visible: true, order: 3 },
      { key: 'ubicacion' as HomeSectionKey, label: '(03 / Ubicación)', navLabel: '(Ubicación)', visible: true, order: 4 },
      { key: 'contacto' as HomeSectionKey, label: '(04 / Contacto & Booking)', navLabel: '(Contacto)', visible: true, order: 5 },
    ];
    const base = siteContent.sectionsConfig && siteContent.sectionsConfig.length > 0 ? siteContent.sectionsConfig : fallback;
    return [...base].sort((a, b) => a.order - b.order);
  }, [siteContent.sectionsConfig]);

  const sectionMap = useMemo(() => {
    const map: Record<string, { label: string; navLabel: string; visible: boolean }> = {};
    orderedSections.forEach((s) => {
      map[s.key] = s;
    });
    return map;
  }, [orderedSections]);

  const quickWaReady = fName.trim().length > 1 && fMessage.trim().length > 4;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = {
      name: !fName.trim(),
      contact: !fContact.trim(),
      message: !fMessage.trim(),
    };
    setFieldErrors(errs);
    if (errs.name || errs.contact || errs.message) {
      setFormStatus({
        type: 'error',
        text: 'Error: Por favor completa los campos obligatorios marcados con (*).',
      });
      return;
    }

    setSubmittingForm(true);
    setFormStatus(null);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fName.trim(),
          contact: fContact.trim(),
          reason: fReason,
          tentativeDate: fDate,
          message: fMessage.trim(),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'No se pudo registrar tu solicitud.');
      }

      setFormStatus({
        type: 'success',
        text: `¡Solicitud registrada para ${fName.trim()}! El equipo de Dos Rodríguez / Patio Escobedo te responderá a ${fContact.trim()} a la brevedad.`,
      });
      showToast('(Solicitud enviada correctamente)');
    } catch (err) {
      setFormStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al enviar solicitud.',
      });
    } finally {
      setSubmittingForm(false);
    }
  };

  const navCustomPages = useMemo(
    () => pages.filter((p) => p.status === 'published' && p.showInNav),
    [pages]
  );

  const activeCustomPage = useMemo(
    () => (activePageSlug ? pages.find((p) => p.slug === activePageSlug) ?? null : null),
    [pages, activePageSlug]
  );

  const stairColors = ['#D4322B', '#E89D3C', '#2BA676', '#EFECE4'];
  const promoHoursLines = siteContent.promoBannerHours.split('\n');

  return (
    <div data-surface="cream">
      {/* Estela de cursor cuantizada (16x16px) */}
      <div className="cursor-trail-layer" aria-hidden="true">
        {cursorPixels.map((p) => {
          const size = p.stage === 0 ? 16 : p.stage === 1 ? 10 : 4;
          const offset = p.stage === 0 ? 0 : p.stage === 1 ? 3 : 6;
          return (
            <div
              key={p.id}
              className="cursor-pixel"
              style={{
                left: `${p.x + offset}px`,
                top: `${p.y + offset}px`,
                width: `${size}px`,
                height: `${size}px`,
                backgroundColor: p.color,
              }}
            />
          );
        })}
      </div>

      {/* Pixel Wipe Overlay */}
      {wipeStage !== 'idle' && (
        <div className="pixel-wipe-overlay" aria-hidden="true">
          {Array.from({ length: 96 }).map((_, idx) => {
            const bg = idx % 3 === 0 ? '#D4322B' : idx % 3 === 1 ? '#E89D3C' : '#1D1B1A';
            const delayMs = ((idx % 12) + Math.floor(idx / 12)) * 10;
            return (
              <div
                key={idx}
                className="wipe-cell"
                style={{
                  backgroundColor: bg,
                  opacity: wipeStage === 'in' ? 1 : 0,
                  transition: `opacity 0.05s steps(1) ${delayMs}ms`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* Toast Editorial */}
      {toastMsg && (
        <div className="swiss-toast" role="status" aria-live="polite">
          <span>{toastMsg}</span>
        </div>
      )}

      {/* HEADER FIJO ADAPTATIVO */}
      <header className="site-header" data-surface={headerSurface}>
        <a
          href="#top"
          className="brand-link"
          onClick={(e) => {
            e.preventDefault();
            if (activePageSlug) onNavigateHome();
            else triggerWipeTo('#top');
          }}
          aria-label={`${siteContent.brandName} Inicio`}
        >
          <BitmapTextSvg lines={siteContent.brandName} cellH={2.4} fill="currentColor" />
        </a>

        <nav className="nav-links" aria-label="Navegación principal">
          {orderedSections
            .filter((sec) => sec.visible && sec.key !== 'hero')
            .map((sec) => {
              const target =
                sec.key === 'menu'
                  ? '#menu'
                  : sec.key === 'patio'
                    ? '#patio'
                    : sec.key === 'ubicacion'
                      ? '#ubicacion'
                      : '#contacto';
              return (
                <a
                  key={sec.key}
                  href={target}
                  className="nav-link"
                  onClick={(e) => {
                    e.preventDefault();
                    triggerWipeTo(target);
                  }}
                >
                  {sec.navLabel}
                </a>
              );
            })}
          {navCustomPages.map((pg) => (
            <button
              key={pg.id}
              type="button"
              className={`nav-link ${activePageSlug === pg.slug ? 'active' : ''}`}
              onClick={() => {
                setMobileOpen(false);
                onNavigatePage(pg.slug);
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
            >
              ({pg.navLabel || pg.title})
            </button>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="nav-link tnum"
            onClick={() => triggerWipeTo('#orderBar')}
          >
            (Pedido: {cartSummary.totalQty})
          </button>
          <button
            type="button"
            className="nav-link tnum"
            aria-pressed={!motionOff}
            onClick={() => setMotionOff((m) => !m)}
          >
            (Motion: {motionOff ? 'off' : 'on'})
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={onNavigateAdmin}
          >
            (CMS)
          </button>
          <button
            type="button"
            className="btn-outline mobile-menu-btn"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            style={{ padding: '6px 10px' }}
          >
            (Índice)
          </button>
        </div>
      </header>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="mobile-drawer" data-surface="cream">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <p className="t-micro">(Navegación — {siteContent.brandName})</p>
            {orderedSections
              .filter((sec) => sec.visible && sec.key !== 'hero')
              .map((sec, idx) => {
                const target =
                  sec.key === 'menu'
                    ? '#menu'
                    : sec.key === 'patio'
                      ? '#patio'
                      : sec.key === 'ubicacion'
                        ? '#ubicacion'
                        : '#contacto';
                return (
                  <a
                    key={sec.key}
                    href={target}
                    className="t-h2"
                    onClick={(e) => {
                      e.preventDefault();
                      triggerWipeTo(target);
                    }}
                    style={{
                      textDecoration: 'none',
                      color: 'var(--ink)',
                      borderBottom: '2px solid var(--ink)',
                      paddingBottom: '10px',
                    }}
                  >
                    0{idx + 1} / {sec.navLabel}
                  </a>
                );
              })}
            {navCustomPages.map((pg, idx) => (
              <button
                key={pg.id}
                type="button"
                className="t-h2"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigatePage(pg.slug);
                }}
                style={{
                  textAlign: 'left',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '2px solid var(--ink)',
                  paddingBottom: '10px',
                  color: 'var(--ink)',
                  cursor: 'pointer',
                }}
              >
                0{orderedSections.filter((s) => s.visible && s.key !== 'hero').length + 1 + idx} / ({pg.navLabel || pg.title})
              </button>
            ))}
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setMobileOpen(false);
                onNavigateAdmin();
              }}
              style={{ alignSelf: 'flex-start', marginTop: '8px' }}
            >
              Abrir Panel CMS
            </button>
          </div>
          <div style={{ borderTop: '2px solid var(--ink)', paddingTop: '14px' }}>
            <p className="t-small tnum">
              {siteContent.addressShort} ({siteContent.venueName})
            </p>
            <p className="t-micro" style={{ marginTop: '4px' }}>
              {siteContent.scheduleLabel} · TOP SIRLOIN RECIÉN MOLIDA
            </p>
          </div>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL: PÁGINA DINÁMICA O HOME COMPLETO */}
      {activeCustomPage ? (
        <DynamicPageView
          page={activeCustomPage}
          siteContent={siteContent}
          menuItems={menuItems}
          events={events}
          onBackHome={onNavigateHome}
          onShowToast={showToast}
        />
      ) : (
        <main id="top">
          {orderedSections
            .filter((sec) => sec.visible)
            .map((sec) => {
              if (sec.key === 'hero') {
                return (
                  <React.Fragment key="hero">
                    {/* SECCIÓN 1: HERO */}
                    <section className="hero-section" data-surface="cream">
                      <div className="swiss-container">
                        <div className="hero-stage-grid">
                          <div className="hero-emblem-card hero-emblem-wrap">
                            <div
                              style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <PixelStarSvg color="#E89D3C" size={16} />
                              <span className="t-micro tnum">EMBLEMA OFICIAL · {siteContent.estYear}</span>
                              <PixelStarSvg color="#D4322B" size={16} />
                            </div>

                            <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                              <OfficialEmblemSvg scale={3} estYear={siteContent.estYear} />
                            </div>

                            <div
                              style={{
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderTop: '1px solid var(--ink)',
                                paddingTop: '8px',
                              }}
                            >
                              <span className="t-micro">{siteContent.socialHandle}</span>
                              <PixelStarSvg color="#E89D3C" size={14} />
                            </div>
                          </div>

                          <HeroCanvas phrases={siteContent.heroCanvasPhrases} motionOff={motionOff} />
                        </div>

                        <div className="swiss-grid">
                          <div className="col-aside">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <PixelStarSvg color="#D4322B" size={14} />
                              <p className="t-micro">{sectionMap.hero?.label || '(00 / Good Mood Food)'}</p>
                            </div>
                            <p className="t-small tnum" style={{ marginTop: '8px', fontWeight: 700 }}>
                              {siteContent.brandName}
                              <br />
                              TOP SIRLOIN RECIÉN MOLIDA
                              <br />
                              EST. {siteContent.estYear} · CENTRO MTY
                            </p>
                            <div style={{ marginTop: '14px' }}>
                              <PixelWeaveSvg type="tartan" colors={['#D4322B', '#E89D3C', '#FFFFFF', '#1D1B1A']} />
                            </div>
                          </div>

                          <div className="col-main">
                            <h1 className="t-h1">{siteContent.heroTitle}</h1>
                            <p className="t-lead" style={{ marginTop: '16px', maxWidth: '68ch' }}>
                              {siteContent.heroLead}
                            </p>

                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
                              <a
                                href="#menu"
                                className="btn-primary"
                                onClick={(e) => {
                                  e.preventDefault();
                                  triggerWipeTo('#menu');
                                }}
                              >
                                <span>{siteContent.heroCtaPrimary}</span>
                                <PixelIconSvg name="arrow-right" />
                              </a>
                              <a
                                href="#ubicacion"
                                className="btn-outline"
                                onClick={(e) => {
                                  e.preventDefault();
                                  triggerWipeTo('#ubicacion');
                                }}
                                style={{ background: 'var(--paper)' }}
                              >
                                <span>{siteContent.heroCtaSecondary}</span>
                                <PixelIconSvg name="tri-down" />
                              </a>
                            </div>
                          </div>
                        </div>

                        <div className="hero-meta-strip tnum">
                          <div className="hero-meta-cell">
                            <span className="t-micro">(Horario Oficial)</span>
                            <p className="t-small" style={{ fontWeight: 700, marginTop: '4px' }}>
                              {siteContent.scheduleLabel}
                            </p>
                          </div>
                          <div className="hero-meta-cell">
                            <span className="t-micro">(Dirección)</span>
                            <p className="t-small" style={{ fontWeight: 700, marginTop: '4px' }}>
                              {siteContent.addressShort}
                            </p>
                          </div>
                          <div className="hero-meta-cell">
                            <span className="t-micro">(WhatsApp &amp; Tel)</span>
                            <p className="t-small" style={{ fontWeight: 700, marginTop: '4px' }}>
                              <a href={`tel:+${siteContent.whatsappRaw}`} style={{ textDecoration: 'underline' }}>
                                {siteContent.whatsappDisplay}
                              </a>
                            </p>
                          </div>
                          <div className="hero-meta-cell">
                            <span className="t-micro">(Sede)</span>
                            <p className="t-small" style={{ fontWeight: 700, marginTop: '4px' }}>
                              {siteContent.venueName}
                            </p>
                          </div>
                        </div>
                      </div>
                    </section>
                    <CheckerboardBandSvg />
                  </React.Fragment>
                );
              }

              if (sec.key === 'menu') {
                return (
                  <section key="menu" id="menu" className="section-block" data-surface="paper">
                    <div className="swiss-container">
                      <div className="swiss-grid" style={{ marginBottom: '28px' }}>
                        <div className="col-aside">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <PixelStarSvg color="#E89D3C" size={14} />
                            <p className="t-micro">{sectionMap.menu?.label || '(01 / Menú Oficial)'}</p>
                          </div>
                          <div style={{ marginTop: '12px' }}>
                            <BitmapTextSvg lines={`EST.${siteContent.estYear}`} cellH={3.2} fill="#D4322B" />
                          </div>
                          <p className="t-small" style={{ marginTop: '10px' }}>
                            {siteContent.menuAsideNote}
                          </p>
                        </div>

                <div className="col-main">
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'flex-end',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <h2 className="t-h2">{siteContent.menuSectionTitle}</h2>
                      <p className="t-body" style={{ marginTop: '8px', maxWidth: '60ch' }}>
                        {siteContent.menuSectionLead}
                      </p>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        border: '2px solid var(--ink)',
                        padding: '6px 10px',
                        background: 'var(--cream)',
                      }}
                    >
                      <span className="t-micro">(Modo Global):</span>
                      <button
                        type="button"
                        className="chip-toggle"
                        aria-pressed={globalVariant === 'simple'}
                        style={{ padding: '4px 10px' }}
                        onClick={() => {
                          setGlobalVariant('simple');
                          const next: Record<string, 'simple' | 'papas'> = {};
                          menuItems.forEach((m) => {
                            next[m.id] = 'simple';
                          });
                          setItemVariants(next);
                          showToast('(Todas las burgers cambiadas a Sencilla)');
                        }}
                      >
                        Sencilla
                      </button>
                      <button
                        type="button"
                        className="chip-toggle"
                        aria-pressed={globalVariant === 'papas'}
                        style={{ padding: '4px 10px' }}
                        onClick={() => {
                          setGlobalVariant('papas');
                          const next: Record<string, 'simple' | 'papas'> = {};
                          menuItems.forEach((m) => {
                            next[m.id] = m.pricePapas !== null ? 'papas' : 'simple';
                          });
                          setItemVariants(next);
                          showToast('(Todas las burgers cambiadas a + Papas)');
                        }}
                      >
                        + Papas
                      </button>
                    </div>
                  </div>

                  <div className="seg-group" role="group" aria-label="Filtrar menú por categoría" style={{ marginTop: '20px' }}>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeMenuCat === 'all'}
                      onClick={() => setActiveMenuCat('all')}
                    >
                      (Todo el Menú)
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeMenuCat === 'burgers'}
                      onClick={() => setActiveMenuCat('burgers')}
                    >
                      (Burgers)
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeMenuCat === 'fries'}
                      onClick={() => setActiveMenuCat('fries')}
                    >
                      (Fries)
                    </button>
                  </div>
                </div>
              </div>

              <div className="menu-grid">
                {mainMenuItems.map((item) => {
                  const hasPapas = item.pricePapas !== null;
                  const variant = hasPapas ? itemVariants[item.id] ?? globalVariant : 'simple';
                  const currentPrice =
                    variant === 'papas' && item.pricePapas !== null
                      ? item.pricePapas
                      : item.priceSimple;
                  const variantLabel = hasPapas
                    ? variant === 'papas'
                      ? `${item.name} (+ Papas)`
                      : `${item.name} (Sencilla)`
                    : item.name;
                  const cartKey = `${item.id}__${variant}`;
                  const qty = cart[cartKey]?.qty ?? 0;

                  return (
                    <article
                      key={item.id}
                      className={`menu-card ${item.featuredRed ? 'featured-red' : ''}`}
                    >
                      <div className="menu-card-top">
                        <div className="sprite-box">
                          <FoodSpriteSvg type={item.sprite} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: '8px',
                            }}
                          >
                            <span className="t-micro">{item.subtitle}</span>
                            {item.featuredRed && (
                              <span
                                className="t-micro"
                                style={{
                                  background: 'var(--ink)',
                                  color: 'var(--mustard)',
                                  padding: '2px 6px',
                                }}
                              >
                                {item.featuredBadge || 'DESTACADA'}
                              </span>
                            )}
                          </div>
                          <h3 className="t-lead" style={{ fontWeight: 700, marginTop: '4px' }}>
                            {item.name}
                          </h3>
                          <p className="t-small" style={{ marginTop: '6px' }}>
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div>
                        {hasPapas ? (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '8px',
                              marginBottom: '12px',
                            }}
                          >
                            <div className="variant-switch" role="group" aria-label="Elegir presentación">
                              <button
                                type="button"
                                className={`variant-btn ${variant === 'simple' ? 'active' : ''}`}
                                onClick={() =>
                                  setItemVariants((prev) => ({ ...prev, [item.id]: 'simple' }))
                                }
                              >
                                Sencilla ${item.priceSimple}
                              </button>
                              <button
                                type="button"
                                className={`variant-btn ${variant === 'papas' ? 'active' : ''}`}
                                onClick={() =>
                                  setItemVariants((prev) => ({ ...prev, [item.id]: 'papas' }))
                                }
                              >
                                + Papas ${item.pricePapas}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ marginBottom: '12px' }}>
                            <span className="t-micro tnum">ORDEN ÚNICA · ${item.priceSimple} MXN</span>
                          </div>
                        )}

                        <div className="menu-card-footer">
                          <div>
                            <span className="t-micro">(Precio seleccionado)</span>
                            <p className="t-lead tnum" style={{ fontWeight: 700 }}>
                              ${currentPrice} MXN
                            </p>
                          </div>

                          <div className="qty-stepper tnum" aria-label={`Cantidad de ${variantLabel}`}>
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label="Restar uno"
                              onClick={() => changeCartQty(cartKey, variantLabel, currentPrice, -1)}
                            >
                              <PixelIconSvg name="minus" size={10} fill="#1D1B1A" />
                            </button>
                            <span className="qty-val">{qty}</span>
                            <button
                              type="button"
                              className="qty-btn"
                              aria-label="Agregar uno"
                              onClick={() => changeCartQty(cartKey, variantLabel, currentPrice, 1)}
                            >
                              <PixelIconSvg name="plus" size={10} fill="#1D1B1A" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Bloque Rojo de Extras & Bebidas + Banner Mostaza */}
              <div className="extras-promo-grid">
                <div className="extras-red-box">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '2px solid var(--paper)',
                      paddingBottom: '10px',
                    }}
                  >
                    <h3 className="t-lead" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                      {siteContent.extrasBoxTitle || 'EXTRAS & BEBIDAS'}
                    </h3>
                    <span className="t-micro tnum">(TOCA + PARA SUMAR A TU COMANDA)</span>
                  </div>

                  <div className="extras-list tnum">
                    {extrasItems.map((ext) => (
                      <div key={ext.id} className="extra-item-row">
                        <span>{ext.name}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          <strong>${ext.priceSimple}</strong>
                          <button
                            type="button"
                            className="extra-add-btn"
                            onClick={() => {
                              changeCartQty(ext.id, ext.name, ext.priceSimple, 1);
                              showToast(`(+1 ${ext.name} agregado)`);
                            }}
                          >
                            + Agregar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {drinksItems.length > 0 && (
                    <div
                      style={{
                        marginTop: '18px',
                        paddingTop: '14px',
                        borderTop: '2px solid var(--paper)',
                      }}
                    >
                      <span className="t-micro" style={{ color: 'var(--mustard)' }}>
                        {siteContent.drinksSectionLabel || '(BEBIDAS)'}
                      </span>
                      {drinksItems.map((drk) => (
                        <div
                          key={drk.id}
                          className="extra-item-row"
                          style={{ borderBottom: 'none', marginTop: '4px' }}
                        >
                          <div>
                            <strong>{drk.name}</strong>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <strong className="tnum">${drk.priceSimple}</strong>
                            <button
                              type="button"
                              className="extra-add-btn"
                              onClick={() => {
                                changeCartQty(drk.id, drk.name, drk.priceSimple, 1);
                                showToast(`(+1 ${drk.name} agregado)`);
                              }}
                            >
                              + Agregar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mustard-promo-box">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="t-micro">(HORARIO &amp; REDES)</span>
                      <PixelStarSvg color="#D4322B" size={16} />
                    </div>
                    <h3 className="t-h2 tnum" style={{ marginTop: '10px', color: 'var(--red)' }}>
                      {promoHoursLines.map((ln, idx) => (
                        <React.Fragment key={idx}>
                          {ln}
                          {idx < promoHoursLines.length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </h3>
                    <p className="t-small tnum" style={{ fontWeight: 700, marginTop: '4px' }}>
                      {siteContent.promoBannerHoursSub}
                    </p>

                    <div
                      style={{
                        marginTop: '16px',
                        padding: '12px',
                        border: '2px solid var(--ink)',
                        backgroundColor: 'var(--paper)',
                      }}
                    >
                      <p className="t-micro">{siteContent.promoBannerText}</p>
                      <p className="t-lead" style={{ fontWeight: 700, marginTop: '6px' }}>
                        {siteContent.socialHandle}
                      </p>
                      <p className="t-micro" style={{ marginTop: '2px' }}>
                        INSTAGRAM · FACEBOOK
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: '2px solid var(--ink)',
                      paddingTop: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <p className="t-small" style={{ fontWeight: 700 }}>
                      {siteContent.promoFrequentText}
                    </p>
                    <FoamHandSvg />
                  </div>
                </div>
              </div>

              {/* Barra de Comanda Rápida */}
              <div className="order-bar" id="orderBar">
                <div>
                  <span className="t-micro">(Comanda Rápida — {siteContent.addressShort})</span>
                  <p className="t-lead tnum" style={{ marginTop: '4px' }}>
                    {cartSummary.totalQty} artículo{cartSummary.totalQty === 1 ? '' : 's'} seleccionado
                    {cartSummary.totalQty === 1 ? '' : 's'} — Total: ${cartSummary.totalMXN} MXN
                  </p>
                  <p className="t-micro" style={{ marginTop: '4px', color: 'var(--mustard)' }}>
                    {cartSummary.detail || 'Agrega burgers, fries, extras o refrescos desde el menú.'}
                  </p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      setCart({});
                      showToast('(Comanda limpiada)');
                    }}
                  >
                    <span>Limpiar</span>
                  </button>
                  <button type="button" className="btn-primary" onClick={handleSendOrderWhatsApp}>
                    <span>Pedir por WhatsApp</span>
                    <PixelIconSvg name="arrow-right" />
                  </button>
                </div>
              </div>
            </div>
          </section>
                );
              }

              if (sec.key === 'patio') {
                return (
                  <section key="patio" id="patio" className="section-block" data-surface="cream">
                    <div className="swiss-container">
                      <div className="swiss-grid" style={{ marginBottom: '28px' }}>
                        <div className="col-aside">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <PixelStarSvg color="#D4322B" size={14} />
                            <p className="t-micro">{sectionMap.patio?.label || '(02 / Patio Escobedo)'}</p>
                          </div>
                          <p className="t-small" style={{ marginTop: '10px', fontWeight: 700 }}>
                            {siteContent.patioSidebarSubtitle}
                          </p>
                          <p className="t-small" style={{ marginTop: '8px' }}>
                            {siteContent.patioSidebarDesc}
                          </p>
                          <div style={{ marginTop: '16px' }}>
                            <PixelWeaveSvg type="cross" colors={['#1D1B1A', '#E89D3C', '#D4322B', '#FFFFFF']} />
                          </div>
                        </div>

                <div className="col-main">
                  <h2 className="t-h2">{siteContent.patioSectionTitle}</h2>
                  <p className="t-body" style={{ marginTop: '8px', maxWidth: '64ch' }}>
                    {siteContent.patioSectionLead}
                  </p>

                  <div className="seg-group" role="group" aria-label="Filtrar eventos por disciplina" style={{ marginTop: '20px' }}>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeDiscipline === 'all'}
                      onClick={() => setActiveDiscipline('all')}
                    >
                      <span>(Todos)</span>
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeDiscipline === 'tocadas'}
                      onClick={() => setActiveDiscipline('tocadas')}
                    >
                      <span className="cat-swatch" style={{ backgroundColor: 'var(--red)' }} />
                      <span>(Tocadas &amp; Conciertos)</span>
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeDiscipline === 'lecturas'}
                      onClick={() => setActiveDiscipline('lecturas')}
                    >
                      <span className="cat-swatch" style={{ backgroundColor: 'var(--green)' }} />
                      <span>(Lecturas &amp; Poesía)</span>
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeDiscipline === 'arte'}
                      onClick={() => setActiveDiscipline('arte')}
                    >
                      <span className="cat-swatch" style={{ backgroundColor: 'var(--mustard)' }} />
                      <span>(Presentaciones &amp; Arte)</span>
                    </button>
                    <button
                      type="button"
                      className="chip-toggle"
                      aria-pressed={activeDiscipline === 'mercaditos'}
                      onClick={() => setActiveDiscipline('mercaditos')}
                    >
                      <span className="cat-swatch" style={{ backgroundColor: 'var(--blue)' }} />
                      <span>(Mercaditos)</span>
                    </button>
                    <button
                      type="button"
                      className="chip-toggle tnum"
                      aria-pressed={activeDiscipline === 'agenda'}
                      onClick={() => setActiveDiscipline('agenda')}
                    >
                      <span>(Mi agenda: {savedAgenda.length})</span>
                    </button>
                  </div>
                </div>
              </div>

              {agendaConflict && !dismissedConflict && (
                <div className="conflict-banner" role="alert">
                  <span>
                    Empalme detectado el {agendaConflict[0].dateCode}: &ldquo;{agendaConflict[0].title}&rdquo; (
                    {agendaConflict[0].timeLabel}) coincide con &ldquo;{agendaConflict[1].title}&rdquo; (
                    {agendaConflict[1].timeLabel}).
                  </span>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setDismissedConflict(true)}
                    style={{ padding: '4px 10px', background: 'var(--paper)' }}
                  >
                    (Entendido)
                  </button>
                </div>
              )}

              <div className="events-table-wrap">
                {filteredEvents.length === 0 ? (
                  <div style={{ padding: '28px', textAlign: 'center' }}>
                    <p className="t-lead">No hay eventos en esta vista todavía.</p>
                    <p className="t-small" style={{ marginTop: '6px' }}>
                      Selecciona &ldquo;(Todos)&rdquo; o guarda actividades de Patio Escobedo en tu agenda.
                    </p>
                  </div>
                ) : (
                  filteredEvents.map((ev) => {
                    const inAgenda = savedAgenda.includes(ev.id);
                    return (
                      <div key={ev.id} className="event-row">
                        <div className="tnum">
                          <span className="t-micro" style={{ color: 'var(--red)' }}>
                            {ev.dateCode}
                          </span>
                          <p className="t-small" style={{ fontWeight: 700 }}>
                            {ev.timeLabel}
                          </p>
                        </div>

                        <div>
                          <span className="event-cat-badge">
                            <span className="cat-swatch" style={{ backgroundColor: ev.catColor }} />
                            <span>{ev.catLabel}</span>
                          </span>
                        </div>

                        <div>
                          <button
                            type="button"
                            className="t-lead"
                            onClick={() => setModalEvent(ev)}
                            style={{
                              textAlign: 'left',
                              fontWeight: 700,
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              background: 'transparent',
                              border: 'none',
                              padding: 0,
                            }}
                          >
                            {ev.title}
                          </button>
                          <p className="t-small tnum" style={{ marginTop: '4px' }}>
                            {ev.isFree
                              ? 'Entrada Libre'
                              : ev.presalePrice !== null || ev.doorPrice !== null
                                ? [
                                    ev.presalePrice !== null ? `Preventa: $${ev.presalePrice} MXN` : null,
                                    ev.doorPrice !== null ? `Día del evento: $${ev.doorPrice} MXN` : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')
                                : ev.cover}
                            {ev.stage ? ` · ${ev.stage}` : ' · Patio Central'}
                          </p>
                          {ev.organizer && (
                            <p className="t-micro" style={{ marginTop: '4px' }}>
                              Organiza: {ev.organizer}
                            </p>
                          )}
                        </div>

                        <div className="tnum">
                          <span className="t-micro">
                            AFORO ({ev.booked}/{ev.capacity})
                          </span>
                          <div style={{ marginTop: '4px' }}>
                            <CapacityGridSvg booked={ev.booked} capacity={ev.capacity} fillColor={ev.catColor} />
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="chip-toggle"
                            aria-pressed={inAgenda}
                            onClick={() => toggleAgendaEvent(ev.id)}
                          >
                            <span>{inAgenda ? '(En agenda ✓)' : '(Asistir +)'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
                );
              }

              if (sec.key === 'ubicacion') {
                return <PixelMapSection key="ubicacion" siteContent={siteContent} onCopy={copyPlainText} />;
              }

              if (sec.key === 'contacto') {
                return (
                  <section key="contacto" id="contacto" className="section-block" data-surface="cream">
                    <div className="swiss-container">
                      <div className="swiss-grid">
                        <div className="col-aside">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <PixelStarSvg color="#D4322B" size={14} />
                            <p className="t-micro">{sectionMap.contacto?.label || '(04 / Contacto & Booking)'}</p>
                          </div>
                  <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ borderTop: '1px solid var(--ink)', paddingTop: '10px' }}>
                      <span className="t-micro">(WhatsApp &amp; Teléfono Oficial)</span>
                      <p className="t-lead tnum" style={{ fontWeight: 700, marginTop: '4px' }}>
                        <a href={`tel:+${siteContent.whatsappRaw}`} style={{ textDecoration: 'underline' }}>
                          {siteContent.whatsappDisplay}
                        </a>
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                        <a
                          href={`https://wa.me/${siteContent.whatsappRaw}?text=${encodeURIComponent(
                            'Hola Dos Rodríguez, me gustaría hacer un pedido o consulta'
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary"
                          style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                        >
                          Abrir WhatsApp
                        </a>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() =>
                            copyPlainText(
                              siteContent.whatsappDisplay,
                              `(Teléfono ${siteContent.whatsappDisplay} copiado)`
                            )
                          }
                          style={{
                            padding: '6px 10px',
                            fontSize: 'var(--t-micro)',
                            background: 'var(--paper)',
                          }}
                        >
                          Copiar Número
                        </button>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--ink)', paddingTop: '10px' }}>
                      <span className="t-micro">(Redes Oficiales)</span>
                      <p className="t-small" style={{ fontWeight: 700, marginTop: '2px' }}>
                        {siteContent.socialHandle}
                      </p>
                      <p className="t-small" style={{ fontWeight: 700 }}>
                        {siteContent.patioHandle}
                      </p>
                    </div>

                    <div style={{ borderTop: '1px solid var(--ink)', paddingTop: '10px' }}>
                      <span className="t-micro">(Operación)</span>
                      <p className="t-small tnum" style={{ marginTop: '2px' }}>
                        {siteContent.contactOperationText}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="col-main">
                  <h2 className="t-h2">{siteContent.contactSectionTitle}</h2>
                  <p className="t-body" style={{ marginTop: '8px', maxWidth: '62ch' }}>
                    {siteContent.contactSectionLead}
                  </p>

                  <form onSubmit={handleContactSubmit} noValidate style={{ marginTop: '24px' }}>
                    <div className="form-grid">
                      <div className="field-group">
                        <label htmlFor="fName" className="t-micro">
                          (Nombre o Colectivo / Banda) *
                        </label>
                        <input
                          type="text"
                          id="fName"
                          className={`swiss-input ${fieldErrors.name ? 'error' : ''}`}
                          placeholder="Ej. Sofía Garza / Los Regios"
                          value={fName}
                          onChange={(e) => {
                            setFName(e.target.value);
                            setFieldErrors((p) => ({ ...p, name: false }));
                          }}
                          required
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor="fContact" className="t-micro">
                          (Teléfono WhatsApp o Correo) *
                        </label>
                        <input
                          type="text"
                          id="fContact"
                          className={`swiss-input ${fieldErrors.contact ? 'error' : ''}`}
                          placeholder="Ej. 81 1234 5678"
                          value={fContact}
                          onChange={(e) => {
                            setFContact(e.target.value);
                            setFieldErrors((p) => ({ ...p, contact: false }));
                          }}
                          required
                        />
                      </div>

                      <div className="field-group">
                        <label htmlFor="fReason" className="t-micro">
                          (Motivo del Mensaje)
                        </label>
                        <select
                          id="fReason"
                          className="swiss-input"
                          value={fReason}
                          onChange={(e) => setFReason(e.target.value)}
                        >
                          {contactReasonsList.map((reason) => (
                            <option key={reason} value={reason}>
                              {reason}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="field-group">
                        <label htmlFor="fDate" className="t-micro">
                          (Fecha Tentativa)
                        </label>
                        <input
                          type="date"
                          id="fDate"
                          className="swiss-input tnum"
                          value={fDate}
                          onChange={(e) => setFDate(e.target.value)}
                        />
                      </div>

                      <div className="field-group full">
                        <label htmlFor="fMessage" className="t-micro">
                          (Detalles / Requerimientos Técnicos o de Pedido) *
                        </label>
                        <textarea
                          id="fMessage"
                          rows={4}
                          className={`swiss-input ${fieldErrors.message ? 'error' : ''}`}
                          placeholder="Cuéntanos cuántas personas vienen, enlaces de tu banda/proyecto o detalles de tu evento..."
                          value={fMessage}
                          onChange={(e) => {
                            setFMessage(e.target.value);
                            setFieldErrors((p) => ({ ...p, message: false }));
                          }}
                          required
                        />
                      </div>
                    </div>

                    {formStatus && (
                      <div
                        className={`status-box ${formStatus.type}`}
                        style={{ marginTop: '16px' }}
                        role="status"
                        aria-live="polite"
                      >
                        {formStatus.text}
                      </div>
                    )}

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '12px',
                        alignItems: 'center',
                        marginTop: '20px',
                      }}
                    >
                      <button type="submit" className="btn-primary" disabled={submittingForm}>
                        <span>{submittingForm ? 'Enviando...' : 'Enviar Solicitud'}</span>
                        <PixelIconSvg name="arrow-right" />
                      </button>

                      <button
                        type="button"
                        className={`btn-outline ${!quickWaReady ? 'btn-strike' : ''}`}
                        disabled={!quickWaReady}
                        aria-disabled={!quickWaReady}
                        title={
                          quickWaReady
                            ? 'Abrir vista previa para enviar por WhatsApp'
                            : 'Completa nombre y mensaje para habilitar envío directo'
                        }
                        onClick={() => {
                          if (!quickWaReady) return;
                          const dateVal = fDate ? `\nFecha tentativa: ${fDate}` : '';
                          const messageText = `Hola Dos Rodríguez / Patio Escobedo.\nNombre: ${fName.trim()}\nMotivo: ${fReason}${dateVal}\nMensaje: ${fMessage.trim()}`;
                          setWaModal({
                            title: 'Contacto Patio Escobedo — WhatsApp',
                            text: messageText,
                          });
                        }}
                      >
                        <span>Enviar directo a WhatsApp</span>
                        {!quickWaReady && (
                          <svg
                            className="btn-strike-line"
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            aria-hidden="true"
                          >
                            <line x1="0" y1="100" x2="100" y2="0" stroke="currentColor" strokeWidth="1.5" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>
                );
              }

              return null;
            })}
        </main>
      )}

      <CheckerboardBandSvg />

      {/* FOOTER */}
      <footer data-surface="ink">
        <div className="swiss-container" style={{ paddingTop: '52px', paddingBottom: '48px' }}>
          <div className="swiss-grid">
            <div className="col-aside">
              <p className="t-micro">(Archivo &amp; Créditos)</p>
              <p className="t-small tnum" style={{ marginTop: '12px' }}>
                {siteContent.footerCopyright}
              </p>
              <div style={{ marginTop: '16px' }}>
                <button type="button" className="btn-outline" onClick={onNavigateAdmin}>
                  <span>Panel de Control CMS</span>
                  <PixelIconSvg name="arrow-right" />
                </button>
              </div>
            </div>

            <div className="col-main">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '20px',
                  marginBottom: '24px',
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <BitmapTextSvg lines={[siteContent.brandName, 'GOOD MOOD FOOD']} cellH={4.2} fill="#EFECE4" />
                </div>
                <OfficialEmblemSvg scale={2.2} estYear={siteContent.estYear} />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                  gap: '20px',
                  borderTop: '1px solid var(--cream)',
                  paddingTop: '20px',
                }}
              >
                <div>
                  <span className="t-micro" style={{ color: 'var(--mustard)' }}>
                    (Ubicación)
                  </span>
                  <p className="t-small" style={{ marginTop: '6px' }}>
                    {siteContent.locationFullAddress}
                  </p>
                </div>
                <div>
                  <span className="t-micro" style={{ color: 'var(--mustard)' }}>
                    (Dos Rodríguez — Restaurante)
                  </span>
                  <p className="t-small tnum" style={{ marginTop: '6px' }}>
                    {siteContent.footerRestaurantNote}
                  </p>
                </div>
                <div>
                  <span className="t-micro" style={{ color: 'var(--mustard)' }}>
                    (Patio Escobedo — Foro Independiente)
                  </span>
                  <p className="t-small" style={{ marginTop: '6px' }}>
                    {siteContent.footerPatioNote}
                  </p>
                </div>
              </div>

              {pages.filter((p) => p.status === 'published').length > 0 && (
                <div
                  style={{
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px dashed rgba(239,236,228,0.35)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '12px',
                    alignItems: 'center',
                  }}
                >
                  <span className="t-micro" style={{ color: 'var(--mustard)' }}>
                    (Páginas):
                  </span>
                  {pages
                    .filter((p) => p.status === 'published')
                    .map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        className="nav-link"
                        onClick={() => {
                          onNavigatePage(pg.slug);
                          window.scrollTo({ top: 0, behavior: 'auto' });
                        }}
                      >
                        /{pg.slug}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="staircase-bar" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="stair-step"
              style={{
                backgroundColor: stairColors[i % stairColors.length],
                marginTop: i % 2 === 0 ? '0px' : '8px',
              }}
            />
          ))}
        </div>
      </footer>

      {/* Botón flotante (Top) */}
      {showTopBtn && (
        <button
          type="button"
          className="floating-top"
          data-surface={topBtnSurface}
          aria-label="Volver arriba"
          onClick={() => {
            if (activePageSlug) window.scrollTo({ top: 0, behavior: 'auto' });
            else triggerWipeTo('#top');
          }}
        >
          <span>(Top)</span>
          <PixelIconSvg name="tri-up" />
        </button>
      )}

      {/* Modal Detalle de Evento Patio Escobedo */}
      {modalEvent && (
        <div
          className="swiss-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalEvent(null);
          }}
        >
          <div className="swiss-modal" role="dialog" aria-modal="true" aria-labelledby="modalEventTitle">
            <div className="modal-header">
              <span className="t-micro tnum">
                ({modalEvent.dateCode} · {modalEvent.timeLabel} HRS)
              </span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setModalEvent(null)}
                style={{ padding: '4px 10px', background: 'var(--paper)', color: 'var(--ink)' }}
              >
                (Cerrar ×)
              </button>
            </div>
            <div className="modal-body">
              <div>
                <span className="event-cat-badge">
                  <span className="cat-swatch" style={{ backgroundColor: modalEvent.catColor }} />
                  <span>({modalEvent.catLabel})</span>
                </span>
              </div>
              <h3 className="t-h2" id="modalEventTitle">
                {modalEvent.title}
              </h3>
              <p className="t-body">{modalEvent.description}</p>
              <div
                className="tnum"
                style={{
                  borderTop: '2px solid var(--ink)',
                  borderBottom: '2px solid var(--ink)',
                  padding: '12px 0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px',
                }}
              >
                <div>
                  <span className="t-micro">(Horario)</span>
                  <p className="t-small" style={{ fontWeight: 700 }}>
                    {modalEvent.timeLabel} hrs
                  </p>
                </div>
                <div>
                  <span className="t-micro">(Costos / Entrada)</span>
                  {modalEvent.isFree ? (
                    <p className="t-small" style={{ fontWeight: 700 }}>
                      Entrada Libre
                    </p>
                  ) : modalEvent.presalePrice !== null || modalEvent.doorPrice !== null ? (
                    <div style={{ fontWeight: 700 }} className="t-small">
                      {modalEvent.presalePrice !== null && (
                        <p>Preventa: ${modalEvent.presalePrice} MXN</p>
                      )}
                      {modalEvent.doorPrice !== null && (
                        <p>Día del evento: ${modalEvent.doorPrice} MXN</p>
                      )}
                    </div>
                  ) : (
                    <p className="t-small" style={{ fontWeight: 700 }}>
                      {modalEvent.cover}
                    </p>
                  )}
                </div>
                <div>
                  <span className="t-micro">(Organizador / Presenta)</span>
                  <p className="t-small" style={{ fontWeight: 700 }}>
                    {modalEvent.organizer || 'Patio Escobedo'}
                  </p>
                </div>
                <div>
                  <span className="t-micro">(Escenario)</span>
                  <p className="t-small" style={{ fontWeight: 700 }}>
                    {modalEvent.stage || 'Patio Central'} — {siteContent.addressShort}
                  </p>
                </div>
                <div>
                  <span className="t-micro">(Aforo Actual)</span>
                  <div style={{ marginTop: '4px' }}>
                    <CapacityGridSvg
                      booked={modalEvent.booked}
                      capacity={modalEvent.capacity}
                      fillColor={modalEvent.catColor}
                    />
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                {modalEvent.ticketUrl && (
                  <a
                    href={modalEvent.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline"
                  >
                    <span>Comprar Preventa</span>
                    <PixelIconSvg name="arrow-right" />
                  </a>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => toggleAgendaEvent(modalEvent.id)}
                >
                  <span>
                    {savedAgenda.includes(modalEvent.id)
                      ? '(En mi agenda ✓)'
                      : '(Guardar en mi agenda +)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal WhatsApp Preview */}
      {waModal && (
        <div
          className="swiss-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWaModal(null);
          }}
        >
          <div className="swiss-modal" role="dialog" aria-modal="true" aria-labelledby="waModalTitle">
            <div className="modal-header">
              <span className="t-micro tnum">(WHATSAPP DIRECTO · {siteContent.whatsappDisplay})</span>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setWaModal(null)}
                style={{ padding: '4px 10px', background: 'var(--paper)', color: 'var(--ink)' }}
              >
                (Cerrar ×)
              </button>
            </div>
            <div className="modal-body">
              <h3 className="t-lead" id="waModalTitle" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                {waModal.title}
              </h3>
              <p className="t-small">
                Presiona <strong>Abrir WhatsApp</strong> o copia el texto para enviarlo al número oficial{' '}
                <strong>{siteContent.whatsappDisplay}</strong>:
              </p>
              <pre
                style={{
                  border: '2px solid var(--ink)',
                  backgroundColor: 'var(--cream)',
                  padding: '12px',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--t-small)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                }}
              >
                {waModal.text}
              </pre>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => copyPlainText(waModal.text, '(Mensaje de WhatsApp copiado)')}
                >
                  <span>Copiar Mensaje</span>
                </button>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <a href={`tel:+${siteContent.whatsappRaw}`} className="btn-outline">
                    <span>Llamar {siteContent.whatsappDisplay}</span>
                  </a>
                  <a
                    href={`https://wa.me/${siteContent.whatsappRaw}?text=${encodeURIComponent(waModal.text)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <span>Abrir WhatsApp</span>
                    <PixelIconSvg name="arrow-right" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
