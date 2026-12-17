import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken } from './src/server/auth.ts';
import { cmsDb } from './src/server/db.ts';
import type {
  CmsUser,
  CustomPage,
  EventDiscipline,
  HomeSectionConfig,
  HomeSectionKey,
  MapPoiConfig,
  MenuCardStyle,
  MenuCategory,
  MenuItem,
  MenuSprite,
  MessageStatus,
  PageBlock,
  PageBlockType,
  PageStatus,
  PatioEvent,
  SiteContent,
  SurfaceTheme,
  UserRole,
  UserStatus,
} from './src/shared/cmsTypes.ts';
import { DEFAULT_SITE_CONTENT } from './src/shared/defaultSeedData.ts';

interface AuthenticatedRequest extends Request {
  cmsUser?: CmsUser;
}

const VALID_ROLES: UserRole[] = ['admin', 'editor', 'events_manager', 'inbox_viewer'];
const VALID_USER_STATUSES: UserStatus[] = ['active', 'disabled'];
const VALID_MENU_CATEGORIES: MenuCategory[] = ['burgers', 'fries', 'extras', 'drinks'];
const VALID_MENU_CARD_STYLES: MenuCardStyle[] = ['cream', 'paper', 'red', 'mustard', 'mint', 'custom'];
const VALID_SPRITES: MenuSprite[] = [
  'classic',
  'gran',
  'bacon',
  'especial',
  'chicken',
  'fries',
  'extra',
  'drink',
];
const VALID_DISCIPLINES: EventDiscipline[] = ['tocadas', 'lecturas', 'arte', 'mercaditos'];
const VALID_PAGE_STATUSES: PageStatus[] = ['draft', 'published'];
const VALID_SURFACES: SurfaceTheme[] = ['cream', 'paper', 'red', 'mustard'];
const VALID_SECTION_KEYS: HomeSectionKey[] = ['hero', 'menu', 'patio', 'ubicacion', 'contacto'];
const VALID_BLOCK_TYPES: PageBlockType[] = [
  'hero',
  'editorial_grid',
  'cards_grid',
  'menu_spotlight',
  'events_feed',
  'promo_banner',
  'contact_form',
  'checker_divider',
];
const VALID_MSG_STATUSES: MessageStatus[] = ['new', 'in_review', 'replied', 'archived'];

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function sanitizeSafeUrl(raw: unknown): string {
  const s = cleanStr(raw, 300);
  if (!s) return '';
  if (s.startsWith('#') || s.startsWith('/')) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return s;
    }
  } catch {
    return '';
  }
  return '';
}

function toPublicUser(user: CmsUser): CmsUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesión requerida. Inicia sesión en el panel CMS.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Tu sesión expiró o no es válida. Vuelve a iniciar sesión.' });
    return;
  }

  const user = await cmsDb.getUserById(payload.uid);
  if (!user || user.status !== 'active') {
    res.status(403).json({ error: 'Tu cuenta está suspendida o no existe.' });
    return;
  }

  req.cmsUser = toPublicUser(user);
  next();
}

function requireRole(allowed: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const user = req.cmsUser;
    if (!user || !allowed.includes(user.role)) {
      res.status(403).json({ error: 'No tienes permisos suficientes para esta sección del CMS.' });
      return;
    }
    next();
  };
}

