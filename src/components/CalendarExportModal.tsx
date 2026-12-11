import React, { useMemo } from 'react';
import type { PatioEvent, SiteContent } from '../shared/cmsTypes';
import {
  buildGoogleCalendarUrl,
  buildOutlookWebCalendarUrl,
  detectVisitorPlatform,
  downloadEventIcs,
} from '../utils/calendarExport';
import { PixelIconSvg, PixelStarSvg } from './PixelArt';

export const CalendarExportModal: React.FC<{
  event: PatioEvent | null;
  siteContent: SiteContent;
  isAttending: boolean;
  onToggleAttending?: (eventId: string) => void;
  onClose: () => void;
  onNotify: (msg: string) => void;
}> = ({ event, siteContent, isAttending, onToggleAttending, onClose, onNotify }) => {
  const platform = useMemo(() => detectVisitorPlatform(), []);

  if (!event) return null;

  const googleUrl = buildGoogleCalendarUrl(event, siteContent);
  const outlookLiveUrl = buildOutlookWebCalendarUrl(event, siteContent, 'live');
  const outlookOfficeUrl = buildOutlookWebCalendarUrl(event, siteContent, 'office');

  const handleDownloadIcs = (label: string) => {
    downloadEventIcs(event, siteContent);
    onNotify(`(Archivo .ics descargado para ${label})`);
  };

  const options = [
    {
      key: 'apple' as const,
      title: 'Apple Calendar / iOS / macOS (.ics)',
      subtitle: 'Abre directo en la app Calendario de iPhone, iPad o Mac.',
      type: 'ics' as const,
      recommended: platform.primaryOption === 'apple',
    },
    {
      key: 'google' as const,
      title: 'Google Calendar',
      subtitle: 'Ideal para Android, Chrome y cuentas Google.',
      type: 'link' as const,
      href: googleUrl,
      recommended: platform.primaryOption === 'google',
    },
    {
      key: 'outlook' as const,
      title: 'Outlook / Microsoft Calendar',
      subtitle: 'Agrega directo en Outlook.com web.',
      type: 'link' as const,
      href: outlookLiveUrl,
      recommended: platform.primaryOption === 'outlook',
    },
    {
      key: 'ics' as const,
      title: 'Archivo .ics Universal (Windows / Outlook / Linux)',
      subtitle: 'Compatible con Outlook escritorio, Thunderbird y calendarios nativos.',
      type: 'ics' as const,
      recommended: platform.primaryOption === 'ics',
    },
  ];

  // Mostrar primero la opción recomendada para el sistema operativo del visitante
  const sortedOptions = [...options].sort((a, b) => Number(b.recommended) - Number(a.recommended));

  return (
    <div
      className="swiss-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="swiss-modal" role="dialog" aria-modal="true" aria-labelledby="calModalTitle">
        <div className="modal-header">
          <span className="t-micro tnum">
            AGREGAR A TU CALENDARIO · {event.dateCode} · {event.timeLabel} HRS
          </span>
          <button
            type="button"
            className="btn-outline"
            onClick={onClose}
            style={{ padding: '4px 10px', background: 'var(--paper)', color: 'var(--ink)' }}
          >
            (Cerrar ×)
          </button>
        </div>

        <div className="modal-body">
          <div style={{ borderBottom: '2px solid var(--ink)', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="event-cat-badge">
                <span className="cat-swatch" style={{ backgroundColor: event.catColor }} />
                <span>{event.catLabel}</span>
              </span>
              {isAttending && (
                <span
                  className="t-micro"
                  style={{
                    backgroundColor: 'var(--green)',
                    color: 'var(--paper)',
                    padding: '3px 8px',
                    border: '1px solid var(--ink)',
                  }}
                >
                  Confirmado en Mi Agenda ✓
                </span>
              )}
            </div>
            <h3 id="calModalTitle" className="t-lead" style={{ fontWeight: 700, marginTop: '8px' }}>
              {event.title}
            </h3>
            <p className="t-small tnum" style={{ marginTop: '4px' }}>
              {event.stage || 'Patio Central'} · {siteContent.addressShort} · Organiza:{' '}
              {event.organizer || siteContent.venueName}
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--mustard)',
              color: 'var(--ink)',
              border: '2px solid var(--ink)',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
            }}
          >
            <PixelStarSvg color="#D4322B" size={16} />
            <div>
              <p className="t-micro">Sistema detectado: {platform.osLabel}</p>
              <p className="t-small" style={{ fontWeight: 600, marginTop: '2px' }}>
                {platform.recommendationNote}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sortedOptions.map((opt) =>
              opt.type === 'link' ? (
                <a
                  key={opt.key}
                  href={opt.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onNotify(`(Abriendo ${opt.title})`)}
                  className={opt.recommended ? 'btn-primary' : 'btn-outline'}
                  style={{
                    justifyContent: 'space-between',
                    width: '100%',
                    textAlign: 'left',
                    whiteSpace: 'normal',
                  }}
                >
                  <span>
                    <strong>{opt.title}</strong>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 'var(--t-micro)',
                        fontWeight: 500,
                        textTransform: 'none',
                        marginTop: '2px',
                      }}
                    >
                      {opt.subtitle}
                    </span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {opt.recommended && (
                      <span
                        className="t-micro"
                        style={{
                          background: 'var(--mustard)',
                          color: 'var(--ink)',
                          padding: '2px 6px',
                          border: '1px solid var(--ink)',
                        }}
                      >
                        Recomendado
                      </span>
                    )}
                    <PixelIconSvg name="arrow-right" />
                  </span>
                </a>
              ) : (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleDownloadIcs(opt.title)}
                  className={opt.recommended ? 'btn-primary' : 'btn-outline'}
                  style={{
                    justifyContent: 'space-between',
                    width: '100%',
                    textAlign: 'left',
                    whiteSpace: 'normal',
                  }}
                >
                  <span>
                    <strong>{opt.title}</strong>
                    <span
                      style={{
                        display: 'block',
                        fontSize: 'var(--t-micro)',
                        fontWeight: 500,
                        textTransform: 'none',
                        marginTop: '2px',
                      }}
                    >
                      {opt.subtitle}
                    </span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {opt.recommended && (
                      <span
                        className="t-micro"
                        style={{
                          background: 'var(--mustard)',
                          color: 'var(--ink)',
                          padding: '2px 6px',
                          border: '1px solid var(--ink)',
                        }}
                      >
                        Recomendado
                      </span>
                    )}
                    <PixelIconSvg name="arrow-right" />
                  </span>
                </button>
              )
            )}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              borderTop: '1px solid var(--ink)',
              paddingTop: '12px',
            }}
          >
            <a
              href={outlookOfficeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="t-micro"
              style={{ textDecoration: 'underline', color: 'var(--ink)' }}
            >
              ¿Usas Microsoft 365 laboral? Abrir aquí
            </a>

            {onToggleAttending && isAttending && (
              <button
                type="button"
                className="t-micro"
                onClick={() => {
                  onToggleAttending(event.id);
                  onClose();
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--ink)',
                  padding: '6px 10px',
                  cursor: 'pointer',
                }}
              >
                Quitar de Mi Agenda
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
