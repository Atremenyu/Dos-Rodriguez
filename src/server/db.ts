import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
import type {
  CmsUser,
  ContactMessage,
  CustomPage,
  MenuCardStyle,
  MenuItem,
  MessageStatus,
  PageBlock,
  PageStatus,
  PatioEvent,
  SiteContent,
  UserRole,
  UserStatus,
} from '../shared/cmsTypes.ts';
import {
  DEFAULT_CUSTOM_PAGES,
  DEFAULT_EVENTS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_SITE_CONTENT,
} from '../shared/defaultSeedData.ts';
import { hashPassword } from './auth.ts';

export interface StoredUserRecord extends CmsUser {
  passwordHash: string;
}

export type DbEngineMode = 'postgres' | 'sqlite';

class CmsDatabase {
  public readonly mode: DbEngineMode;
  private pgPool: Pool | null = null;
  private sqliteDb: DatabaseSync | null = null;

  constructor() {
    const dbUrl = process.env.DATABASE_URL?.trim();
    if (dbUrl) {
      this.mode = 'postgres';
      const isInternal =
        dbUrl.includes('railway.internal') ||
        dbUrl.includes('localhost') ||
        dbUrl.includes('127.0.0.1');
      this.pgPool = new Pool({
        connectionString: dbUrl,
        ssl: isInternal ? false : { rejectUnauthorized: false },
        max: 10,
      });
    } else {
      this.mode = 'sqlite';
      const dataDir = path.resolve(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const dbPath = path.join(dataDir, 'cms.db');
      this.sqliteDb = new DatabaseSync(dbPath);
      this.sqliteDb.exec('PRAGMA journal_mode = WAL;');
    }
  }

  public async init(): Promise<void> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(`
        CREATE TABLE IF NOT EXISTS site_content (
          id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS menu_items (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          name TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          description TEXT NOT NULL,
          price_simple INTEGER NOT NULL,
          price_papas INTEGER,
          sprite TEXT NOT NULL,
          featured_red BOOLEAN NOT NULL DEFAULT FALSE,
          featured_badge TEXT NOT NULL DEFAULT '',
          card_style TEXT NOT NULL DEFAULT '',
          card_color TEXT NOT NULL DEFAULT '',
          active BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS events (
          id TEXT PRIMARY KEY,
          date_code TEXT NOT NULL,
          iso_date TEXT NOT NULL,
          start_min INTEGER NOT NULL,
          end_min INTEGER NOT NULL,
          time_label TEXT NOT NULL,
          discipline TEXT NOT NULL,
          cat_label TEXT NOT NULL,
          cat_color TEXT NOT NULL,
          title TEXT NOT NULL,
          organizer TEXT NOT NULL DEFAULT '',
          stage TEXT NOT NULL DEFAULT 'Patio Central',
          description TEXT NOT NULL,
          is_free BOOLEAN NOT NULL DEFAULT FALSE,
          presale_price INTEGER,
          door_price INTEGER,
          cover TEXT NOT NULL,
          ticket_url TEXT NOT NULL DEFAULT '',
          banner_url TEXT NOT NULL DEFAULT '',
          capacity INTEGER NOT NULL,
          booked INTEGER NOT NULL DEFAULT 0,
          published BOOLEAN NOT NULL DEFAULT TRUE,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS media_assets (
          id TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pages (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          seo_description TEXT NOT NULL,
          status TEXT NOT NULL,
          show_in_nav BOOLEAN NOT NULL DEFAULT FALSE,
          nav_label TEXT NOT NULL,
          nav_order INTEGER NOT NULL DEFAULT 0,
          blocks JSONB NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          contact TEXT NOT NULL,
          reason TEXT NOT NULL,
          tentative_date TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL,
          internal_notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS featured_badge TEXT NOT NULL DEFAULT '';
        ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS card_color TEXT NOT NULL DEFAULT '';
        ALTER TABLE events ADD COLUMN IF NOT EXISTS organizer TEXT NOT NULL DEFAULT '';
        ALTER TABLE events ADD COLUMN IF NOT EXISTS stage TEXT NOT NULL DEFAULT 'Patio Central';
        ALTER TABLE events ADD COLUMN IF NOT EXISTS is_free BOOLEAN NOT NULL DEFAULT FALSE;
        ALTER TABLE events ADD COLUMN IF NOT EXISTS presale_price INTEGER;
        ALTER TABLE events ADD COLUMN IF NOT EXISTS door_price INTEGER;
        ALTER TABLE events ADD COLUMN IF NOT EXISTS ticket_url TEXT NOT NULL DEFAULT '';
        ALTER TABLE events ADD COLUMN IF NOT EXISTS banner_url TEXT NOT NULL DEFAULT '';
      `);

      const pgCardStyleCheck = await this.pgPool.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt FROM information_schema.columns
         WHERE table_schema = current_schema() AND table_name = 'menu_items' AND column_name = 'card_style'`
      );
      if (Number(pgCardStyleCheck.rows[0]?.cnt ?? 0) === 0) {
        await this.pgPool.query(`
          ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS card_style TEXT NOT NULL DEFAULT '';
          UPDATE menu_items SET card_style = CASE WHEN featured_red THEN 'red' ELSE 'cream' END WHERE card_style = '';
          UPDATE menu_items SET featured_red = TRUE, card_style = 'red' WHERE id IN ('chicken-bufalo', 'fries-gajos');
        `);
      }
    } else if (this.sqliteDb) {
      this.sqliteDb.exec(`
        CREATE TABLE IF NOT EXISTS site_content (
          id TEXT PRIMARY KEY,
          data TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS menu_items (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          name TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          description TEXT NOT NULL,
          price_simple INTEGER NOT NULL,
          price_papas INTEGER,
          sprite TEXT NOT NULL,
          featured_red INTEGER NOT NULL DEFAULT 0,
          featured_badge TEXT NOT NULL DEFAULT '',
          card_style TEXT NOT NULL DEFAULT '',
          card_color TEXT NOT NULL DEFAULT '',
          active INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS events (
          id TEXT PRIMARY KEY,
          date_code TEXT NOT NULL,
          iso_date TEXT NOT NULL,
          start_min INTEGER NOT NULL,
          end_min INTEGER NOT NULL,
          time_label TEXT NOT NULL,
          discipline TEXT NOT NULL,
          cat_label TEXT NOT NULL,
          cat_color TEXT NOT NULL,
          title TEXT NOT NULL,
          organizer TEXT NOT NULL DEFAULT '',
          stage TEXT NOT NULL DEFAULT 'Patio Central',
          description TEXT NOT NULL,
          is_free INTEGER NOT NULL DEFAULT 0,
          presale_price INTEGER,
          door_price INTEGER,
          cover TEXT NOT NULL,
          ticket_url TEXT NOT NULL DEFAULT '',
          banner_url TEXT NOT NULL DEFAULT '',
          capacity INTEGER NOT NULL,
          booked INTEGER NOT NULL DEFAULT 0,
          published INTEGER NOT NULL DEFAULT 1,
          sort_order INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS media_assets (
          id TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS pages (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          seo_description TEXT NOT NULL,
          status TEXT NOT NULL,
          show_in_nav INTEGER NOT NULL DEFAULT 0,
          nav_label TEXT NOT NULL,
          nav_order INTEGER NOT NULL DEFAULT 0,
          blocks TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS contact_messages (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          contact TEXT NOT NULL,
          reason TEXT NOT NULL,
          tentative_date TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL,
          internal_notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      this.runSqliteMigrations();
    }

    await this.seedInitialContentIfEmpty();
    await this.syncEnvAdminIfConfigured();
  }

  private runSqliteMigrations(): void {
    if (!this.sqliteDb) return;
    const menuCols = new Set(
      (this.sqliteDb.prepare('PRAGMA table_info(menu_items)').all() as Array<{ name: string }>).map(
        (c) => c.name
      )
    );
    if (!menuCols.has('featured_badge')) {
      this.sqliteDb.exec("ALTER TABLE menu_items ADD COLUMN featured_badge TEXT NOT NULL DEFAULT '';");
    }
    if (!menuCols.has('card_color')) {
      this.sqliteDb.exec("ALTER TABLE menu_items ADD COLUMN card_color TEXT NOT NULL DEFAULT '';");
    }
    if (!menuCols.has('card_style')) {
      this.sqliteDb.exec("ALTER TABLE menu_items ADD COLUMN card_style TEXT NOT NULL DEFAULT '';");
      this.sqliteDb.exec(
        "UPDATE menu_items SET card_style = CASE WHEN featured_red = 1 THEN 'red' ELSE 'cream' END WHERE card_style = '';"
      );
      this.sqliteDb.exec(
        "UPDATE menu_items SET featured_red = 1, card_style = 'red' WHERE id IN ('chicken-bufalo', 'fries-gajos');"
      );
    }

    const eventCols = new Set(
      (this.sqliteDb.prepare('PRAGMA table_info(events)').all() as Array<{ name: string }>).map(
        (c) => c.name
      )
    );
    const hadOrganizer = eventCols.has('organizer');
    if (!hadOrganizer) {
      this.sqliteDb.exec("ALTER TABLE events ADD COLUMN organizer TEXT NOT NULL DEFAULT '';");
    }
    if (!eventCols.has('stage')) {
      this.sqliteDb.exec("ALTER TABLE events ADD COLUMN stage TEXT NOT NULL DEFAULT 'Patio Central';");
    }
    if (!eventCols.has('is_free')) {
      this.sqliteDb.exec('ALTER TABLE events ADD COLUMN is_free INTEGER NOT NULL DEFAULT 0;');
    }
    if (!eventCols.has('presale_price')) {
      this.sqliteDb.exec('ALTER TABLE events ADD COLUMN presale_price INTEGER;');
    }
    if (!eventCols.has('door_price')) {
      this.sqliteDb.exec('ALTER TABLE events ADD COLUMN door_price INTEGER;');
    }
    if (!eventCols.has('ticket_url')) {
      this.sqliteDb.exec("ALTER TABLE events ADD COLUMN ticket_url TEXT NOT NULL DEFAULT '';");
    }
    if (!eventCols.has('banner_url')) {
      this.sqliteDb.exec("ALTER TABLE events ADD COLUMN banner_url TEXT NOT NULL DEFAULT '';");
    }

    if (!hadOrganizer) {
      for (const defEv of DEFAULT_EVENTS) {
        this.sqliteDb
          .prepare(
            `UPDATE events
             SET organizer = ?, stage = ?, is_free = ?, presale_price = ?, door_price = ?, ticket_url = ?
             WHERE id = ? AND organizer = ''`
          )
          .run(
            defEv.organizer,
            defEv.stage,
            defEv.isFree ? 1 : 0,
            defEv.presalePrice,
            defEv.doorPrice,
            defEv.ticketUrl,
            defEv.id
          );
      }
    }
  }

  private async syncEnvAdminIfConfigured(): Promise<void> {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPass = process.env.ADMIN_PASSWORD?.trim();
    if (!adminEmail || !adminPass) return;

    const existing = await this.getUserByEmail(adminEmail);
    const now = new Date().toISOString();
    const passwordHash = hashPassword(adminPass);
    if (existing) {
      await this.updateUserPasswordAndRole(existing.id, passwordHash, 'admin', 'active', now);
    } else {
      await this.createUser({
        id: crypto.randomUUID(),
        email: adminEmail,
        name: 'Administrador Principal',
        passwordHash,
        role: 'admin',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  public async seedInitialContentIfEmpty(forceOverwrite = false): Promise<void> {
    const now = new Date().toISOString();
    const currentSite = await this.getSiteContentRaw();
    if (forceOverwrite || !currentSite) {
      await this.saveSiteContent(DEFAULT_SITE_CONTENT);
    }

    const menu = await this.listMenuItems(true);
    if (forceOverwrite || menu.length === 0) {
      for (const item of DEFAULT_MENU_ITEMS) {
        await this.upsertMenuItem(item);
      }
    }

    const events = await this.listEvents(true);
    if (forceOverwrite || events.length === 0) {
      for (const ev of DEFAULT_EVENTS) {
        await this.upsertEvent(ev);
      }
    }

    const pages = await this.listPages(true);
    if (forceOverwrite || pages.length === 0) {
      for (const page of DEFAULT_CUSTOM_PAGES) {
        await this.upsertPage({ ...page, updatedAt: now });
      }
    }
  }

  private async getSiteContentRaw(): Promise<SiteContent | null> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query<{ data: SiteContent }>(
        'SELECT data FROM site_content WHERE id = $1 LIMIT 1',
        ['main']
      );
      return res.rows[0]?.data ?? null;
    }
    if (this.sqliteDb) {
      const row = this.sqliteDb
        .prepare('SELECT data FROM site_content WHERE id = ? LIMIT 1')
        .get('main') as { data: string } | undefined;
      return row ? (JSON.parse(row.data) as SiteContent) : null;
    }
    return null;
  }

  public async getSiteContent(): Promise<SiteContent> {
    const found = await this.getSiteContentRaw();
    if (!found) return DEFAULT_SITE_CONTENT;
    const rawPois = Array.isArray(found.mapPois) ? found.mapPois : [];
    const hasLegacyDefaultPois =
      rawPois.length > 0 &&
      rawPois.some((p) => p.key === 'vecinos' && p.x === 332 && p.y === 132) &&
      rawPois.some((p) => p.key === 'dosrdz' && p.x === 256 && p.y === 156);
    const calibratedPois =
      rawPois.length === 0 || hasLegacyDefaultPois ? DEFAULT_SITE_CONTENT.mapPois : rawPois;

    return {
      ...DEFAULT_SITE_CONTENT,
      ...found,
      heroCanvasPhrases:
        Array.isArray(found.heroCanvasPhrases) && found.heroCanvasPhrases.length > 0
          ? found.heroCanvasPhrases
          : DEFAULT_SITE_CONTENT.heroCanvasPhrases,
      contactReasons:
        Array.isArray(found.contactReasons) && found.contactReasons.length > 0
          ? found.contactReasons
          : DEFAULT_SITE_CONTENT.contactReasons,
      sectionsConfig:
        Array.isArray(found.sectionsConfig) && found.sectionsConfig.length > 0
          ? found.sectionsConfig
          : DEFAULT_SITE_CONTENT.sectionsConfig,
      mapPois: calibratedPois,
    };
  }

  public async saveSiteContent(content: SiteContent): Promise<SiteContent> {
    const now = new Date().toISOString();
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO site_content (id, data, updated_at)
         VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
        ['main', JSON.stringify(content), now]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO site_content (id, data, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
        )
        .run('main', JSON.stringify(content), now);
    }
    return content;
  }

  public async listMenuItems(includeInactive = false): Promise<MenuItem[]> {
    if (this.mode === 'postgres' && this.pgPool) {
      const query = includeInactive
        ? 'SELECT * FROM menu_items ORDER BY sort_order ASC, name ASC'
        : 'SELECT * FROM menu_items WHERE active = TRUE ORDER BY sort_order ASC, name ASC';
      const res = await this.pgPool.query(query);
      return res.rows.map((r) => ({
        id: String(r.id),
        category: r.category,
        name: String(r.name),
        subtitle: String(r.subtitle),
        description: String(r.description),
        priceSimple: Number(r.price_simple),
        pricePapas: r.price_papas === null ? null : Number(r.price_papas),
        sprite: r.sprite,
        featuredRed: Boolean(r.featured_red),
        featuredBadge: String(r.featured_badge || ''),
        cardStyle: (String(r.card_style || (r.featured_red ? 'red' : 'cream')) as MenuCardStyle),
        cardColor: String(r.card_color || ''),
        active: Boolean(r.active),
        sortOrder: Number(r.sort_order),
      }));
    }
    if (this.sqliteDb) {
      const query = includeInactive
        ? 'SELECT * FROM menu_items ORDER BY sort_order ASC, name ASC'
        : 'SELECT * FROM menu_items WHERE active = 1 ORDER BY sort_order ASC, name ASC';
      const rows = this.sqliteDb.prepare(query).all() as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: String(r.id),
        category: r.category as MenuItem['category'],
        name: String(r.name),
        subtitle: String(r.subtitle),
        description: String(r.description),
        priceSimple: Number(r.price_simple),
        pricePapas: r.price_papas === null || r.price_papas === undefined ? null : Number(r.price_papas),
        sprite: r.sprite as MenuItem['sprite'],
        featuredRed: Boolean(r.featured_red),
        featuredBadge: String(r.featured_badge || ''),
        cardStyle: (String(r.card_style || (r.featured_red ? 'red' : 'cream')) as MenuCardStyle),
        cardColor: String(r.card_color || ''),
        active: Boolean(r.active),
        sortOrder: Number(r.sort_order),
      }));
    }
    return [];
  }

  public async upsertMenuItem(item: MenuItem): Promise<MenuItem> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO menu_items (id, category, name, subtitle, description, price_simple, price_papas, sprite, featured_red, featured_badge, card_style, card_color, active, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO UPDATE SET
           category = EXCLUDED.category,
           name = EXCLUDED.name,
           subtitle = EXCLUDED.subtitle,
           description = EXCLUDED.description,
           price_simple = EXCLUDED.price_simple,
           price_papas = EXCLUDED.price_papas,
           sprite = EXCLUDED.sprite,
           featured_red = EXCLUDED.featured_red,
           featured_badge = EXCLUDED.featured_badge,
           card_style = EXCLUDED.card_style,
           card_color = EXCLUDED.card_color,
           active = EXCLUDED.active,
           sort_order = EXCLUDED.sort_order`,
        [
          item.id,
          item.category,
          item.name,
          item.subtitle,
          item.description,
          item.priceSimple,
          item.pricePapas,
          item.sprite,
          item.featuredRed,
          item.featuredBadge || '',
          item.cardStyle || (item.featuredRed ? 'red' : 'cream'),
          item.cardColor || '',
          item.active,
          item.sortOrder,
        ]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO menu_items (id, category, name, subtitle, description, price_simple, price_papas, sprite, featured_red, featured_badge, card_style, card_color, active, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             category = excluded.category,
             name = excluded.name,
             subtitle = excluded.subtitle,
             description = excluded.description,
             price_simple = excluded.price_simple,
             price_papas = excluded.price_papas,
             sprite = excluded.sprite,
             featured_red = excluded.featured_red,
             featured_badge = excluded.featured_badge,
             card_style = excluded.card_style,
             card_color = excluded.card_color,
             active = excluded.active,
             sort_order = excluded.sort_order`
        )
        .run(
          item.id,
          item.category,
          item.name,
          item.subtitle,
          item.description,
          item.priceSimple,
          item.pricePapas,
          item.sprite,
          item.featuredRed ? 1 : 0,
          item.featuredBadge || '',
          item.cardStyle || (item.featuredRed ? 'red' : 'cream'),
          item.cardColor || '',
          item.active ? 1 : 0,
          item.sortOrder
        );
    }
    return item;
  }

  public async deleteMenuItem(id: string): Promise<boolean> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM menu_items WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb.prepare('DELETE FROM menu_items WHERE id = ?').run(id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async listEvents(includeDrafts = false): Promise<PatioEvent[]> {
    if (this.mode === 'postgres' && this.pgPool) {
      const query = includeDrafts
        ? 'SELECT * FROM events ORDER BY sort_order ASC, iso_date ASC'
        : 'SELECT * FROM events WHERE published = TRUE ORDER BY sort_order ASC, iso_date ASC';
      const res = await this.pgPool.query(query);
      return res.rows.map((r) => ({
        id: String(r.id),
        dateCode: String(r.date_code),
        isoDate: String(r.iso_date),
        startMin: Number(r.start_min),
        endMin: Number(r.end_min),
        timeLabel: String(r.time_label),
        discipline: r.discipline,
        catLabel: String(r.cat_label),
        catColor: String(r.cat_color),
        title: String(r.title),
        organizer: String(r.organizer || ''),
        stage: String(r.stage || 'Patio Central'),
        description: String(r.description),
        isFree: Boolean(r.is_free),
        presalePrice: r.presale_price === null || r.presale_price === undefined ? null : Number(r.presale_price),
        doorPrice: r.door_price === null || r.door_price === undefined ? null : Number(r.door_price),
        cover: String(r.cover),
        ticketUrl: String(r.ticket_url || ''),
        bannerUrl: String(r.banner_url || ''),
        capacity: Number(r.capacity),
        booked: Number(r.booked),
        published: Boolean(r.published),
        sortOrder: Number(r.sort_order),
      }));
    }
    if (this.sqliteDb) {
      const query = includeDrafts
        ? 'SELECT * FROM events ORDER BY sort_order ASC, iso_date ASC'
        : 'SELECT * FROM events WHERE published = 1 ORDER BY sort_order ASC, iso_date ASC';
      const rows = this.sqliteDb.prepare(query).all() as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: String(r.id),
        dateCode: String(r.date_code),
        isoDate: String(r.iso_date),
        startMin: Number(r.start_min),
        endMin: Number(r.end_min),
        timeLabel: String(r.time_label),
        discipline: r.discipline as PatioEvent['discipline'],
        catLabel: String(r.cat_label),
        catColor: String(r.cat_color),
        title: String(r.title),
        organizer: String(r.organizer || ''),
        stage: String(r.stage || 'Patio Central'),
        description: String(r.description),
        isFree: Boolean(r.is_free),
        presalePrice: r.presale_price === null || r.presale_price === undefined ? null : Number(r.presale_price),
        doorPrice: r.door_price === null || r.door_price === undefined ? null : Number(r.door_price),
        cover: String(r.cover),
        ticketUrl: String(r.ticket_url || ''),
        bannerUrl: String(r.banner_url || ''),
        capacity: Number(r.capacity),
        booked: Number(r.booked),
        published: Boolean(r.published),
        sortOrder: Number(r.sort_order),
      }));
    }
    return [];
  }

  public async upsertEvent(ev: PatioEvent): Promise<PatioEvent> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO events (id, date_code, iso_date, start_min, end_min, time_label, discipline, cat_label, cat_color, title, organizer, stage, description, is_free, presale_price, door_price, cover, ticket_url, banner_url, capacity, booked, published, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
         ON CONFLICT (id) DO UPDATE SET
           date_code = EXCLUDED.date_code,
           iso_date = EXCLUDED.iso_date,
           start_min = EXCLUDED.start_min,
           end_min = EXCLUDED.end_min,
           time_label = EXCLUDED.time_label,
           discipline = EXCLUDED.discipline,
           cat_label = EXCLUDED.cat_label,
           cat_color = EXCLUDED.cat_color,
           title = EXCLUDED.title,
           organizer = EXCLUDED.organizer,
           stage = EXCLUDED.stage,
           description = EXCLUDED.description,
           is_free = EXCLUDED.is_free,
           presale_price = EXCLUDED.presale_price,
           door_price = EXCLUDED.door_price,
           cover = EXCLUDED.cover,
           ticket_url = EXCLUDED.ticket_url,
           banner_url = EXCLUDED.banner_url,
           capacity = EXCLUDED.capacity,
           booked = EXCLUDED.booked,
           published = EXCLUDED.published,
           sort_order = EXCLUDED.sort_order`,
        [
          ev.id,
          ev.dateCode,
          ev.isoDate,
          ev.startMin,
          ev.endMin,
          ev.timeLabel,
          ev.discipline,
          ev.catLabel,
          ev.catColor,
          ev.title,
          ev.organizer || '',
          ev.stage || 'Patio Central',
          ev.description,
          ev.isFree,
          ev.presalePrice,
          ev.doorPrice,
          ev.cover,
          ev.ticketUrl || '',
          ev.bannerUrl || '',
          ev.capacity,
          ev.booked,
          ev.published,
          ev.sortOrder,
        ]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO events (id, date_code, iso_date, start_min, end_min, time_label, discipline, cat_label, cat_color, title, organizer, stage, description, is_free, presale_price, door_price, cover, ticket_url, banner_url, capacity, booked, published, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             date_code = excluded.date_code,
             iso_date = excluded.iso_date,
             start_min = excluded.start_min,
             end_min = excluded.end_min,
             time_label = excluded.time_label,
             discipline = excluded.discipline,
             cat_label = excluded.cat_label,
             cat_color = excluded.cat_color,
             title = excluded.title,
             organizer = excluded.organizer,
             stage = excluded.stage,
             description = excluded.description,
             is_free = excluded.is_free,
             presale_price = excluded.presale_price,
             door_price = excluded.door_price,
             cover = excluded.cover,
             ticket_url = excluded.ticket_url,
             banner_url = excluded.banner_url,
             capacity = excluded.capacity,
             booked = excluded.booked,
             published = excluded.published,
             sort_order = excluded.sort_order`
        )
        .run(
          ev.id,
          ev.dateCode,
          ev.isoDate,
          ev.startMin,
          ev.endMin,
          ev.timeLabel,
          ev.discipline,
          ev.catLabel,
          ev.catColor,
          ev.title,
          ev.organizer || '',
          ev.stage || 'Patio Central',
          ev.description,
          ev.isFree ? 1 : 0,
          ev.presalePrice,
          ev.doorPrice,
          ev.cover,
          ev.ticketUrl || '',
          ev.bannerUrl || '',
          ev.capacity,
          ev.booked,
          ev.published ? 1 : 0,
          ev.sortOrder
        );
    }
    return ev;
  }

  public async saveMediaAsset(id: string, mimeType: string, dataBase64: string): Promise<void> {
    const now = new Date().toISOString();
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO media_assets (id, mime_type, data_base64, created_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE SET mime_type = EXCLUDED.mime_type, data_base64 = EXCLUDED.data_base64`,
        [id, mimeType, dataBase64, now]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO media_assets (id, mime_type, data_base64, created_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET mime_type = excluded.mime_type, data_base64 = excluded.data_base64`
        )
        .run(id, mimeType, dataBase64, now);
    }
  }

  public async getMediaAsset(id: string): Promise<{ mimeType: string; dataBase64: string } | null> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query<{ mime_type: string; data_base64: string }>(
        'SELECT mime_type, data_base64 FROM media_assets WHERE id = $1 LIMIT 1',
        [id]
      );
      const r = res.rows[0];
      return r ? { mimeType: String(r.mime_type), dataBase64: String(r.data_base64) } : null;
    }
    if (this.sqliteDb) {
      const r = this.sqliteDb
        .prepare('SELECT mime_type, data_base64 FROM media_assets WHERE id = ? LIMIT 1')
        .get(id) as { mime_type: string; data_base64: string } | undefined;
      return r ? { mimeType: String(r.mime_type), dataBase64: String(r.data_base64) } : null;
    }
    return null;
  }

  public async deleteEvent(id: string): Promise<boolean> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM events WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb.prepare('DELETE FROM events WHERE id = ?').run(id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async listPages(includeDrafts = false): Promise<CustomPage[]> {
    if (this.mode === 'postgres' && this.pgPool) {
      const query = includeDrafts
        ? 'SELECT * FROM pages ORDER BY nav_order ASC, title ASC'
        : "SELECT * FROM pages WHERE status = 'published' ORDER BY nav_order ASC, title ASC";
      const res = await this.pgPool.query(query);
      return res.rows.map((r) => ({
        id: String(r.id),
        slug: String(r.slug),
        title: String(r.title),
        seoDescription: String(r.seo_description),
        status: r.status as PageStatus,
        showInNav: Boolean(r.show_in_nav),
        navLabel: String(r.nav_label),
        navOrder: Number(r.nav_order),
        blocks: (r.blocks as PageBlock[]) ?? [],
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    if (this.sqliteDb) {
      const query = includeDrafts
        ? 'SELECT * FROM pages ORDER BY nav_order ASC, title ASC'
        : "SELECT * FROM pages WHERE status = 'published' ORDER BY nav_order ASC, title ASC";
      const rows = this.sqliteDb.prepare(query).all() as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: String(r.id),
        slug: String(r.slug),
        title: String(r.title),
        seoDescription: String(r.seo_description),
        status: r.status as PageStatus,
        showInNav: Boolean(r.show_in_nav),
        navLabel: String(r.nav_label),
        navOrder: Number(r.nav_order),
        blocks: JSON.parse(String(r.blocks || '[]')) as PageBlock[],
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    return [];
  }

  public async getPublishedPageBySlug(slug: string): Promise<CustomPage | null> {
    const pages = await this.listPages(false);
    return pages.find((p) => p.slug === slug) ?? null;
  }

  public async upsertPage(page: CustomPage): Promise<CustomPage> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO pages (id, slug, title, seo_description, status, show_in_nav, nav_label, nav_order, blocks, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11)
         ON CONFLICT (id) DO UPDATE SET
           slug = EXCLUDED.slug,
           title = EXCLUDED.title,
           seo_description = EXCLUDED.seo_description,
           status = EXCLUDED.status,
           show_in_nav = EXCLUDED.show_in_nav,
           nav_label = EXCLUDED.nav_label,
           nav_order = EXCLUDED.nav_order,
           blocks = EXCLUDED.blocks,
           updated_at = EXCLUDED.updated_at`,
        [
          page.id,
          page.slug,
          page.title,
          page.seoDescription,
          page.status,
          page.showInNav,
          page.navLabel,
          page.navOrder,
          JSON.stringify(page.blocks),
          page.createdAt,
          page.updatedAt,
        ]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO pages (id, slug, title, seo_description, status, show_in_nav, nav_label, nav_order, blocks, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             slug = excluded.slug,
             title = excluded.title,
             seo_description = excluded.seo_description,
             status = excluded.status,
             show_in_nav = excluded.show_in_nav,
             nav_label = excluded.nav_label,
             nav_order = excluded.nav_order,
             blocks = excluded.blocks,
             updated_at = excluded.updated_at`
        )
        .run(
          page.id,
          page.slug,
          page.title,
          page.seoDescription,
          page.status,
          page.showInNav ? 1 : 0,
          page.navLabel,
          page.navOrder,
          JSON.stringify(page.blocks),
          page.createdAt,
          page.updatedAt
        );
    }
    return page;
  }

  public async deletePage(id: string): Promise<boolean> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM pages WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb.prepare('DELETE FROM pages WHERE id = ?').run(id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async createMessage(msg: ContactMessage): Promise<ContactMessage> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO contact_messages (id, name, contact, reason, tentative_date, message, status, internal_notes, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          msg.id,
          msg.name,
          msg.contact,
          msg.reason,
          msg.tentativeDate,
          msg.message,
          msg.status,
          msg.internalNotes,
          msg.createdAt,
          msg.updatedAt,
        ]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO contact_messages (id, name, contact, reason, tentative_date, message, status, internal_notes, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          msg.id,
          msg.name,
          msg.contact,
          msg.reason,
          msg.tentativeDate,
          msg.message,
          msg.status,
          msg.internalNotes,
          msg.createdAt,
          msg.updatedAt
        );
    }
    return msg;
  }

  public async listMessages(): Promise<ContactMessage[]> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200');
      return res.rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        contact: String(r.contact),
        reason: String(r.reason),
        tentativeDate: String(r.tentative_date),
        message: String(r.message),
        status: r.status as MessageStatus,
        internalNotes: String(r.internal_notes || ''),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    if (this.sqliteDb) {
      const rows = this.sqliteDb
        .prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200')
        .all() as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        contact: String(r.contact),
        reason: String(r.reason),
        tentativeDate: String(r.tentative_date),
        message: String(r.message),
        status: r.status as MessageStatus,
        internalNotes: String(r.internal_notes || ''),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    return [];
  }

  public async updateMessage(
    id: string,
    status: MessageStatus,
    internalNotes: string
  ): Promise<boolean> {
    const now = new Date().toISOString();
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query(
        'UPDATE contact_messages SET status = $1, internal_notes = $2, updated_at = $3 WHERE id = $4',
        [status, internalNotes, now, id]
      );
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb
        .prepare('UPDATE contact_messages SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?')
        .run(status, internalNotes, now, id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async deleteMessage(id: string): Promise<boolean> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM contact_messages WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async countAdmins(): Promise<number> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query<{ cnt: string }>(
        "SELECT COUNT(*)::text AS cnt FROM users WHERE role = 'admin' AND status = 'active'"
      );
      return Number(res.rows[0]?.cnt ?? 0);
    }
    if (this.sqliteDb) {
      const row = this.sqliteDb
        .prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND status = 'active'")
        .get() as { cnt: number };
      return Number(row?.cnt ?? 0);
    }
    return 0;
  }

  public async getUserByEmail(email: string): Promise<StoredUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM users WHERE email = $1 LIMIT 1', [normalized]);
      const r = res.rows[0];
      if (!r) return null;
      return {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        passwordHash: String(r.password_hash),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    }
    if (this.sqliteDb) {
      const r = this.sqliteDb
        .prepare('SELECT * FROM users WHERE email = ? LIMIT 1')
        .get(normalized) as Record<string, unknown> | undefined;
      if (!r) return null;
      return {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        passwordHash: String(r.password_hash),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    }
    return null;
  }

  public async getUserById(id: string): Promise<StoredUserRecord | null> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
      const r = res.rows[0];
      if (!r) return null;
      return {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        passwordHash: String(r.password_hash),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    }
    if (this.sqliteDb) {
      const r = this.sqliteDb
        .prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
        .get(id) as Record<string, unknown> | undefined;
      if (!r) return null;
      return {
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        passwordHash: String(r.password_hash),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    }
    return null;
  }

  public async listUsers(): Promise<CmsUser[]> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query(
        'SELECT id, email, name, role, status, created_at, updated_at FROM users ORDER BY created_at ASC'
      );
      return res.rows.map((r) => ({
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    if (this.sqliteDb) {
      const rows = this.sqliteDb
        .prepare('SELECT id, email, name, role, status, created_at, updated_at FROM users ORDER BY created_at ASC')
        .all() as Array<Record<string, unknown>>;
      return rows.map((r) => ({
        id: String(r.id),
        email: String(r.email),
        name: String(r.name),
        role: r.role as UserRole,
        status: r.status as UserStatus,
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      }));
    }
    return [];
  }

  public async createUser(user: StoredUserRecord): Promise<CmsUser> {
    const email = user.email.trim().toLowerCase();
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        `INSERT INTO users (id, email, name, password_hash, role, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [user.id, email, user.name, user.passwordHash, user.role, user.status, user.createdAt, user.updatedAt]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare(
          `INSERT INTO users (id, email, name, password_hash, role, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(user.id, email, user.name, user.passwordHash, user.role, user.status, user.createdAt, user.updatedAt);
    }
    return {
      id: user.id,
      email,
      name: user.name,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  public async updateUserMeta(
    id: string,
    name: string,
    role: UserRole,
    status: UserStatus,
    passwordHash?: string
  ): Promise<boolean> {
    const now = new Date().toISOString();
    if (this.mode === 'postgres' && this.pgPool) {
      const res = passwordHash
        ? await this.pgPool.query(
            'UPDATE users SET name = $1, role = $2, status = $3, password_hash = $4, updated_at = $5 WHERE id = $6',
            [name, role, status, passwordHash, now, id]
          )
        : await this.pgPool.query(
            'UPDATE users SET name = $1, role = $2, status = $3, updated_at = $4 WHERE id = $5',
            [name, role, status, now, id]
          );
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = passwordHash
        ? this.sqliteDb
            .prepare('UPDATE users SET name = ?, role = ?, status = ?, password_hash = ?, updated_at = ? WHERE id = ?')
            .run(name, role, status, passwordHash, now, id)
        : this.sqliteDb
            .prepare('UPDATE users SET name = ?, role = ?, status = ?, updated_at = ? WHERE id = ?')
            .run(name, role, status, now, id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  private async updateUserPasswordAndRole(
    id: string,
    passwordHash: string,
    role: UserRole,
    status: UserStatus,
    updatedAt: string
  ): Promise<void> {
    if (this.mode === 'postgres' && this.pgPool) {
      await this.pgPool.query(
        'UPDATE users SET password_hash = $1, role = $2, status = $3, updated_at = $4 WHERE id = $5',
        [passwordHash, role, status, updatedAt, id]
      );
    } else if (this.sqliteDb) {
      this.sqliteDb
        .prepare('UPDATE users SET password_hash = ?, role = ?, status = ?, updated_at = ? WHERE id = ?')
        .run(passwordHash, role, status, updatedAt, id);
    }
  }

  public async updateUserPassword(id: string, passwordHash: string): Promise<boolean> {
    const now = new Date().toISOString();
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query(
        'UPDATE users SET password_hash = $1, updated_at = $2 WHERE id = $3',
        [passwordHash, now, id]
      );
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb
        .prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
        .run(passwordHash, now, id);
      return Number(res.changes) > 0;
    }
    return false;
  }

  public async deleteUser(id: string): Promise<boolean> {
    if (this.mode === 'postgres' && this.pgPool) {
      const res = await this.pgPool.query('DELETE FROM users WHERE id = $1', [id]);
      return (res.rowCount ?? 0) > 0;
    }
    if (this.sqliteDb) {
      const res = this.sqliteDb.prepare('DELETE FROM users WHERE id = ?').run(id);
      return Number(res.changes) > 0;
    }
    return false;
  }
}

export const cmsDb = new CmsDatabase();