async function startServer(): Promise<void> {
  await cmsDb.init();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  /* --------------------------------------------------------------------------
     HEALTHCHECK (RAILWAY)
     -------------------------------------------------------------------------- */
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      db: cmsDb.mode,
      timestamp: new Date().toISOString(),
    });
  });

  /* --------------------------------------------------------------------------
     RUTAS PÚBLICAS DEL SITIO
     -------------------------------------------------------------------------- */
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const [siteContent, menuItems, events, pages] = await Promise.all([
        cmsDb.getSiteContent(),
        cmsDb.listMenuItems(false),
        cmsDb.listEvents(false),
        cmsDb.listPages(false),
      ]);
      res.json({ siteContent, menuItems, events, pages });
    } catch (err) {
      console.error('Error loading public bootstrap:', err);
      res.status(500).json({ error: 'No se pudo cargar la información del sitio.' });
    }
  });

  app.get('/api/public/pages/:slug', async (req, res) => {
    try {
      const slug = slugify(req.params.slug || '');
      if (!slug) {
        res.status(404).json({ error: 'Página no encontrada.' });
        return;
      }
      const page = await cmsDb.getPublishedPageBySlug(slug);
      if (!page) {
        res.status(404).json({ error: 'Página no encontrada o en borrador.' });
        return;
      }
      res.json({ page });
    } catch (err) {
      console.error('Error loading public page:', err);
      res.status(500).json({ error: 'Error al obtener la página.' });
    }
  });

  app.get('/api/media/:id', async (req, res) => {
    try {
      const id = cleanStr(req.params.id, 100);
      if (!/^[a-zA-Z0-9._-]+$/.test(id)) {
        res.status(400).send('Invalid media ID');
        return;
      }
      const asset = await cmsDb.getMediaAsset(id);
      if (!asset) {
        res.status(404).send('Media not found');
        return;
      }
      const buf = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buf);
    } catch (err) {
      console.error('Media serve error:', err);
      res.status(500).send('Error al servir imagen');
    }
  });

  app.post('/api/public/contact', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = cleanStr(body?.name, 120);
      const contact = cleanStr(body?.contact, 160);
      const reason = cleanStr(body?.reason, 80) || 'mesa';
      const tentativeDate = cleanStr(body?.tentativeDate, 32);
      const message = cleanStr(body?.message, 2500);

      if (name.length < 2 || contact.length < 4 || message.length < 5) {
        res.status(400).json({
          error: 'Completa nombre, teléfono o correo y mensaje válido antes de enviar.',
        });
        return;
      }

      const now = new Date().toISOString();
      const saved = await cmsDb.createMessage({
        id: crypto.randomUUID(),
        name,
        contact,
        reason,
        tentativeDate,
        message,
        status: 'new',
        internalNotes: '',
        createdAt: now,
        updatedAt: now,
      });

      res.status(201).json({ ok: true, id: saved.id });
    } catch (err) {
      console.error('Error saving contact message:', err);
      res.status(500).json({ error: 'No se pudo registrar el mensaje.' });
    }
  });

  /* --------------------------------------------------------------------------
     AUTENTICACIÓN & BOOTSTRAP PRIMER ADMIN
     -------------------------------------------------------------------------- */
  app.get('/api/auth/status', async (req: AuthenticatedRequest, res) => {
    try {
      const adminCount = await cmsDb.countAdmins();
      const envConfigured = Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
      const needsBootstrap = adminCount === 0 && !envConfigured;

      let user: CmsUser | null = null;
      const header = req.headers.authorization;
      if (header && header.startsWith('Bearer ')) {
        const payload = verifySessionToken(header.slice('Bearer '.length).trim());
        if (payload) {
          const found = await cmsDb.getUserById(payload.uid);
          if (found && found.status === 'active') {
            user = toPublicUser(found);
          }
        }
      }

      res.json({
        needsBootstrap,
        dbMode: cmsDb.mode,
        user,
      });
    } catch (err) {
      console.error('Auth status error:', err);
      res.status(500).json({ error: 'Error verificando estado de autenticación.' });
    }
  });

  app.post('/api/auth/bootstrap', async (req, res) => {
    try {
      const adminCount = await cmsDb.countAdmins();
      const envConfigured = Boolean(process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim());
      if (adminCount > 0 || envConfigured) {
        res.status(403).json({ error: 'El administrador inicial ya fue configurado.' });
        return;
      }

      const body = req.body as Record<string, unknown>;
      const email = cleanStr(body?.email, 160).toLowerCase();
      const name = cleanStr(body?.name, 100) || 'Administrador';
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!email.includes('@') || password.length < 8) {
        res.status(400).json({
          error: 'Ingresa un correo válido y una contraseña de al menos 8 caracteres.',
        });
        return;
      }

      const now = new Date().toISOString();
      const created = await cmsDb.createUser({
        id: crypto.randomUUID(),
        email,
        name,
        passwordHash: hashPassword(password),
        role: 'admin',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });

      const token = signSessionToken(created.id, created.role);
      res.status(201).json({ token, user: created });
    } catch (err) {
      console.error('Bootstrap error:', err);
      res.status(500).json({ error: 'No se pudo registrar el administrador inicial.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const email = cleanStr(body?.email, 160).toLowerCase();
      const password = typeof body?.password === 'string' ? body.password : '';

      if (!email || !password) {
        res.status(400).json({ error: 'Ingresa correo y contraseña.' });
        return;
      }

      const found = await cmsDb.getUserByEmail(email);
      if (!found || !verifyPassword(password, found.passwordHash)) {
        res.status(401).json({ error: 'Credenciales inválidas.' });
        return;
      }

      if (found.status !== 'active') {
        res.status(403).json({ error: 'Esta cuenta está deshabilitada por el administrador.' });
        return;
      }

      const user = toPublicUser(found);
      const token = signSessionToken(user.id, user.role);
      res.json({ token, user });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.cmsUser });
  });

  app.patch('/api/auth/password', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.cmsUser?.id;
      if (!userId) {
        res.status(401).json({ error: 'Sesión inválida.' });
        return;
      }
      const body = (req.body ?? {}) as Record<string, unknown>;
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
      if (!currentPassword || newPassword.length < 8) {
        res.status(400).json({
          error: 'Ingresa tu contraseña actual y una nueva contraseña de al menos 8 caracteres.',
        });
        return;
      }
      const stored = await cmsDb.getUserById(userId);
      if (!stored || !verifyPassword(currentPassword, stored.passwordHash)) {
        res.status(401).json({ error: 'La contraseña actual es incorrecta.' });
        return;
      }
      await cmsDb.updateUserPassword(userId, hashPassword(newPassword));
      res.json({ ok: true });
    } catch (err) {
      console.error('Change own password error:', err);
      res.status(500).json({ error: 'No se pudo actualizar la contraseña.' });
    }
  });

  /* --------------------------------------------------------------------------
     PANEL CMS PROTEGIDO (/api/admin/*)
     -------------------------------------------------------------------------- */
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireRole(['admin', 'editor', 'events_manager', 'inbox_viewer']),
    async (_req, res) => {
      try {
        const [menu, events, pages, messages, users] = await Promise.all([
          cmsDb.listMenuItems(true),
          cmsDb.listEvents(true),
          cmsDb.listPages(true),
          cmsDb.listMessages(),
          cmsDb.listUsers(),
        ]);

        res.json({
          dbMode: cmsDb.mode,
          stats: {
            menuTotal: menu.length,
            menuActive: menu.filter((m) => m.active).length,
            eventsTotal: events.length,
            eventsPublished: events.filter((e) => e.published).length,
            pagesTotal: pages.length,
            pagesPublished: pages.filter((p) => p.status === 'published').length,
            messagesTotal: messages.length,
            messagesNew: messages.filter((m) => m.status === 'new').length,
            usersTotal: users.length,
          },
        });
      } catch (err) {
        console.error('Overview error:', err);
        res.status(500).json({ error: 'Error al cargar métricas del panel.' });
      }
    }
  );

  // 1. Secciones y textos globales
  app.get(
    '/api/admin/site-content',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (_req, res) => {
      const siteContent = await cmsDb.getSiteContent();
      res.json({ siteContent });
    }
  );

  app.put(
    '/api/admin/site-content',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      try {
        const raw = (req.body ?? {}) as Partial<SiteContent>;
        const phrasesRaw = Array.isArray(raw.heroCanvasPhrases)
          ? raw.heroCanvasPhrases.map((p) => cleanStr(p, 60)).filter(Boolean).slice(0, 6)
          : DEFAULT_SITE_CONTENT.heroCanvasPhrases;

        const reasonsRaw = Array.isArray(raw.contactReasons)
          ? raw.contactReasons.map((r) => cleanStr(r, 120)).filter(Boolean).slice(0, 12)
          : DEFAULT_SITE_CONTENT.contactReasons;

        const sectionsRaw: HomeSectionConfig[] = Array.isArray(raw.sectionsConfig)
          ? raw.sectionsConfig
              .filter((s): s is HomeSectionConfig =>
                Boolean(s && VALID_SECTION_KEYS.includes(s.key as HomeSectionKey))
              )
              .map((s, idx) => ({
                key: s.key,
                label: cleanStr(s.label, 80) || s.key,
                navLabel: cleanStr(s.navLabel, 40) || s.key,
                visible: s.visible !== false,
                order: Math.max(1, Math.min(20, Math.round(Number(s.order) || idx + 1))),
              }))
          : DEFAULT_SITE_CONTENT.sectionsConfig;

        // Asegurar que no falte ninguna sección oficial
        const mergedSections = DEFAULT_SITE_CONTENT.sectionsConfig.map((defSec) => {
          const found = sectionsRaw.find((s) => s.key === defSec.key);
          return found || defSec;
        });

        const mapPoisRaw: MapPoiConfig[] = Array.isArray(raw.mapPois)
          ? raw.mapPois
              .slice(0, 12)
              .map((p, idx) => ({
                key: cleanStr(p.key, 40) || `poi-${idx + 1}`,
                label: cleanStr(p.label, 120) || `Punto ${idx + 1}`,
                badge: cleanStr(p.badge, 30) || '(Ref)',
                tag: cleanStr(p.tag, 120) || '(REFERENCIA)',
                title: cleanStr(p.title, 140) || `Punto ${idx + 1}`,
                desc: cleanStr(p.desc, 600),
                meta: cleanStr(p.meta, 160),
                x: Math.max(10, Math.min(490, Math.round(Number(p.x) || 256))),
                y: Math.max(10, Math.min(310, Math.round(Number(p.y) || 156))),
                color: /^#[0-9A-Fa-f]{6}$/.test(String(p.color || ''))
                  ? String(p.color)
                  : '#D4322B',
              }))
          : DEFAULT_SITE_CONTENT.mapPois;

        const nextContent: SiteContent = {
          brandName: cleanStr(raw.brandName, 60) || DEFAULT_SITE_CONTENT.brandName,
          estYear: cleanStr(raw.estYear, 12) || DEFAULT_SITE_CONTENT.estYear,
          heroCanvasPhrases:
            phrasesRaw.length > 0 ? phrasesRaw : DEFAULT_SITE_CONTENT.heroCanvasPhrases,
          heroTitle: cleanStr(raw.heroTitle, 240) || DEFAULT_SITE_CONTENT.heroTitle,
          heroLead: cleanStr(raw.heroLead, 800) || DEFAULT_SITE_CONTENT.heroLead,
          heroCtaPrimary: cleanStr(raw.heroCtaPrimary, 60) || DEFAULT_SITE_CONTENT.heroCtaPrimary,
          heroCtaSecondary: cleanStr(raw.heroCtaSecondary, 60) || DEFAULT_SITE_CONTENT.heroCtaSecondary,
          scheduleLabel: cleanStr(raw.scheduleLabel, 80) || DEFAULT_SITE_CONTENT.scheduleLabel,
          addressShort: cleanStr(raw.addressShort, 80) || DEFAULT_SITE_CONTENT.addressShort,
          whatsappDisplay: cleanStr(raw.whatsappDisplay, 40) || DEFAULT_SITE_CONTENT.whatsappDisplay,
          whatsappRaw:
            cleanStr(raw.whatsappRaw, 20).replace(/[^0-9]/g, '') || DEFAULT_SITE_CONTENT.whatsappRaw,
          venueName: cleanStr(raw.venueName, 80) || DEFAULT_SITE_CONTENT.venueName,
          socialHandle: cleanStr(raw.socialHandle, 60) || DEFAULT_SITE_CONTENT.socialHandle,
          patioHandle: cleanStr(raw.patioHandle, 60) || DEFAULT_SITE_CONTENT.patioHandle,
          menuSectionTitle: cleanStr(raw.menuSectionTitle, 120) || DEFAULT_SITE_CONTENT.menuSectionTitle,
          menuSectionLead: cleanStr(raw.menuSectionLead, 500) || DEFAULT_SITE_CONTENT.menuSectionLead,
          menuAsideNote: cleanStr(raw.menuAsideNote, 500) || DEFAULT_SITE_CONTENT.menuAsideNote,
          extrasBoxTitle: cleanStr(raw.extrasBoxTitle, 80) || DEFAULT_SITE_CONTENT.extrasBoxTitle,
          drinksSectionLabel:
            cleanStr(raw.drinksSectionLabel, 60) || DEFAULT_SITE_CONTENT.drinksSectionLabel,
          promoBannerHours: cleanStr(raw.promoBannerHours, 80) || DEFAULT_SITE_CONTENT.promoBannerHours,
          promoBannerHoursSub:
            cleanStr(raw.promoBannerHoursSub, 80) || DEFAULT_SITE_CONTENT.promoBannerHoursSub,
          promoBannerText: cleanStr(raw.promoBannerText, 240) || DEFAULT_SITE_CONTENT.promoBannerText,
          promoFrequentText:
            cleanStr(raw.promoFrequentText, 180) || DEFAULT_SITE_CONTENT.promoFrequentText,
          patioSidebarSubtitle:
            cleanStr(raw.patioSidebarSubtitle, 120) || DEFAULT_SITE_CONTENT.patioSidebarSubtitle,
          patioSidebarDesc: cleanStr(raw.patioSidebarDesc, 600) || DEFAULT_SITE_CONTENT.patioSidebarDesc,
          patioSectionTitle:
            cleanStr(raw.patioSectionTitle, 120) || DEFAULT_SITE_CONTENT.patioSectionTitle,
          patioSectionLead: cleanStr(raw.patioSectionLead, 600) || DEFAULT_SITE_CONTENT.patioSectionLead,
          locationCoordinates:
            cleanStr(raw.locationCoordinates, 120) || DEFAULT_SITE_CONTENT.locationCoordinates,
          locationSectionTitle:
            cleanStr(raw.locationSectionTitle, 120) || DEFAULT_SITE_CONTENT.locationSectionTitle,
          locationFullAddress:
            cleanStr(raw.locationFullAddress, 400) || DEFAULT_SITE_CONTENT.locationFullAddress,
          locationGoogleMapsUrl:
            sanitizeSafeUrl(raw.locationGoogleMapsUrl) || DEFAULT_SITE_CONTENT.locationGoogleMapsUrl,
          contactOperationText:
            cleanStr(raw.contactOperationText, 400) || DEFAULT_SITE_CONTENT.contactOperationText,
          contactSectionTitle:
            cleanStr(raw.contactSectionTitle, 120) || DEFAULT_SITE_CONTENT.contactSectionTitle,
          contactSectionLead:
            cleanStr(raw.contactSectionLead, 500) || DEFAULT_SITE_CONTENT.contactSectionLead,
          contactReasons:
            reasonsRaw.length > 0 ? reasonsRaw : DEFAULT_SITE_CONTENT.contactReasons,
          footerCopyright: cleanStr(raw.footerCopyright, 160) || DEFAULT_SITE_CONTENT.footerCopyright,
          footerRestaurantNote:
            cleanStr(raw.footerRestaurantNote, 240) || DEFAULT_SITE_CONTENT.footerRestaurantNote,
          footerPatioNote: cleanStr(raw.footerPatioNote, 300) || DEFAULT_SITE_CONTENT.footerPatioNote,
          sectionsConfig: mergedSections,
          mapPois: mapPoisRaw.length > 0 ? mapPoisRaw : DEFAULT_SITE_CONTENT.mapPois,
        };

        const saved = await cmsDb.saveSiteContent(nextContent);
        res.json({ siteContent: saved });
      } catch (err) {
        console.error('Save site content error:', err);
        res.status(500).json({ error: 'No se pudo guardar el contenido del sitio.' });
      }
    }
  );

  // 2. Menú & Precios
  app.get(
    '/api/admin/menu-items',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (_req, res) => {
      const items = await cmsDb.listMenuItems(true);
      res.json({ items });
    }
  );

  app.post(
    '/api/admin/menu-items',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      try {
        const b = (req.body ?? {}) as Record<string, unknown>;
        const name = cleanStr(b.name, 100);
        if (!name) {
          res.status(400).json({ error: 'El nombre del platillo es obligatorio.' });
          return;
        }
        const category = VALID_MENU_CATEGORIES.includes(b.category as MenuCategory)
          ? (b.category as MenuCategory)
          : 'burgers';
        const sprite = VALID_SPRITES.includes(b.sprite as MenuSprite)
          ? (b.sprite as MenuSprite)
          : 'classic';
        const priceSimple = Math.max(0, Math.min(100000, Math.round(Number(b.priceSimple) || 0)));
        const pricePapasRaw =
          b.pricePapas === null || b.pricePapas === '' || b.pricePapas === undefined
            ? null
            : Math.max(0, Math.min(100000, Math.round(Number(b.pricePapas) || 0)));

        const cardStyle: MenuCardStyle = VALID_MENU_CARD_STYLES.includes(b.cardStyle as MenuCardStyle)
          ? (b.cardStyle as MenuCardStyle)
          : b.featuredRed
            ? 'red'
            : 'cream';
        const rawColor = cleanStr(b.cardColor, 20);
        const cardColor =
          cardStyle === 'custom'
            ? /^#[0-9a-fA-F]{6}$/.test(rawColor)
              ? rawColor.toUpperCase()
              : '#D4322B'
            : '';

        const item: MenuItem = {
          id: cleanStr(b.id, 80) || `item-${slugify(name)}-${crypto.randomUUID().slice(0, 6)}`,
          category,
          name,
          subtitle: cleanStr(b.subtitle, 100),
          description: cleanStr(b.description, 500),
          priceSimple,
          pricePapas: pricePapasRaw,
          sprite,
          featuredRed: cardStyle === 'red' || Boolean(b.featuredRed),
          featuredBadge: cleanStr(b.featuredBadge, 30),
          cardStyle,
          cardColor,
          active: b.active !== false,
          sortOrder: Math.max(0, Math.min(9999, Math.round(Number(b.sortOrder) || 0))),
        };

        const saved = await cmsDb.upsertMenuItem(item);
        res.status(201).json({ item: saved });
      } catch (err) {
        console.error('Create menu item error:', err);
        res.status(500).json({ error: 'No se pudo guardar el platillo.' });
      }
    }
  );

  app.put(
    '/api/admin/menu-items/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      try {
        const id = cleanStr(req.params.id, 80);
        const b = (req.body ?? {}) as Record<string, unknown>;
        const name = cleanStr(b.name, 100);
        if (!id || !name) {
          res.status(400).json({ error: 'ID y nombre son obligatorios.' });
          return;
        }
        const category = VALID_MENU_CATEGORIES.includes(b.category as MenuCategory)
          ? (b.category as MenuCategory)
          : 'burgers';
        const sprite = VALID_SPRITES.includes(b.sprite as MenuSprite)
          ? (b.sprite as MenuSprite)
          : 'classic';
        const priceSimple = Math.max(0, Math.min(100000, Math.round(Number(b.priceSimple) || 0)));
        const pricePapasRaw =
          b.pricePapas === null || b.pricePapas === '' || b.pricePapas === undefined
            ? null
            : Math.max(0, Math.min(100000, Math.round(Number(b.pricePapas) || 0)));
        const cardStyle: MenuCardStyle = VALID_MENU_CARD_STYLES.includes(b.cardStyle as MenuCardStyle)
          ? (b.cardStyle as MenuCardStyle)
          : b.featuredRed
            ? 'red'
            : 'cream';
        const rawColor = cleanStr(b.cardColor, 20);
        const cardColor =
          cardStyle === 'custom'
            ? /^#[0-9a-fA-F]{6}$/.test(rawColor)
              ? rawColor.toUpperCase()
              : '#D4322B'
            : '';

        const saved = await cmsDb.upsertMenuItem({
          id,
          category,
          name,
          subtitle: cleanStr(b.subtitle, 100),
          description: cleanStr(b.description, 500),
          priceSimple,
          pricePapas: pricePapasRaw,
          sprite,
          featuredRed: cardStyle === 'red' || Boolean(b.featuredRed),
          featuredBadge: cleanStr(b.featuredBadge, 30),
          cardStyle,
          cardColor,
          active: b.active !== false,
          sortOrder: Math.max(0, Math.min(9999, Math.round(Number(b.sortOrder) || 0))),
        });

        res.json({ item: saved });
      } catch (err) {
        console.error('Update menu item error:', err);
        res.status(500).json({ error: 'No se pudo actualizar el platillo.' });
      }
    }
  );

  app.delete(
    '/api/admin/menu-items/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      const deleted = await cmsDb.deleteMenuItem(cleanStr(req.params.id, 80));
      if (!deleted) {
        res.status(404).json({ error: 'Platillo no encontrado.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // 3. Eventos Patio Escobedo
  function buildEventPayload(id: string, b: Record<string, unknown>): PatioEvent {
    const title = cleanStr(b.title, 200);
    const dateCode = cleanStr(b.dateCode, 30).toUpperCase();
    const isoDate = cleanStr(b.isoDate, 20);
    const discipline = VALID_DISCIPLINES.includes(b.discipline as EventDiscipline)
      ? (b.discipline as EventDiscipline)
      : 'tocadas';
    const isFree = Boolean(b.isFree);
    const presalePrice =
      isFree || b.presalePrice === null || b.presalePrice === '' || b.presalePrice === undefined
        ? null
        : Math.max(0, Math.min(100000, Math.round(Number(b.presalePrice) || 0)));
    const doorPrice =
      isFree || b.doorPrice === null || b.doorPrice === '' || b.doorPrice === undefined
        ? null
        : Math.max(0, Math.min(100000, Math.round(Number(b.doorPrice) || 0)));

    let cover = cleanStr(b.cover, 160);
    if (!cover) {
      if (isFree) {
        cover = 'Entrada Libre';
      } else {
        const parts: string[] = [];
        if (presalePrice !== null) parts.push(`Preventa: $${presalePrice} MXN`);
        if (doorPrice !== null) parts.push(`Día del evento: $${doorPrice} MXN`);
        cover = parts.length > 0 ? parts.join(' / ') : 'Entrada Libre';
      }
    }

    return {
      id,
      dateCode,
      isoDate,
      startMin: Math.max(0, Math.min(1440, Math.round(Number(b.startMin) || 1200))),
      endMin: Math.max(0, Math.min(1440, Math.round(Number(b.endMin) || 1440))),
      timeLabel: cleanStr(b.timeLabel, 40) || '20.00–00.00',
      discipline,
      catLabel: cleanStr(b.catLabel, 60) || 'Tocadas & Conciertos',
      catColor: /^#[0-9A-Fa-f]{6}$/.test(String(b.catColor || '')) ? String(b.catColor) : '#D4322B',
      title,
      organizer: cleanStr(b.organizer, 140),
      stage: cleanStr(b.stage, 100) || 'Patio Central',
      description: cleanStr(b.description, 1000),
      isFree,
      presalePrice,
      doorPrice,
      cover,
      ticketUrl: sanitizeSafeUrl(b.ticketUrl),
      bannerUrl: sanitizeSafeUrl(b.bannerUrl),
      capacity: Math.max(1, Math.min(5000, Math.round(Number(b.capacity) || 100))),
      booked: Math.max(0, Math.min(5000, Math.round(Number(b.booked) || 0))),
      published: b.published !== false,
      sortOrder: Math.max(0, Math.min(9999, Math.round(Number(b.sortOrder) || 0))),
    };
  }

  const ALLOWED_MEDIA_MIMES: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };

  app.post(
    '/api/admin/media',
    requireAuth,
    requireRole(['admin', 'events_manager', 'editor']),
    async (req, res) => {
      try {
        const b = (req.body ?? {}) as Record<string, unknown>;
        const dataUrl = typeof b.dataUrl === 'string' ? b.dataUrl.trim() : '';
        const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
        if (!match) {
          res.status(400).json({
            error: 'Formato de imagen inválido. Usa JPG, PNG, WebP o GIF.',
          });
          return;
        }
        const mime = match[1];
        const base64 = match[2];
        const decodedBytes = Math.floor((base64.length * 3) / 4);
        if (decodedBytes > 3_500_000) {
          res.status(400).json({
            error: 'La imagen supera el límite de 3.5 MB después de optimizar.',
          });
          return;
        }
        const ext = ALLOWED_MEDIA_MIMES[mime] || 'webp';
        const id = `banner-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
        await cmsDb.saveMediaAsset(id, mime, base64);
        res.status(201).json({ url: `/api/media/${id}`, id });
      } catch (err) {
        console.error('Upload media error:', err);
        res.status(500).json({ error: 'No se pudo subir el banner del evento.' });
      }
    }
  );

  app.get(
    '/api/admin/events',
    requireAuth,
    requireRole(['admin', 'events_manager']),
    async (_req, res) => {
      const events = await cmsDb.listEvents(true);
      res.json({ events });
    }
  );

  app.post(
    '/api/admin/events',
    requireAuth,
    requireRole(['admin', 'events_manager']),
    async (req, res) => {
      try {
        const b = (req.body ?? {}) as Record<string, unknown>;
        const title = cleanStr(b.title, 200);
        const dateCode = cleanStr(b.dateCode, 30);
        const isoDate = cleanStr(b.isoDate, 20);
        if (!title || !dateCode || !isoDate) {
          res.status(400).json({ error: 'Título, fecha corta y fecha ISO son obligatorios.' });
          return;
        }
        const id = cleanStr(b.id, 80) || `ev-${slugify(title)}-${crypto.randomUUID().slice(0, 6)}`;
        const saved = await cmsDb.upsertEvent(buildEventPayload(id, b));
        res.status(201).json({ event: saved });
      } catch (err) {
        console.error('Create event error:', err);
        res.status(500).json({ error: 'No se pudo guardar el evento.' });
      }
    }
  );

  app.put(
    '/api/admin/events/:id',
    requireAuth,
    requireRole(['admin', 'events_manager']),
    async (req, res) => {
      try {
        const id = cleanStr(req.params.id, 80);
        const b = (req.body ?? {}) as Record<string, unknown>;
        const title = cleanStr(b.title, 200);
        const dateCode = cleanStr(b.dateCode, 30);
        const isoDate = cleanStr(b.isoDate, 20);
        if (!id || !title || !dateCode || !isoDate) {
          res.status(400).json({ error: 'Faltan campos obligatorios del evento.' });
          return;
        }
        const saved = await cmsDb.upsertEvent(buildEventPayload(id, b));
        res.json({ event: saved });
      } catch (err) {
        console.error('Update event error:', err);
        res.status(500).json({ error: 'No se pudo actualizar el evento.' });
      }
    }
  );

  app.delete(
    '/api/admin/events/:id',
    requireAuth,
    requireRole(['admin', 'events_manager']),
    async (req, res) => {
      const deleted = await cmsDb.deleteEvent(cleanStr(req.params.id, 80));
      if (!deleted) {
        res.status(404).json({ error: 'Evento no encontrado.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // 4. Páginas Dinámicas & Constructor por Bloques
  function sanitizeBlocks(rawBlocks: unknown): PageBlock[] {
    if (!Array.isArray(rawBlocks)) return [];
    return rawBlocks.slice(0, 20).map((raw, idx) => {
      const b = (raw ?? {}) as Record<string, unknown>;
      const type = VALID_BLOCK_TYPES.includes(b.type as PageBlockType)
        ? (b.type as PageBlockType)
        : 'editorial_grid';
      const surface = VALID_SURFACES.includes(b.surface as SurfaceTheme)
        ? (b.surface as SurfaceTheme)
        : 'cream';
      const d = ((b.data ?? {}) as Record<string, unknown>);
      const items = Array.isArray(d.items)
        ? d.items.slice(0, 16).map((item, iIdx) => {
            const it = (item ?? {}) as Record<string, unknown>;
            return {
              id: cleanStr(it.id, 60) || `card-${idx}-${iIdx}`,
              title: cleanStr(it.title, 120),
              subtitle: cleanStr(it.subtitle, 100),
              price: cleanStr(it.price, 40),
              description: cleanStr(it.description, 500),
              ctaLabel: cleanStr(it.ctaLabel, 40),
              ctaUrl: sanitizeSafeUrl(it.ctaUrl),
            };
          })
        : undefined;

      return {
        id: cleanStr(b.id, 60) || `blk-${idx}-${crypto.randomUUID().slice(0, 5)}`,
        type,
        surface,
        data: {
          kicker: cleanStr(d.kicker, 100),
          title: cleanStr(d.title, 200),
          subtitle: cleanStr(d.subtitle, 140),
          body: cleanStr(d.body, 2500),
          ctaLabel: cleanStr(d.ctaLabel, 60),
          ctaUrl: sanitizeSafeUrl(d.ctaUrl),
          accentColor: /^#[0-9A-Fa-f]{6}$/.test(String(d.accentColor || ''))
            ? String(d.accentColor)
            : '#D4322B',
          categoryFilter:
            d.categoryFilter === 'burgers' || d.categoryFilter === 'fries' ? d.categoryFilter : 'all',
          disciplineFilter: VALID_DISCIPLINES.includes(d.disciplineFilter as EventDiscipline)
            ? (d.disciplineFilter as EventDiscipline)
            : 'all',
          items,
          showStars: Boolean(d.showStars),
          showEmblem: Boolean(d.showEmblem),
        },
      };
    });
  }

  app.get(
    '/api/admin/pages',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (_req, res) => {
      const pages = await cmsDb.listPages(true);
      res.json({ pages });
    }
  );

  app.post(
    '/api/admin/pages',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      try {
        const b = (req.body ?? {}) as Record<string, unknown>;
        const title = cleanStr(b.title, 140);
        const slug = slugify(cleanStr(b.slug, 100) || title);
        if (!title || !slug) {
          res.status(400).json({ error: 'Título y URL (slug) válidos son obligatorios.' });
          return;
        }

        const existing = await cmsDb.listPages(true);
        if (existing.some((p) => p.slug === slug)) {
          res.status(409).json({ error: `Ya existe una página con la ruta /p/${slug}.` });
          return;
        }

        const now = new Date().toISOString();
        const page: CustomPage = {
          id: `page-${slug}-${crypto.randomUUID().slice(0, 5)}`,
          slug,
          title,
          seoDescription: cleanStr(b.seoDescription, 240),
          status: VALID_PAGE_STATUSES.includes(b.status as PageStatus)
            ? (b.status as PageStatus)
            : 'draft',
          showInNav: Boolean(b.showInNav),
          navLabel: cleanStr(b.navLabel, 30) || title.slice(0, 24),
          navOrder: Math.max(0, Math.min(999, Math.round(Number(b.navOrder) || 0))),
          blocks: sanitizeBlocks(b.blocks),
          createdAt: now,
          updatedAt: now,
        };

        const saved = await cmsDb.upsertPage(page);
        res.status(201).json({ page: saved });
      } catch (err) {
        console.error('Create page error:', err);
        res.status(500).json({ error: 'No se pudo crear la página.' });
      }
    }
  );

  app.put(
    '/api/admin/pages/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      try {
        const id = cleanStr(req.params.id, 80);
        const b = (req.body ?? {}) as Record<string, unknown>;
        const title = cleanStr(b.title, 140);
        const slug = slugify(cleanStr(b.slug, 100) || title);
        if (!id || !title || !slug) {
          res.status(400).json({ error: 'ID, título y slug válidos son obligatorios.' });
          return;
        }

        const existing = await cmsDb.listPages(true);
        const current = existing.find((p) => p.id === id);
        if (existing.some((p) => p.slug === slug && p.id !== id)) {
          res.status(409).json({ error: `Otra página ya utiliza la ruta /p/${slug}.` });
          return;
        }

        const now = new Date().toISOString();
        const page: CustomPage = {
          id,
          slug,
          title,
          seoDescription: cleanStr(b.seoDescription, 240),
          status: VALID_PAGE_STATUSES.includes(b.status as PageStatus)
            ? (b.status as PageStatus)
            : 'draft',
          showInNav: Boolean(b.showInNav),
          navLabel: cleanStr(b.navLabel, 30) || title.slice(0, 24),
          navOrder: Math.max(0, Math.min(999, Math.round(Number(b.navOrder) || 0))),
          blocks: sanitizeBlocks(b.blocks),
          createdAt: current?.createdAt || now,
          updatedAt: now,
        };

        const saved = await cmsDb.upsertPage(page);
        res.json({ page: saved });
      } catch (err) {
        console.error('Update page error:', err);
        res.status(500).json({ error: 'No se pudo actualizar la página.' });
      }
    }
  );

  app.delete(
    '/api/admin/pages/:id',
    requireAuth,
    requireRole(['admin', 'editor']),
    async (req, res) => {
      const deleted = await cmsDb.deletePage(cleanStr(req.params.id, 80));
      if (!deleted) {
        res.status(404).json({ error: 'Página no encontrada.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // 5. Bandeja de Mensajes de Formularios
  app.get(
    '/api/admin/messages',
    requireAuth,
    requireRole(['admin', 'events_manager', 'inbox_viewer']),
    async (_req, res) => {
      const messages = await cmsDb.listMessages();
      res.json({ messages });
    }
  );

  app.patch(
    '/api/admin/messages/:id',
    requireAuth,
    requireRole(['admin', 'events_manager', 'inbox_viewer']),
    async (req, res) => {
      const id = cleanStr(req.params.id, 80);
      const b = (req.body ?? {}) as Record<string, unknown>;
      const status = VALID_MSG_STATUSES.includes(b.status as MessageStatus)
        ? (b.status as MessageStatus)
        : 'in_review';
      const internalNotes = cleanStr(b.internalNotes, 1000);

      const ok = await cmsDb.updateMessage(id, status, internalNotes);
      if (!ok) {
        res.status(404).json({ error: 'Mensaje no encontrado.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  app.delete(
    '/api/admin/messages/:id',
    requireAuth,
    requireRole(['admin']),
    async (req, res) => {
      const ok = await cmsDb.deleteMessage(cleanStr(req.params.id, 80));
      if (!ok) {
        res.status(404).json({ error: 'Mensaje no encontrado.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // 6. Gestión de Usuarios & Roles (Solo Admin)
  app.get('/api/admin/users', requireAuth, requireRole(['admin']), async (_req, res) => {
    const users = await cmsDb.listUsers();
    res.json({ users });
  });

  app.post('/api/admin/users', requireAuth, requireRole(['admin']), async (req, res) => {
    try {
      const b = (req.body ?? {}) as Record<string, unknown>;
      const email = cleanStr(b.email, 160).toLowerCase();
      const name = cleanStr(b.name, 100);
      const password = typeof b.password === 'string' ? b.password : '';
      const role = VALID_ROLES.includes(b.role as UserRole) ? (b.role as UserRole) : 'editor';

      if (!email.includes('@') || !name || password.length < 8) {
        res.status(400).json({
          error: 'Correo válido, nombre y contraseña de al menos 8 caracteres son obligatorios.',
        });
        return;
      }

      const existing = await cmsDb.getUserByEmail(email);
      if (existing) {
        res.status(409).json({ error: 'Ya existe un usuario con ese correo electrónico.' });
        return;
      }

      const now = new Date().toISOString();
      const created = await cmsDb.createUser({
        id: crypto.randomUUID(),
        email,
        name,
        passwordHash: hashPassword(password),
        role,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });

      res.status(201).json({ user: created });
    } catch (err) {
      console.error('Create user error:', err);
      res.status(500).json({ error: 'No se pudo crear el usuario.' });
    }
  });

  app.patch(
    '/api/admin/users/:id',
    requireAuth,
    requireRole(['admin']),
    async (req: AuthenticatedRequest, res) => {
      try {
        const id = cleanStr(req.params.id, 80);
        const target = await cmsDb.getUserById(id);
        if (!target) {
          res.status(404).json({ error: 'Usuario no encontrado.' });
          return;
        }

        const b = (req.body ?? {}) as Record<string, unknown>;
        const name = cleanStr(b.name, 100) || target.name;
        const role = VALID_ROLES.includes(b.role as UserRole) ? (b.role as UserRole) : target.role;
        const status = VALID_USER_STATUSES.includes(b.status as UserStatus)
          ? (b.status as UserStatus)
          : target.status;
        const newPassword = typeof b.password === 'string' ? b.password : '';

        if (newPassword && newPassword.length < 8) {
          res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' });
          return;
        }

        if (target.role === 'admin' && target.status === 'active' && (role !== 'admin' || status !== 'active')) {
          const adminCount = await cmsDb.countAdmins();
          if (adminCount <= 1) {
            res.status(400).json({
              error: 'Debe permanecer al menos un administrador activo en el sistema.',
            });
            return;
          }
        }

        const hash = newPassword ? hashPassword(newPassword) : undefined;
        await cmsDb.updateUserMeta(id, name, role, status, hash);
        const updated = await cmsDb.getUserById(id);
        res.json({ user: updated ? toPublicUser(updated) : null });
      } catch (err) {
        console.error('Update user error:', err);
        res.status(500).json({ error: 'No se pudo actualizar el usuario.' });
      }
    }
  );

  app.delete(
    '/api/admin/users/:id',
    requireAuth,
    requireRole(['admin']),
    async (req: AuthenticatedRequest, res) => {
      const id = cleanStr(req.params.id, 80);
      if (req.cmsUser?.id === id) {
        res.status(400).json({ error: 'No puedes eliminar tu propia cuenta activa.' });
        return;
      }
      const target = await cmsDb.getUserById(id);
      if (!target) {
        res.status(404).json({ error: 'Usuario no encontrado.' });
        return;
      }
      if (target.role === 'admin' && target.status === 'active') {
        const adminCount = await cmsDb.countAdmins();
        if (adminCount <= 1) {
          res.status(400).json({ error: 'No puedes eliminar al último administrador activo.' });
          return;
        }
      }
      await cmsDb.deleteUser(id);
      res.json({ ok: true });
    }
  );

  // 7. Restaurar / sincronizar datos oficiales semilla (Solo Admin)
  app.post('/api/admin/seed-defaults', requireAuth, requireRole(['admin']), async (_req, res) => {
    try {
      await cmsDb.seedInitialContentIfEmpty(true);
      res.json({ ok: true });
    } catch (err) {
      console.error('Seed defaults error:', err);
      res.status(500).json({ error: 'Error restaurando los datos base.' });
    }
  });

  /* --------------------------------------------------------------------------
     SERVICIO FRONTEND (VITE DEV MIDDLEWARE O STATIC DIST EN RAILWAY PROD)
     -------------------------------------------------------------------------- */
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    app.use((req, res, next) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api/') &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/node_modules/') &&
        !req.path.startsWith('/assets/') &&
        !/\.[a-zA-Z0-9]{1,8}$/.test(req.path)
      ) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
      next();
    });
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '365d', immutable: true }));
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build dist/index.html no encontrado. Ejecuta npm run build.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[Dos Rodríguez CMS] Servidor activo en puerto ${port} (DB: ${cmsDb.mode})`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
