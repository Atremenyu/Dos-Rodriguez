import React, { useState } from 'react';
import type { CustomPage, MenuItem, PatioEvent, SiteContent } from '../shared/cmsTypes';
import { getMenuCardAppearance } from '../shared/menuCardTheme';
import { CalendarExportModal } from './CalendarExportModal';
import {
  CapacityGridSvg,
  CheckerboardBandSvg,
  FoodSpriteSvg,
  OfficialEmblemSvg,
  PixelIconSvg,
  PixelStarSvg,
} from './PixelArt';

export const DynamicPageView: React.FC<{
  page: CustomPage;
  siteContent: SiteContent;
  menuItems: MenuItem[];
  events: PatioEvent[];
  onBackHome: () => void;
  onShowToast: (msg: string) => void;
}> = ({ page, siteContent, menuItems, events, onBackHome, onShowToast }) => {
  const [fName, setFName] = useState('');
  const [fContact, setFContact] = useState('');
  const [fDate, setFDate] = useState('');
  const [fMessage, setFMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [formFeedback, setFormFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const [attendingIds, setAttendingIds] = useState<string[]>([]);
  const [calendarEvent, setCalendarEvent] = useState<PatioEvent | null>(null);

  async function handleBlockFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (fName.trim().length < 2 || fContact.trim().length < 4 || fMessage.trim().length < 5) {
      setFormFeedback({
        type: 'error',
        text: 'Completa nombre, teléfono o correo y detalles del mensaje.',
      });
      return;
    }
    setSending(true);
    setFormFeedback(null);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fName.trim(),
          contact: fContact.trim(),
          reason: `Página: ${page.title}`,
          tentativeDate: fDate,
          message: fMessage.trim(),
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || 'No se pudo enviar el mensaje.');
      }
      setFormFeedback({
        type: 'success',
        text: `Solicitud recibida para ${fName.trim()}. Nuestro equipo responderá a ${fContact.trim()}.`,
      });
      setFName('');
      setFContact('');
      setFDate('');
      setFMessage('');
      onShowToast('(Solicitud enviada correctamente)');
    } catch (err) {
      setFormFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Error al enviar el formulario.',
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <main style={{ paddingTop: 'var(--header-h)' }}>
      {/* Barra contextual de regreso */}
      <div
        data-surface="cream"
        style={{
          borderBottom: '2px solid var(--ink)',
          padding: '10px var(--margin)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <span className="t-micro tnum">
          {siteContent.brandName} · /p/{page.slug}
        </span>
        <button type="button" className="btn-outline" onClick={onBackHome} style={{ padding: '6px 12px', background: 'var(--paper)' }}>
          <span>Volver al Inicio</span>
        </button>
      </div>

      {page.blocks.length === 0 ? (
        <section className="section-block" data-surface="cream">
          <div className="swiss-container">
            <h1 className="t-h1">{page.title}</h1>
            <p className="t-lead" style={{ marginTop: '14px' }}>
              Esta página aún no tiene contenido disponible por el momento.
            </p>
          </div>
        </section>
      ) : (
        page.blocks.map((block, index) => {
          const safeSurface = block.surface === 'ink' ? 'cream' : block.surface;
          if (block.type === 'checker_divider') {
            return <CheckerboardBandSvg key={block.id || index} />;
          }

          if (block.type === 'hero') {
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div className="swiss-grid">
                    <div className="col-aside">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {block.data.showStars && <PixelStarSvg color="#E89D3C" size={14} />}
                        <span className="t-micro">{block.data.kicker || page.title}</span>
                      </div>
                      {block.data.showEmblem && (
                        <div style={{ marginTop: '16px', padding: '12px', border: '2px solid var(--ink)', background: 'var(--paper)', display: 'inline-flex' }}>
                          <OfficialEmblemSvg scale={1.9} estYear={siteContent.estYear} />
                        </div>
                      )}
                    </div>
                    <div className="col-main">
                      <h1 className="t-h1">{block.data.title || page.title}</h1>
                      {block.data.body && (
                        <p className="t-lead" style={{ marginTop: '16px', maxWidth: '66ch' }}>
                          {block.data.body}
                        </p>
                      )}
                      {block.data.ctaLabel && (
                        <div style={{ marginTop: '24px' }}>
                          <a
                            href={block.data.ctaUrl || '#bloque-contacto'}
                            className="btn-primary"
                          >
                            <span>{block.data.ctaLabel}</span>
                            <PixelIconSvg name="arrow-right" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'editorial_grid') {
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div className="swiss-grid">
                    <div className="col-aside">
                      <span className="t-micro">{block.data.kicker || 'Información'}</span>
                      {block.data.subtitle && (
                        <p className="t-small" style={{ marginTop: '8px', fontWeight: 700 }}>
                          {block.data.subtitle}
                        </p>
                      )}
                    </div>
                    <div className="col-main">
                      {block.data.title && <h2 className="t-h2">{block.data.title}</h2>}
                      {block.data.body && (
                        <p className="t-body" style={{ marginTop: '12px', maxWidth: '68ch', whiteSpace: 'pre-line' }}>
                          {block.data.body}
                        </p>
                      )}
                      {block.data.ctaLabel && (
                        <div style={{ marginTop: '20px' }}>
                          <a href={block.data.ctaUrl || '#'} className="btn-outline">
                            <span>{block.data.ctaLabel}</span>
                            <PixelIconSvg name="arrow-right" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'cards_grid') {
            const items = block.data.items ?? [];
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div className="swiss-grid" style={{ marginBottom: '24px' }}>
                    <div className="col-aside">
                      <span className="t-micro">{block.data.kicker || 'Elementos'}</span>
                    </div>
                    <div className="col-main">
                      {block.data.title && <h2 className="t-h2">{block.data.title}</h2>}
                    </div>
                  </div>
                  <div className="menu-grid">
                    {items.map((item) => (
                      <article key={item.id} className="menu-card">
                        <div>
                          {item.subtitle && <span className="t-micro">{item.subtitle}</span>}
                          <h3 className="t-lead" style={{ fontWeight: 700, marginTop: '4px' }}>
                            {item.title}
                          </h3>
                          {item.description && (
                            <p className="t-small" style={{ marginTop: '8px' }}>
                              {item.description}
                            </p>
                          )}
                        </div>
                        {(item.price || item.ctaLabel) && (
                          <div className="menu-card-footer">
                            {item.price ? (
                              <div>
                                <span className="t-micro">Referencia</span>
                                <p className="t-lead tnum" style={{ fontWeight: 700 }}>
                                  {item.price}
                                </p>
                              </div>
                            ) : (
                              <span />
                            )}
                            {item.ctaLabel && (
                              <a
                                href={item.ctaUrl || '#bloque-contacto'}
                                className="btn-outline"
                                style={{ padding: '6px 12px', fontSize: 'var(--t-micro)' }}
                              >
                                <span>{item.ctaLabel}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'menu_spotlight') {
            const cat = block.data.categoryFilter || 'all';
            const filtered = menuItems.filter((m) =>
              cat === 'all' ? m.category === 'burgers' || m.category === 'fries' : m.category === cat
            );
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div className="swiss-grid" style={{ marginBottom: '24px' }}>
                    <div className="col-aside">
                      <span className="t-micro">{block.data.kicker || 'Menú en Vivo'}</span>
                    </div>
                    <div className="col-main">
                      <h2 className="t-h2">{block.data.title || 'Selección del Menú'}</h2>
                    </div>
                  </div>
                  <div className="menu-grid">
                    {filtered.map((item) => {
                      const appearance = getMenuCardAppearance(item);
                      return (
                        <article
                          key={item.id}
                          className={appearance.className}
                          style={appearance.inlineStyle}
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
                                {appearance.showBadge && (
                                  <span
                                    className="t-micro"
                                    style={{
                                      background: appearance.badgeBg,
                                      color: appearance.badgeColor,
                                      padding: '2px 6px',
                                    }}
                                  >
                                    {appearance.badgeText}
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
                          <div className="menu-card-footer tnum">
                            <span className="t-small" style={{ fontWeight: 700 }}>
                              Sencilla ${item.priceSimple} MXN
                            </span>
                            {item.pricePapas !== null && (
                              <span className="t-small" style={{ fontWeight: 700 }}>
                                + Papas ${item.pricePapas} MXN
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'events_feed') {
            const disc = block.data.disciplineFilter || 'all';
            const filtered = events.filter((ev) =>
              disc === 'all' ? true : ev.discipline === disc
            );
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div className="swiss-grid" style={{ marginBottom: '24px' }}>
                    <div className="col-aside">
                      <span className="t-micro">{block.data.kicker || 'Cartelera en Vivo'}</span>
                    </div>
                    <div className="col-main">
                      <h2 className="t-h2">{block.data.title || 'Próximos Eventos'}</h2>
                    </div>
                  </div>
                  <div className="events-table-wrap">
                    {filtered.map((ev) => (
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
                          <p className="t-lead" style={{ fontWeight: 700 }}>
                            {ev.title}
                          </p>
                          {ev.organizer && (
                            <p className="t-micro" style={{ marginTop: '4px' }}>
                              Organiza: {ev.organizer} · {ev.stage || 'Patio Central'}
                            </p>
                          )}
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
                          </p>
                        </div>
                        <div className="tnum">
                          <span className="t-micro">
                            AFORO ({ev.booked}/{ev.capacity})
                          </span>
                          <div style={{ marginTop: '4px' }}>
                            <CapacityGridSvg booked={ev.booked} capacity={ev.capacity} fillColor={ev.catColor} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'flex-end' }}>
                          {ev.ticketUrl && (
                            <a
                              href={ev.ticketUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-outline"
                              style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                            >
                              Preventa
                            </a>
                          )}
                          <button
                            type="button"
                            className="chip-toggle"
                            aria-pressed={attendingIds.includes(ev.id)}
                            onClick={() => {
                              setAttendingIds((prev) =>
                                prev.includes(ev.id) ? prev : [...prev, ev.id]
                              );
                              setCalendarEvent(ev);
                            }}
                          >
                            <PixelIconSvg name="calendar" size={12} />
                            <span>
                              {attendingIds.includes(ev.id) ? '(Asistiendo ✓)' : '(Asistir +)'}
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'promo_banner') {
            return (
              <section key={block.id || index} className="section-block" data-surface={safeSurface}>
                <div className="swiss-container">
                  <div
                    className="mustard-promo-box"
                    style={{
                      backgroundColor: block.data.accentColor || 'var(--mustard)',
                      color: 'var(--ink)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="t-micro">{block.data.kicker || 'AVISO'}</span>
                      <PixelStarSvg color="#D4322B" size={16} />
                    </div>
                    <h2 className="t-h2">{block.data.title}</h2>
                    {block.data.body && <p className="t-lead">{block.data.body}</p>}
                    {block.data.ctaLabel && (
                      <div>
                        <a href={block.data.ctaUrl || '#'} className="btn-primary">
                          <span>{block.data.ctaLabel}</span>
                          <PixelIconSvg name="arrow-right" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          }

          if (block.type === 'contact_form') {
            return (
              <section
                id="bloque-contacto"
                key={block.id || index}
                className="section-block"
                data-surface={safeSurface}
              >
                <div className="swiss-container">
                  <div className="swiss-grid">
                    <div className="col-aside">
                      <span className="t-micro">{block.data.kicker || 'Contacto'}</span>
                    </div>
                    <div className="col-main">
                      <h2 className="t-h2">{block.data.title || 'Envíanos un mensaje'}</h2>
                      {block.data.body && (
                        <p className="t-body" style={{ marginTop: '8px' }}>
                          {block.data.body}
                        </p>
                      )}
                      <form onSubmit={handleBlockFormSubmit} style={{ marginTop: '20px' }} noValidate>
                        <div className="form-grid">
                          <div className="field-group">
                            <label className="t-micro">(Nombre) *</label>
                            <input
                              type="text"
                              className="swiss-input"
                              value={fName}
                              onChange={(e) => setFName(e.target.value)}
                              placeholder="Tu nombre"
                              required
                            />
                          </div>
                          <div className="field-group">
                            <label className="t-micro">(Teléfono o Correo) *</label>
                            <input
                              type="text"
                              className="swiss-input"
                              value={fContact}
                              onChange={(e) => setFContact(e.target.value)}
                              placeholder="81 1234 5678"
                              required
                            />
                          </div>
                          <div className="field-group full">
                            <label className="t-micro">(Fecha tentativa)</label>
                            <input
                              type="date"
                              className="swiss-input tnum"
                              value={fDate}
                              onChange={(e) => setFDate(e.target.value)}
                            />
                          </div>
                          <div className="field-group full">
                            <label className="t-micro">(Mensaje) *</label>
                            <textarea
                              rows={4}
                              className="swiss-input"
                              value={fMessage}
                              onChange={(e) => setFMessage(e.target.value)}
                              placeholder="Escribe los detalles de tu solicitud..."
                              required
                            />
                          </div>
                        </div>
                        {formFeedback && (
                          <div className={`status-box ${formFeedback.type}`} style={{ marginTop: '14px' }}>
                            {formFeedback.text}
                          </div>
                        )}
                        <div style={{ marginTop: '18px' }}>
                          <button type="submit" className="btn-primary" disabled={sending}>
                            <span>{sending ? 'Enviando...' : 'Enviar Solicitud'}</span>
                            <PixelIconSvg name="arrow-right" />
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
        })
      )}

      <CalendarExportModal
        event={calendarEvent}
        siteContent={siteContent}
        isAttending={calendarEvent ? attendingIds.includes(calendarEvent.id) : false}
        onToggleAttending={(id) =>
          setAttendingIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onClose={() => setCalendarEvent(null)}
        onNotify={onShowToast}
      />
    </main>
  );
};
