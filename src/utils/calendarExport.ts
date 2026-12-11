import type { PatioEvent, SiteContent } from '../shared/cmsTypes';

export type VisitorOs = 'ios' | 'macos' | 'android' | 'windows' | 'linux' | 'other';

export interface PlatformRecommendation {
  os: VisitorOs;
  osLabel: string;
  primaryOption: 'apple' | 'google' | 'outlook' | 'ics';
  recommendationNote: string;
}

export function detectVisitorPlatform(): PlatformRecommendation {
  if (typeof navigator === 'undefined') {
    return {
      os: 'other',
      osLabel: 'Navegador Web',
      primaryOption: 'google',
      recommendationNote: 'Elige tu calendario preferido o descarga el archivo .ics universal.',
    };
  }

  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  const maxTouch = navigator.maxTouchPoints || 0;

  // iPhone / iPod / iPad (including iPadOS 13+ reporting MacIntel with touch)
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (/Macintosh/i.test(ua) && maxTouch > 1);

  if (isIos) {
    return {
      os: 'ios',
      osLabel: 'iPhone / iPad (iOS)',
      primaryOption: 'apple',
      recommendationNote: 'En iOS puedes abrir directo en Apple Calendar (.ics) o usar Google Calendar.',
    };
  }

  if (/Android/i.test(ua)) {
    return {
      os: 'android',
      osLabel: 'Android',
      primaryOption: 'google',
      recommendationNote: 'En Android te recomendamos agregarlo directo a Google Calendar.',
    };
  }

  if (/Mac|Darwin/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    return {
      os: 'macos',
      osLabel: 'macOS',
      primaryOption: 'apple',
      recommendationNote: 'En Mac el archivo .ics abre Apple Calendar al instante, o usa Google / Outlook.',
    };
  }

  if (/Win/i.test(platform) || /Windows/i.test(ua)) {
    return {
      os: 'windows',
      osLabel: 'Windows',
      primaryOption: 'outlook',
      recommendationNote: 'En Windows puedes abrir Outlook Web, descargar .ics para tu app de calendario o usar Google.',
    };
  }

  if (/Linux|X11/i.test(platform) || /Linux/i.test(ua)) {
    return {
      os: 'linux',
      osLabel: 'Linux / Desktop',
      primaryOption: 'ics',
      recommendationNote: 'Descarga el archivo .ics compatible o agrégalo a Google Calendar.',
    };
  }

  return {
    os: 'other',
    osLabel: 'Dispositivo Web',
    primaryOption: 'google',
    recommendationNote: 'Elige Google Calendar, Apple Calendar (.ics) o Outlook.',
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatUtcIcsDate(d: Date): string {
  return (
    d.getUTCFullYear() +
    pad2(d.getUTCMonth() + 1) +
    pad2(d.getUTCDate()) +
    'T' +
    pad2(d.getUTCHours()) +
    pad2(d.getUTCMinutes()) +
    pad2(d.getUTCSeconds()) +
    'Z'
  );
}

function formatIsoOffsetDate(baseIsoDate: string, totalMinutesFromMidnight: number): Date {
  // Nuevo León / Monterrey usa UTC-06:00 todo el año
  const [yStr, mStr, dStr] = (baseIsoDate || '2026-04-17').split('-');
  const y = Number(yStr) || 2026;
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;

  const extraDays = Math.floor(totalMinutesFromMidnight / 1440);
  const minsInDay = ((totalMinutesFromMidnight % 1440) + 1440) % 1440;
  const hh = Math.floor(minsInDay / 60);
  const mm = minsInDay % 60;

  // Construimos fecha base en UTC y sumamos días, luego ajustamos +6 horas (UTC-6 Monterrey -> UTC)
  const utcMs = Date.UTC(y, m - 1, d + extraDays, hh + 6, mm, 0);
  return new Date(utcMs);
}

export function getEventDates(ev: PatioEvent): {
  startDate: Date;
  endDate: Date;
  utcStart: string;
  utcEnd: string;
  isoStartMonterrey: string;
  isoEndMonterrey: string;
} {
  const startMin = Number.isFinite(ev.startMin) ? ev.startMin : 1200;
  let endMin = Number.isFinite(ev.endMin) ? ev.endMin : startMin + 120;
  if (endMin <= startMin) {
    endMin += 1440; // Evento que cruza medianoche
  }

  const startDate = formatIsoOffsetDate(ev.isoDate, startMin);
  const endDate = formatIsoOffsetDate(ev.isoDate, endMin);

  return {
    startDate,
    endDate,
    utcStart: formatUtcIcsDate(startDate),
    utcEnd: formatUtcIcsDate(endDate),
    isoStartMonterrey: startDate.toISOString(),
    isoEndMonterrey: endDate.toISOString(),
  };
}

function buildEventSummaryAndDetails(ev: PatioEvent, siteContent: SiteContent) {
  const title = `${ev.title} — ${siteContent.venueName}`;
  const location = `${ev.stage || 'Patio Central'}, ${siteContent.venueName} (${siteContent.locationFullAddress})`;

  const priceLine = ev.isFree
    ? 'Entrada Libre'
    : ev.presalePrice !== null || ev.doorPrice !== null
      ? [
          ev.presalePrice !== null ? `Preventa: $${ev.presalePrice} MXN` : null,
          ev.doorPrice !== null ? `Día del evento: $${ev.doorPrice} MXN` : null,
        ]
          .filter(Boolean)
          .join(' | ')
      : ev.cover;

  const lines = [
    ev.description,
    '',
    `Categoría: ${ev.catLabel}`,
    `Organiza: ${ev.organizer || siteContent.venueName}`,
    `Escenario: ${ev.stage || 'Patio Central'}`,
    `Costo: ${priceLine}`,
    ev.ticketUrl ? `Preventa / Boletos: ${ev.ticketUrl}` : null,
    `Informes WhatsApp: ${siteContent.whatsappDisplay}`,
  ].filter((x): x is string => x !== null);

  return {
    title,
    location,
    details: lines.join('\n'),
  };
}

export function buildGoogleCalendarUrl(ev: PatioEvent, siteContent: SiteContent): string {
  const { utcStart, utcEnd } = getEventDates(ev);
  const { title, location, details } = buildEventSummaryAndDetails(ev, siteContent);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${utcStart}/${utcEnd}`,
    details,
    location,
    ctz: 'America/Monterrey',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookWebCalendarUrl(
  ev: PatioEvent,
  siteContent: SiteContent,
  variant: 'live' | 'office' = 'live'
): string {
  const { isoStartMonterrey, isoEndMonterrey } = getEventDates(ev);
  const { title, location, details } = buildEventSummaryAndDetails(ev, siteContent);

  const base =
    variant === 'office'
      ? 'https://outlook.office.com/calendar/0/deeplink/compose'
      : 'https://outlook.live.com/calendar/0/deeplink/compose';

  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt: isoStartMonterrey,
    enddt: isoEndMonterrey,
    body: details,
    location,
  });

  return `${base}?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildIcsContent(ev: PatioEvent, siteContent: SiteContent): string {
  const { utcStart, utcEnd } = getEventDates(ev);
  const { title, location, details } = buildEventSummaryAndDetails(ev, siteContent);
  const nowUtc = formatUtcIcsDate(new Date());
  const eventUrl = ev.ticketUrl || (typeof window !== 'undefined' ? window.location.href : 'https://dosrodriguez.mx');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Dos Rodriguez//Patio Escobedo//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${ev.id}@patioescobedo.dosrodriguez`,
    `DTSTAMP:${nowUtc}`,
    `DTSTART:${utcStart}`,
    `DTEND:${utcEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(details)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `URL:${escapeIcsText(eventUrl)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n') + '\r\n';
}

export function downloadEventIcs(ev: PatioEvent, siteContent: SiteContent): void {
  const ics = buildIcsContent(ev, siteContent);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeSlug = (ev.title || 'evento')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeSlug || 'patio-escobedo'}-${ev.isoDate || 'evento'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
