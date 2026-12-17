import React, { useEffect, useState } from 'react';
import type {
  CmsUser,
  ContactMessage,
  CustomPage,
  EventDiscipline,
  MenuCardStyle,
  MenuCategory,
  MenuItem,
  MenuSprite,
  MessageStatus,
  PatioEvent,
  SiteContent,
  UserRole,
  UserStatus,
} from '../../shared/cmsTypes';
import {
  MENU_CARD_STYLE_OPTIONS,
  MENU_CUSTOM_SWATCHES,
  getMenuCardAppearance,
  normalizeHexColor,
} from '../../shared/menuCardTheme';
import { BitmapTextSvg, FoodSpriteSvg, OfficialEmblemSvg, PixelIconSvg } from '../PixelArt';
import { PageBuilderEditor } from './PageBuilderEditor';

type CmsTab = 'overview' | 'sections' | 'menu' | 'events' | 'pages' | 'messages' | 'users';

interface OverviewStats {
  menuTotal: number;
  menuActive: number;
  eventsTotal: number;
  eventsPublished: number;
  pagesTotal: number;
  pagesPublished: number;
  messagesTotal: number;
  messagesNew: number;
  usersTotal: number;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin Total',
  editor: 'Editor Contenido & Menú',
  events_manager: 'Gestor Eventos Patio',
  inbox_viewer: 'Moderador Mensajes',
};

const ROLE_PERMISSIONS: Record<UserRole, CmsTab[]> = {
  admin: ['overview', 'sections', 'menu', 'events', 'pages', 'messages', 'users'],
  editor: ['overview', 'sections', 'menu', 'pages'],
  events_manager: ['overview', 'events', 'messages'],
  inbox_viewer: ['overview', 'messages'],
};

const MSG_STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'Nuevo',
  in_review: 'En revisión',
  replied: 'Respondido',
  archived: 'Archivado',
};

function minsToTimeInput(mins: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(mins)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function timeInputToMins(val: string, isEnd = false): number {
  const [hh, mm] = val.split(':').map((n) => Number(n));
  if (Number.isNaN(hh) || Number.isNaN(mm)) return isEnd ? 1440 : 1200;
  if (isEnd && hh === 0 && mm === 0) return 1440;
  return Math.max(0, Math.min(1440, hh * 60 + mm));
}

function formatTimeRangeLabel(startMin: number, endMin: number): string {
  const fmt = (m: number) => {
    if (m >= 1440) return '00.00';
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return `${hh}.${mm}`;
  };
  return `${fmt(startMin)}–${fmt(endMin)}`;
}

export const CmsDashboard: React.FC<{
  onBackToSite: () => void;
  onSiteDataChanged: () => Promise<void>;
}> = ({ onBackToSite, onSiteDataChanged }) => {
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<CmsUser | null>(null);
  const [needsBootstrap, setNeedsBootstrap] = useState<boolean>(false);
  const [dbMode, setDbMode] = useState<'postgres' | 'sqlite'>('sqlite');
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  // Login / Bootstrap form state
  const [authName, setAuthName] = useState('Administrador Dos Rodríguez');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // CMS Data state
  const [activeTab, setActiveTab] = useState<CmsTab>('overview');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [siteDraft, setSiteDraft] = useState<SiteContent | null>(null);
  const [menuList, setMenuList] = useState<MenuItem[]>([]);
  const [eventsList, setEventsList] = useState<PatioEvent[]>([]);
  const [pagesList, setPagesList] = useState<CustomPage[]>([]);
  const [messagesList, setMessagesList] = useState<ContactMessage[]>([]);
  const [usersList, setUsersList] = useState<CmsUser[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals / Inline Editors
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<'all' | MenuCategory>('all');

  const [editingEvent, setEditingEvent] = useState<PatioEvent | null>(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [msgFilter, setMsgFilter] = useState<'all' | MessageStatus>('all');
  const [msgSearch, setMsgSearch] = useState('');
  const [msgReasonFilter, setMsgReasonFilter] = useState('all');
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('editor');
  const [editingUser, setEditingUser] = useState<CmsUser | null>(null);
  const [editUserPassword, setEditUserPassword] = useState('');

  // Own password update state
  const [ownCurrPass, setOwnCurrPass] = useState('');
  const [ownNewPass, setOwnNewPass] = useState('');
  const [ownPassSaving, setOwnPassSaving] = useState(false);

  const showToast = (msg: string) => setToastMsg(msg);
  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((data: { needsBootstrap?: boolean; dbMode?: 'postgres' | 'sqlite' }) => {
        setNeedsBootstrap(Boolean(data.needsBootstrap));
        if (data.dbMode) setDbMode(data.dbMode);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  const authHeaders = (tok: string) => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${tok}`,
  });

  const loadAllPermittedData = async (tok: string, role: UserRole) => {
    const allowed = ROLE_PERMISSIONS[role];
    try {
      const ovRes = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (ovRes.ok) {
        const ov = (await ovRes.json()) as { stats: OverviewStats; dbMode: 'postgres' | 'sqlite' };
        setStats(ov.stats);
        setDbMode(ov.dbMode);
      }

      if (allowed.includes('sections')) {
        const scRes = await fetch('/api/admin/site-content', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (scRes.ok) {
          const d = (await scRes.json()) as { siteContent: SiteContent };
          setSiteDraft(d.siteContent);
        }
      }
      if (allowed.includes('menu')) {
        const mRes = await fetch('/api/admin/menu-items', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (mRes.ok) {
          const d = (await mRes.json()) as { items: MenuItem[] };
          setMenuList(d.items);
        }
      }
      if (allowed.includes('events')) {
        const eRes = await fetch('/api/admin/events', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (eRes.ok) {
          const d = (await eRes.json()) as { events: PatioEvent[] };
          setEventsList(d.events);
        }
      }
      if (allowed.includes('pages')) {
        const pRes = await fetch('/api/admin/pages', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (pRes.ok) {
          const d = (await pRes.json()) as { pages: CustomPage[] };
          setPagesList(d.pages);
        }
      }
      if (allowed.includes('messages')) {
        const msgRes = await fetch('/api/admin/messages', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (msgRes.ok) {
          const d = (await msgRes.json()) as { messages: ContactMessage[] };
          setMessagesList(d.messages);
        }
      }
      if (allowed.includes('users')) {
        const uRes = await fetch('/api/admin/users', {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (uRes.ok) {
          const d = (await uRes.json()) as { users: CmsUser[] };
          setUsersList(d.users);
        }
      }
    } catch (err) {
      console.error('Error loading CMS data:', err);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = needsBootstrap ? '/api/auth/bootstrap' : '/api/auth/login';
      const payload = needsBootstrap
        ? { name: authName.trim(), email: authEmail.trim(), password: authPassword }
        : { email: authEmail.trim(), password: authPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        user?: CmsUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'No se pudo autenticar.');
      }

      setToken(data.token);
      setCurrentUser(data.user);
      setNeedsBootstrap(false);
      setAuthPassword('');
      setActiveTab('overview');
      await loadAllPermittedData(data.token, data.user.role);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Error de autenticación.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setCurrentUser(null);
    setSiteDraft(null);
    setMenuList([]);
    setEventsList([]);
    setPagesList([]);
    setMessagesList([]);
    setUsersList([]);
  };

  // Save Site Content
  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !siteDraft || !currentUser) return;
    const res = await fetch('/api/admin/site-content', {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(siteDraft),
    });
    if (res.ok) {
      showToast('(Textos y secciones actualizados en vivo)');
      await onSiteDataChanged();
      await loadAllPermittedData(token, currentUser.role);
    } else {
      showToast('(Error al guardar textos)');
    }
  };

  // Save Menu Item
  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingMenuItem || !currentUser) return;
    const isCreate = !menuList.some((m) => m.id === editingMenuItem.id);
    const url = isCreate
      ? '/api/admin/menu-items'
      : `/api/admin/menu-items/${encodeURIComponent(editingMenuItem.id)}`;
    const res = await fetch(url, {
      method: isCreate ? 'POST' : 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(editingMenuItem),
    });
    if (res.ok) {
      setEditingMenuItem(null);
      showToast('(Platillo guardado en el menú)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(d.error || '(Error guardando platillo)');
    }
  };

  const handleDeleteMenuItem = async (id: string) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/menu-items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('(Platillo eliminado)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    }
  };

  const optimizeImageFileToDataUrl = async (file: File): Promise<string> => {
    const rawDataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      reader.readAsDataURL(file);
    });
    if (file.type === 'image/gif') return rawDataUrl;

    return await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1440;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL('image/webp', 0.88);
        resolve(out.startsWith('data:image/webp') ? out : canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });
  };

  const handleUploadEventBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !token || !editingEvent) return;
    setUploadingBanner(true);
    try {
      const dataUrl = await optimizeImageFileToDataUrl(file);
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify({ dataUrl }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (res.ok && data.url) {
        setEditingEvent((prev) => (prev ? { ...prev, bannerUrl: data.url || '' } : prev));
        showToast('(Banner del evento subido correctamente)');
      } else {
        showToast(data.error || '(No se pudo subir el banner)');
      }
    } catch {
      showToast('(Error procesando la imagen del banner)');
    } finally {
      setUploadingBanner(false);
    }
  };

  // Save Event
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingEvent || !currentUser) return;
    const isCreate = !eventsList.some((ev) => ev.id === editingEvent.id);
    const url = isCreate
      ? '/api/admin/events'
      : `/api/admin/events/${encodeURIComponent(editingEvent.id)}`;
    const res = await fetch(url, {
      method: isCreate ? 'POST' : 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify(editingEvent),
    });
    if (res.ok) {
      setEditingEvent(null);
      showToast('(Evento guardado en Patio Escobedo)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(d.error || '(Error guardando evento)');
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('(Evento eliminado)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    }
  };

  // Messages
  const handleUpdateMessageStatus = async (id: string, status: MessageStatus, notes: string) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify({ status, internalNotes: notes }),
    });
    if (res.ok) {
      showToast(`(Mensaje marcado como ${MSG_STATUS_LABELS[status]})`);
      await loadAllPermittedData(token, currentUser.role);
      setSelectedMsg((prev) => (prev && prev.id === id ? { ...prev, status, internalNotes: notes } : prev));
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      if (selectedMsg?.id === id) setSelectedMsg(null);
      showToast('(Mensaje eliminado)');
      await loadAllPermittedData(token, currentUser.role);
    }
  };

  // Users
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !currentUser) return;
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify({
        email: newUserEmail,
        name: newUserName,
        password: newUserPass,
        role: newUserRole,
      }),
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setNewUserEmail('');
      setNewUserName('');
      setNewUserPass('');
      showToast('(Usuario creado correctamente)');
      await loadAllPermittedData(token, currentUser.role);
    } else {
      showToast(d.error || '(No se pudo crear el usuario)');
    }
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingUser || !currentUser) return;
    const res = await fetch(`/api/admin/users/${encodeURIComponent(editingUser.id)}`, {
      method: 'PATCH',
      headers: authHeaders(token),
      body: JSON.stringify({
        name: editingUser.name,
        role: editingUser.role,
        status: editingUser.status,
        password: editUserPassword || undefined,
      }),
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      setEditingUser(null);
      setEditUserPassword('');
      showToast('(Permisos de usuario actualizados)');
      await loadAllPermittedData(token, currentUser.role);
    } else {
      showToast(d.error || '(No se pudo actualizar)');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (res.ok) {
      showToast('(Usuario eliminado)');
      await loadAllPermittedData(token, currentUser.role);
    } else {
      showToast(d.error || '(No se pudo eliminar)');
    }
  };

  const handleSeedDefaults = async () => {
    if (!token || !currentUser) return;
    const res = await fetch('/api/admin/seed-defaults', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      showToast('(Catálogo oficial Dos Rodríguez sincronizado)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    }
  };

  const handleToggleMenuActive = async (item: MenuItem) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/menu-items/${encodeURIComponent(item.id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ ...item, active: !item.active }),
    });
    if (res.ok) {
      showToast(item.active ? '(Platillo ocultado del sitio)' : '(Platillo activado en el sitio)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    }
  };

  const handleDuplicateMenuItem = (item: MenuItem) => {
    setEditingMenuItem({
      ...item,
      id: `item-${Date.now().toString(36)}`,
      name: `${item.name} (Copia)`,
      sortOrder: menuList.length + 1,
    });
  };

  const handleToggleEventPublished = async (ev: PatioEvent) => {
    if (!token || !currentUser) return;
    const res = await fetch(`/api/admin/events/${encodeURIComponent(ev.id)}`, {
      method: 'PUT',
      headers: authHeaders(token),
      body: JSON.stringify({ ...ev, published: !ev.published }),
    });
    if (res.ok) {
      showToast(ev.published ? '(Evento pasado a borrador)' : '(Evento publicado en cartelera)');
      await loadAllPermittedData(token, currentUser.role);
      await onSiteDataChanged();
    }
  };

  const handleDuplicateEvent = (ev: PatioEvent) => {
    setEditingEvent({
      ...ev,
      id: `ev-${Date.now().toString(36)}`,
      title: `${ev.title} (Copia)`,
      published: false,
      sortOrder: eventsList.length + 1,
    });
  };

  const handleChangeOwnPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setOwnPassSaving(true);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify({ currentPassword: ownCurrPass, newPassword: ownNewPass }),
      });
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast(d.error || '(No se pudo actualizar tu contraseña)');
      } else {
        setOwnCurrPass('');
        setOwnNewPass('');
        showToast('(Contraseña personal actualizada)');
      }
    } finally {
      setOwnPassSaving(false);
    }
  };

  const moveHomeSection = (index: number, delta: -1 | 1) => {
    if (!siteDraft) return;
    const sorted = [...siteDraft.sectionsConfig].sort((a, b) => a.order - b.order);
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sorted.length) return;
    const [moved] = sorted.splice(index, 1);
    sorted.splice(nextIdx, 0, moved);
    const reindexed = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));
    setSiteDraft({ ...siteDraft, sectionsConfig: reindexed });
  };

  /* --------------------------------------------------------------------------
     PANTALLA DE LOGIN / SETUP INICIAL
     -------------------------------------------------------------------------- */
  if (checkingAuth) {
    return (
      <div
        data-surface="cream"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '28px' }}>
          <p className="t-lead">Verificando acceso al CMS...</p>
        </div>
      </div>
    );
  }

  if (!token || !currentUser) {
    return (
      <div
        data-surface="cream"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          data-surface="paper"
          style={{
            borderBottom: '2px solid var(--ink)',
            padding: '14px var(--margin)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <BitmapTextSvg lines="DOS RODRÍGUEZ · CMS" cellH={2.4} fill="#1D1B1A" />
          <button type="button" className="btn-outline" onClick={onBackToSite}>
            <span>Volver al Sitio Público</span>
          </button>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px 16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              border: '2px solid var(--ink)',
              backgroundColor: 'var(--paper)',
              padding: '28px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
              <OfficialEmblemSvg scale={2.3} />
            </div>

            <span className="t-micro" style={{ color: 'var(--red)' }}>
              {needsBootstrap
                ? 'CONFIGURACIÓN INICIAL (PRIMER ADMINISTRADOR)'
                : 'PANEL DE CONTROL · AUTENTICACIÓN'}
            </span>
            <h1 className="t-h2" style={{ marginTop: '6px' }}>
              {needsBootstrap ? 'Crear Cuenta Admin Total' : 'Iniciar Sesión en CMS'}
            </h1>
            <p className="t-small" style={{ marginTop: '8px' }}>
              {needsBootstrap
                ? 'Aún no hay un administrador registrado ni variables ADMIN_EMAIL/ADMIN_PASSWORD configuradas en Railway. Crea la primera cuenta con control total.'
                : 'Ingresa tu correo y contraseña autorizados para administrar menús, secciones, eventos, páginas y mensajes.'}
            </p>

            <form onSubmit={handleAuthSubmit} style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {needsBootstrap && (
                <div className="field-group">
                  <label className="t-micro">Nombre del Administrador *</label>
                  <input
                    type="text"
                    className="swiss-input"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="field-group">
                <label className="t-micro">Correo Electrónico *</label>
                <input
                  type="email"
                  className="swiss-input"
                  placeholder="admin@dosrodriguez.mx"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="t-micro">Contraseña (mín. 8 caracteres) *</label>
                <input
                  type="password"
                  className="swiss-input"
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  required
                />
              </div>

              {authError && <div className="status-box error">{authError}</div>}

              <button type="submit" className="btn-primary" disabled={authLoading}>
                <span>
                  {authLoading
                    ? 'Procesando...'
                    : needsBootstrap
                      ? 'Crear Admin y Entrar'
                      : 'Entrar al Panel'}
                </span>
                <PixelIconSvg name="arrow-right" />
              </button>
            </form>

            <div
              style={{
                marginTop: '18px',
                paddingTop: '12px',
                borderTop: '1px solid var(--ink)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="t-micro">Motor DB: {dbMode === 'postgres' ? 'PostgreSQL (Railway)' : 'SQLite Local'}</span>
              <span className="t-micro">RBAC Activo</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* --------------------------------------------------------------------------
     PANEL DE CONTROL AUTENTICADO
     -------------------------------------------------------------------------- */
  const allowedTabs = ROLE_PERMISSIONS[currentUser.role];
  const allNavItems: Array<{ id: CmsTab; code: string; label: string; badge?: number }> = [
    { id: 'overview', code: '01', label: 'Resumen' },
    { id: 'sections', code: '02', label: 'Secciones & Textos' },
    { id: 'menu', code: '03', label: 'Menú & Precios' },
    { id: 'events', code: '04', label: 'Eventos Patio' },
    { id: 'pages', code: '05', label: 'Páginas & Bloques' },
    { id: 'messages', code: '06', label: 'Mensajes', badge: stats?.messagesNew },
    { id: 'users', code: '07', label: 'Usuarios & Roles' },
  ];
  const navItems = allNavItems.filter((t) => allowedTabs.includes(t.id));

  const filteredMenuList = menuList.filter((item) => {
    const matchesCat = menuCatFilter === 'all' || item.category === menuCatFilter;
    const q = menuSearch.trim().toLowerCase();
    const matchesQuery =
      !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const msgReasonsAvailable = Array.from(new Set(messagesList.map((m) => m.reason))).filter(Boolean);
  const filteredMessages = messagesList.filter((m) => {
    const matchesStatus = msgFilter === 'all' || m.status === msgFilter;
    const matchesReason = msgReasonFilter === 'all' || m.reason === msgReasonFilter;
    const q = msgSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.contact.toLowerCase().includes(q) ||
      m.reason.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q);
    return matchesStatus && matchesReason && matchesQuery;
  });

  const exportMessagesCsv = () => {
    const esc = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
    const header = ['Fecha', 'Nombre', 'Contacto', 'Motivo', 'Fecha Tentativa', 'Estado', 'Notas', 'Mensaje'];
    const rows = filteredMessages.map((m) => [
      new Date(m.createdAt).toLocaleString('es-MX'),
      m.name,
      m.contact,
      m.reason,
      m.tentativeDate,
      MSG_STATUS_LABELS[m.status],
      m.internalNotes,
      m.message,
    ]);
    const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dos-rodriguez-mensajes-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('(Mensajes exportados en CSV)');
  };

  return (
    <div className="cms-shell">
      {toastMsg && (
        <div className="swiss-toast" role="status" aria-live="polite">
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Sidebar fija (Identidad clara Papel/Crema/Rojo) */}
      <aside className="cms-sidebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ borderBottom: '2px solid var(--ink)', paddingBottom: '14px' }}>
            <BitmapTextSvg lines="DOS RODRÍGUEZ" cellH={2.2} fill="#1D1B1A" />
            <p className="t-micro" style={{ marginTop: '8px', color: 'var(--red)' }}>
              PANEL CMS · {ROLE_LABELS[currentUser.role]}
            </p>
            <p className="t-small" style={{ marginTop: '2px' }}>
              {currentUser.email}
            </p>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} aria-label="Módulos CMS">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`cms-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <span>
                  {item.code}. {item.label}
                </span>
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span
                    className="tnum"
                    style={{
                      backgroundColor: 'var(--mustard)',
                      color: 'var(--ink)',
                      border: '1px solid var(--ink)',
                      padding: '1px 6px',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '24px' }}>
          <button type="button" className="cms-nav-btn" onClick={onBackToSite}>
            <span>Ver Sitio Público</span>
            <PixelIconSvg name="arrow-right" />
          </button>
          <button
            type="button"
            className="cms-nav-btn"
            style={{ borderColor: 'var(--red)', color: 'var(--red)', backgroundColor: 'var(--paper)' }}
            onClick={handleLogout}
          >
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Área Principal */}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header className="cms-topbar">
          <div>
            <span className="t-micro">
              CMS / {navItems.find((n) => n.id === activeTab)?.label || 'Resumen'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="t-micro tnum">
              DB: {dbMode === 'postgres' ? 'POSTGRESQL RAILWAY' : 'SQLITE LOCAL'}
            </span>
            <button type="button" className="btn-outline" onClick={onBackToSite} style={{ padding: '6px 12px' }}>
              Abrir Web Pública
            </button>
          </div>
        </header>

        <div style={{ padding: '24px', flex: 1 }}>
          {/* 01. RESUMEN */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h1 className="t-h2">Bienvenido, {currentUser.name}</h1>
                <p className="t-body" style={{ marginTop: '6px' }}>
                  Administra los contenidos, menú, cartelera de Patio Escobedo, páginas personalizadas y mensajes entrantes.
                </p>
              </div>

              <div
                className="tnum"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                  gap: '14px',
                }}
              >
                <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px' }}>
                  <span className="t-micro">Menú Activo</span>
                  <p className="t-h2" style={{ marginTop: '6px', color: 'var(--red)' }}>
                    {stats?.menuActive ?? 0}/{stats?.menuTotal ?? 0}
                  </p>
                </div>
                <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px' }}>
                  <span className="t-micro">Eventos Publicados</span>
                  <p className="t-h2" style={{ marginTop: '6px' }}>
                    {stats?.eventsPublished ?? 0}/{stats?.eventsTotal ?? 0}
                  </p>
                </div>
                <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px' }}>
                  <span className="t-micro">Páginas Creadas</span>
                  <p className="t-h2" style={{ marginTop: '6px' }}>
                    {stats?.pagesPublished ?? 0}/{stats?.pagesTotal ?? 0}
                  </p>
                </div>
                <div style={{ border: '2px solid var(--ink)', background: 'var(--mustard)', padding: '16px' }}>
                  <span className="t-micro">Mensajes Sin Leer</span>
                  <p className="t-h2" style={{ marginTop: '6px' }}>
                    {stats?.messagesNew ?? 0}
                  </p>
                </div>
              </div>

              {/* Guía Railway + Sincronización */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '16px',
                }}
              >
                <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                  <span className="t-micro">CONFIGURACIÓN RAILWAY</span>
                  <h3 className="t-lead" style={{ fontWeight: 700, marginTop: '6px' }}>
                    Despliegue con PostgreSQL en Railway.app
                  </h3>
                  <p className="t-small" style={{ marginTop: '8px' }}>
                    Al conectar un servicio <strong>PostgreSQL</strong> en Railway, la variable{' '}
                    <code>DATABASE_URL</code> activa automáticamente el almacenamiento en Postgres. Opcionalmente configura{' '}
                    <code>ADMIN_EMAIL</code>, <code>ADMIN_PASSWORD</code> y <code>SESSION_SECRET</code> en las variables de entorno de Railway.
                  </p>
                </div>

                {currentUser.role === 'admin' && (
                  <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                    <span className="t-micro">CATÁLOGO OFICIAL</span>
                    <h3 className="t-lead" style={{ fontWeight: 700, marginTop: '6px' }}>
                      Restaurar Datos Base de Dos Rodríguez
                    </h3>
                    <p className="t-small" style={{ marginTop: '8px' }}>
                      Si deseas restablecer los textos, burgers, extras, eventos y página de ejemplo iniciales en la base de datos:
                    </p>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ marginTop: '14px' }}
                      onClick={handleSeedDefaults}
                    >
                      Sincronizar Datos Oficiales
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleChangeOwnPassword}
                  style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}
                >
                  <span className="t-micro">SEGURIDAD DE CUENTA</span>
                  <h3 className="t-lead" style={{ fontWeight: 700, marginTop: '6px' }}>
                    Cambiar Mi Contraseña
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
                    <input
                      type="password"
                      className="swiss-input"
                      placeholder="Contraseña actual"
                      value={ownCurrPass}
                      onChange={(e) => setOwnCurrPass(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      className="swiss-input"
                      placeholder="Nueva contraseña (mín. 8 caracteres)"
                      value={ownNewPass}
                      onChange={(e) => setOwnNewPass(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn-outline" disabled={ownPassSaving}>
                      {ownPassSaving ? 'Actualizando...' : 'Actualizar Contraseña'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* 02. SECCIONES & TEXTOS */}
          {activeTab === 'sections' && siteDraft && (
            <form onSubmit={handleSaveSiteContent} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="t-h2">Secciones &amp; Textos Globales</h2>
                  <p className="t-small" style={{ marginTop: '4px' }}>
                    Controla qué secciones aparecen en el inicio, su orden, textos, mapa pixel art, motivos de contacto y pie de página.
                  </p>
                </div>
                <button type="submit" className="btn-primary">
                  Guardar Cambios en Vivo
                </button>
              </div>

              {/* 00. Orden y Visibilidad de Secciones */}
              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '12px' }}>
                  00. Orden, Etiquetas y Visibilidad de Secciones del Inicio
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table className="cms-table tnum">
                    <thead>
                      <tr>
                        <th>Orden</th>
                        <th>Bloque</th>
                        <th>Etiqueta Lateral</th>
                        <th>Texto en Navegación</th>
                        <th>Visible</th>
                        <th style={{ textAlign: 'right' }}>Reordenar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...(siteDraft.sectionsConfig || [])]
                        .sort((a, b) => a.order - b.order)
                        .map((sec, idx, arr) => (
                          <tr key={sec.key}>
                            <td>#{sec.order}</td>
                            <td style={{ textTransform: 'uppercase', fontWeight: 700 }}>{sec.key}</td>
                            <td>
                              <input
                                type="text"
                                className="swiss-input"
                                value={sec.label}
                                onChange={(e) =>
                                  setSiteDraft({
                                    ...siteDraft,
                                    sectionsConfig: siteDraft.sectionsConfig.map((s) =>
                                      s.key === sec.key ? { ...s, label: e.target.value } : s
                                    ),
                                  })
                                }
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="swiss-input"
                                value={sec.navLabel}
                                onChange={(e) =>
                                  setSiteDraft({
                                    ...siteDraft,
                                    sectionsConfig: siteDraft.sectionsConfig.map((s) =>
                                      s.key === sec.key ? { ...s, navLabel: e.target.value } : s
                                    ),
                                  })
                                }
                              />
                            </td>
                            <td>
                              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <input
                                  type="checkbox"
                                  checked={sec.visible}
                                  onChange={(e) =>
                                    setSiteDraft({
                                      ...siteDraft,
                                      sectionsConfig: siteDraft.sectionsConfig.map((s) =>
                                        s.key === sec.key ? { ...s, visible: e.target.checked } : s
                                      ),
                                    })
                                  }
                                />
                                <span>{sec.visible ? 'Sí' : 'Oculta'}</span>
                              </label>
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }}>
                                <button
                                  type="button"
                                  className="btn-outline"
                                  style={{ padding: '4px 8px', fontSize: 'var(--t-micro)' }}
                                  disabled={idx === 0}
                                  onClick={() => moveHomeSection(idx, -1)}
                                >
                                  Subir
                                </button>
                                <button
                                  type="button"
                                  className="btn-outline"
                                  style={{ padding: '4px 8px', fontSize: 'var(--t-micro)' }}
                                  disabled={idx === arr.length - 1}
                                  onClick={() => moveHomeSection(idx, 1)}
                                >
                                  Bajar
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '14px' }}>
                  01. Identidad, Hero &amp; Lienzo 7×9
                </h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label className="t-micro">Nombre de Marca</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.brandName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, brandName: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Año Fundación (Emblema)</label>
                    <input
                      type="text"
                      className="swiss-input tnum"
                      value={siteDraft.estYear}
                      onChange={(e) => setSiteDraft({ ...siteDraft, estYear: e.target.value })}
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Título Principal Hero (H1)</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.heroTitle}
                      onChange={(e) => setSiteDraft({ ...siteDraft, heroTitle: e.target.value })}
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Párrafo Introductorio Hero</label>
                    <textarea
                      rows={3}
                      className="swiss-input"
                      value={siteDraft.heroLead}
                      onChange={(e) => setSiteDraft({ ...siteDraft, heroLead: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Botón Primario Hero</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.heroCtaPrimary}
                      onChange={(e) => setSiteDraft({ ...siteDraft, heroCtaPrimary: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Botón Secundario Hero</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.heroCtaSecondary}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, heroCtaSecondary: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">
                      Frases del Lienzo Interactivo 7×9 (una por línea, usa &ldquo;/&rdquo; para dividir en 2 renglones)
                    </label>
                    <textarea
                      rows={4}
                      className="swiss-input"
                      value={siteDraft.heroCanvasPhrases.join('\n')}
                      onChange={(e) =>
                        setSiteDraft({
                          ...siteDraft,
                          heroCanvasPhrases: e.target.value.split('\n'),
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '14px' }}>
                  02. Datos Operativos, WhatsApp &amp; Redes
                </h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label className="t-micro">Horario Corto</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.scheduleLabel}
                      onChange={(e) => setSiteDraft({ ...siteDraft, scheduleLabel: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Dirección Corta</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.addressShort}
                      onChange={(e) => setSiteDraft({ ...siteDraft, addressShort: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Sede / Subtítulo del Lugar</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.venueName}
                      onChange={(e) => setSiteDraft({ ...siteDraft, venueName: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Teléfono WhatsApp Visible</label>
                    <input
                      type="text"
                      className="swiss-input tnum"
                      value={siteDraft.whatsappDisplay}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, whatsappDisplay: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Número WhatsApp (solo dígitos, ej. 528131283197)</label>
                    <input
                      type="text"
                      className="swiss-input tnum"
                      value={siteDraft.whatsappRaw}
                      onChange={(e) => setSiteDraft({ ...siteDraft, whatsappRaw: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Handle Dos Rodríguez</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.socialHandle}
                      onChange={(e) => setSiteDraft({ ...siteDraft, socialHandle: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Handle Patio Escobedo</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.patioHandle}
                      onChange={(e) => setSiteDraft({ ...siteDraft, patioHandle: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '14px' }}>
                  03. Menú, Banner Mostaza &amp; Patio Escobedo
                </h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label className="t-micro">Título Sección Menú</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.menuSectionTitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, menuSectionTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Título Caja Roja Extras</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.extrasBoxTitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, extrasBoxTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Etiqueta Sección Bebidas</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.drinksSectionLabel}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, drinksSectionLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Nota Lateral del Menú</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.menuAsideNote}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, menuAsideNote: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Descripción Sección Menú</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={siteDraft.menuSectionLead}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, menuSectionLead: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Horario Banner Mostaza</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={siteDraft.promoBannerHours}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, promoBannerHours: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Subtítulo Horario Banner Mostaza</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.promoBannerHoursSub}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, promoBannerHoursSub: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Texto Banner Promociones Mostaza</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.promoBannerText}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, promoBannerText: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Texto Tarjetita Cliente Frecuente</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.promoFrequentText}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, promoFrequentText: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Título Sección Patio Escobedo</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.patioSectionTitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, patioSectionTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Subtítulo Lateral Patio Escobedo</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.patioSidebarSubtitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, patioSidebarSubtitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Descripción Lateral Patio Escobedo</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={siteDraft.patioSidebarDesc}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, patioSidebarDesc: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Introducción Cartelera Patio Escobedo</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={siteDraft.patioSectionLead}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, patioSectionLead: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '14px' }}>
                  04. Ubicación, Contacto &amp; Pie de Página
                </h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label className="t-micro">Título Sección Ubicación</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.locationSectionTitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, locationSectionTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Enlace Google Maps</label>
                    <input
                      type="url"
                      className="swiss-input"
                      value={siteDraft.locationGoogleMapsUrl}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, locationGoogleMapsUrl: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Coordenadas (una línea por renglón)</label>
                    <textarea
                      rows={3}
                      className="swiss-input tnum"
                      value={siteDraft.locationCoordinates}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, locationCoordinates: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Dirección Completa</label>
                    <textarea
                      rows={3}
                      className="swiss-input"
                      value={siteDraft.locationFullAddress}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, locationFullAddress: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Título Sección Contacto</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.contactSectionTitle}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, contactSectionTitle: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Nota Lateral Operación (Contacto)</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.contactOperationText}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, contactOperationText: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Descripción Sección Contacto</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={siteDraft.contactSectionLead}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, contactSectionLead: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">
                      Opciones del Selector &ldquo;Motivo del Mensaje&rdquo; (una por línea)
                    </label>
                    <textarea
                      rows={4}
                      className="swiss-input"
                      value={(siteDraft.contactReasons || []).join('\n')}
                      onChange={(e) =>
                        setSiteDraft({
                          ...siteDraft,
                          contactReasons: e.target.value.split('\n'),
                        })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Nota Restaurante (Footer)</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.footerRestaurantNote}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, footerRestaurantNote: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Nota Patio Escobedo (Footer)</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.footerPatioNote}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, footerPatioNote: e.target.value })
                      }
                    />
                  </div>
                  <div className="field-group full">
                    <label className="t-micro">Copyright Pie de Página</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={siteDraft.footerCopyright}
                      onChange={(e) =>
                        setSiteDraft({ ...siteDraft, footerCopyright: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* 05. Puntos de Interés del Mapa Pixel Art */}
              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 className="t-lead" style={{ fontWeight: 700 }}>
                    05. Puntos de Interés del Mapa Pixel Art ({siteDraft.mapPois?.length || 0})
                  </h3>
                  <button
                    type="button"
                    className="btn-outline"
                    style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                    onClick={() =>
                      setSiteDraft({
                        ...siteDraft,
                        mapPois: [
                          ...(siteDraft.mapPois || []),
                          {
                            key: `poi-${Date.now().toString(36)}`,
                            label: '08 / Nuevo Punto de Referencia',
                            badge: '(Ref)',
                            tag: '(REFERENCIA CERCANA)',
                            title: 'Nuevo Punto de Referencia',
                            desc: 'Descripción del lugar.',
                            meta: 'CENTRO MONTERREY',
                            x: 256,
                            y: 156,
                            color: '#D4322B',
                          },
                        ],
                      })
                    }
                  >
                    + Agregar Punto
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(siteDraft.mapPois || []).map((poi, idx) => (
                    <div
                      key={poi.key}
                      style={{
                        border: '1px solid var(--ink)',
                        background: 'var(--cream)',
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="t-micro tnum">
                          POI #{idx + 1} · ({poi.key})
                        </span>
                        {(siteDraft.mapPois?.length || 0) > 1 && (
                          <button
                            type="button"
                            className="chip-toggle"
                            style={{ padding: '2px 8px', fontSize: '11px', color: 'var(--red)' }}
                            onClick={() =>
                              setSiteDraft({
                                ...siteDraft,
                                mapPois: siteDraft.mapPois.filter((p) => p.key !== poi.key),
                              })
                            }
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                      <div className="form-grid">
                        <input
                          type="text"
                          className="swiss-input"
                          placeholder="Etiqueta en lista"
                          value={poi.label}
                          onChange={(e) =>
                            setSiteDraft({
                              ...siteDraft,
                              mapPois: siteDraft.mapPois.map((p) =>
                                p.key === poi.key ? { ...p, label: e.target.value } : p
                              ),
                            })
                          }
                        />
                        <input
                          type="text"
                          className="swiss-input"
                          placeholder="Título detalle"
                          value={poi.title}
                          onChange={(e) =>
                            setSiteDraft({
                              ...siteDraft,
                              mapPois: siteDraft.mapPois.map((p) =>
                                p.key === poi.key ? { ...p, title: e.target.value } : p
                              ),
                            })
                          }
                        />
                        <input
                          type="text"
                          className="swiss-input"
                          placeholder="Badge corto (ej. (Local))"
                          value={poi.badge}
                          onChange={(e) =>
                            setSiteDraft({
                              ...siteDraft,
                              mapPois: siteDraft.mapPois.map((p) =>
                                p.key === poi.key ? { ...p, badge: e.target.value } : p
                              ),
                            })
                          }
                        />
                        <input
                          type="text"
                          className="swiss-input"
                          placeholder="Dirección / Meta"
                          value={poi.meta}
                          onChange={(e) =>
                            setSiteDraft({
                              ...siteDraft,
                              mapPois: siteDraft.mapPois.map((p) =>
                                p.key === poi.key ? { ...p, meta: e.target.value } : p
                              ),
                            })
                          }
                        />
                      </div>
                      <textarea
                        rows={2}
                        className="swiss-input"
                        placeholder="Descripción"
                        value={poi.desc}
                        onChange={(e) =>
                          setSiteDraft({
                            ...siteDraft,
                            mapPois: siteDraft.mapPois.map((p) =>
                              p.key === poi.key ? { ...p, desc: e.target.value } : p
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn-primary">
                  Guardar Cambios en Vivo
                </button>
              </div>
            </form>
          )}

          {/* 03. MENÚ & PRECIOS */}
          {activeTab === 'menu' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="t-h2">Menú &amp; Precios</h2>
                  <p className="t-small" style={{ marginTop: '4px' }}>
                    Edita precios (Sencilla / + Papas), descripciones, visibilidad, orden y tarjetas destacadas.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    setEditingMenuItem({
                      id: `item-${Date.now().toString(36)}`,
                      category: 'burgers',
                      name: '',
                      subtitle: '',
                      description: '',
                      priceSimple: 140,
                      pricePapas: 180,
                      sprite: 'classic',
                      featuredRed: false,
                      featuredBadge: 'DESTACADA',
                      cardStyle: 'cream',
                      cardColor: '',
                      active: true,
                      sortOrder: menuList.length + 1,
                    })
                  }
                >
                  + Agregar Platillo / Extra
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="swiss-input"
                  style={{ maxWidth: '280px' }}
                  placeholder="Buscar burger, fries o extra..."
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                />
                <div className="seg-group">
                  {(['all', 'burgers', 'fries', 'extras', 'drinks'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className="chip-toggle"
                      aria-pressed={menuCatFilter === cat}
                      onClick={() => setMenuCatFilter(cat)}
                    >
                      {cat === 'all'
                        ? 'Todos'
                        : cat === 'burgers'
                          ? 'Burgers'
                          : cat === 'fries'
                            ? 'Fries'
                            : cat === 'extras'
                              ? 'Extras'
                              : 'Bebidas'}
                    </button>
                  ))}
                </div>
              </div>

              {editingMenuItem && (
                <form
                  onSubmit={handleSaveMenuItem}
                  style={{ border: '2px solid var(--red)', background: 'var(--paper)', padding: '20px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 className="t-lead" style={{ fontWeight: 700 }}>
                      {menuList.some((m) => m.id === editingMenuItem.id)
                        ? `Editando: ${editingMenuItem.name}`
                        : 'Nuevo Artículo del Menú'}
                    </h3>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '4px 10px' }}
                      onClick={() => setEditingMenuItem(null)}
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="form-grid">
                    <div className="field-group">
                      <label className="t-micro">Nombre *</label>
                      <input
                        type="text"
                        className="swiss-input"
                        value={editingMenuItem.name}
                        onChange={(e) =>
                          setEditingMenuItem({ ...editingMenuItem, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Subtítulo</label>
                      <input
                        type="text"
                        className="swiss-input"
                        value={editingMenuItem.subtitle}
                        onChange={(e) =>
                          setEditingMenuItem({ ...editingMenuItem, subtitle: e.target.value })
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Categoría</label>
                      <select
                        className="swiss-input"
                        value={editingMenuItem.category}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            category: e.target.value as MenuCategory,
                          })
                        }
                      >
                        <option value="burgers">Burgers</option>
                        <option value="fries">Fries</option>
                        <option value="extras">Extras</option>
                        <option value="drinks">Bebidas</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Sprite Pixel Art</label>
                      <select
                        className="swiss-input"
                        value={editingMenuItem.sprite}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            sprite: e.target.value as MenuSprite,
                          })
                        }
                      >
                        <option value="classic">Burger Clásica</option>
                        <option value="gran">Burger Doble</option>
                        <option value="bacon">Burger Tocino</option>
                        <option value="especial">Burger Especial</option>
                        <option value="chicken">Chicken Búfalo</option>
                        <option value="fries">Papas Fries</option>
                        <option value="extra">Extra</option>
                        <option value="drink">Bebida</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Precio Sencilla (MXN) *</label>
                      <input
                        type="number"
                        className="swiss-input tnum"
                        value={editingMenuItem.priceSimple}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            priceSimple: Number(e.target.value) || 0,
                          })
                        }
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Precio + Papas (MXN, dejar vacío si no aplica)</label>
                      <input
                        type="number"
                        className="swiss-input tnum"
                        value={editingMenuItem.pricePapas ?? ''}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            pricePapas: e.target.value === '' ? null : Number(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div className="field-group full">
                      <label className="t-micro">Descripción / Ingredientes</label>
                      <textarea
                        rows={2}
                        className="swiss-input"
                        value={editingMenuItem.description}
                        onChange={(e) =>
                          setEditingMenuItem({ ...editingMenuItem, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Orden</label>
                      <input
                        type="number"
                        className="swiss-input tnum"
                        value={editingMenuItem.sortOrder}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            sortOrder: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Etiqueta / Insignia (ej. #1 EN VENTAS)</label>
                      <input
                        type="text"
                        className="swiss-input"
                        placeholder="DESTACADA (vacío para ocultar)"
                        value={editingMenuItem.featuredBadge}
                        onChange={(e) =>
                          setEditingMenuItem({
                            ...editingMenuItem,
                            featuredBadge: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="field-group full">
                      <label className="t-micro">Color de Fondo / Estilo de Tarjeta del Producto</label>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                          gap: '8px',
                          marginTop: '4px',
                        }}
                      >
                        {MENU_CARD_STYLE_OPTIONS.map((opt) => {
                          const currentStyle =
                            editingMenuItem.cardStyle ||
                            (editingMenuItem.featuredRed ? 'red' : 'cream');
                          const isSelected = currentStyle === opt.value;
                          const previewHex =
                            opt.value === 'custom'
                              ? normalizeHexColor(editingMenuItem.cardColor, '#2370E8')
                              : opt.swatch;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                setEditingMenuItem({
                                  ...editingMenuItem,
                                  cardStyle: opt.value,
                                  featuredRed: opt.value === 'red',
                                  cardColor:
                                    opt.value === 'custom'
                                      ? normalizeHexColor(editingMenuItem.cardColor, '#D4322B')
                                      : '',
                                })
                              }
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '9px 10px',
                                border: isSelected ? '3px solid var(--ink)' : '1px solid var(--ink)',
                                backgroundColor: isSelected ? 'var(--cream)' : 'var(--paper)',
                                color: 'var(--ink)',
                                textAlign: 'left',
                                cursor: 'pointer',
                              }}
                            >
                              <span
                                style={{
                                  width: '22px',
                                  height: '22px',
                                  backgroundColor: previewHex,
                                  border: '2px solid var(--ink)',
                                  flexShrink: 0,
                                }}
                              />
                              <div style={{ minWidth: 0 }}>
                                <div className="t-small" style={{ fontWeight: 700, lineHeight: 1.1 }}>
                                  {opt.label}
                                </div>
                                <div style={{ fontSize: '11px', opacity: 0.78 }}>{opt.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {(editingMenuItem.cardStyle || (editingMenuItem.featuredRed ? 'red' : 'cream')) ===
                        'custom' && (
                        <div
                          style={{
                            marginTop: '10px',
                            padding: '12px',
                            border: '2px solid var(--ink)',
                            background: 'var(--cream)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            gap: '12px',
                          }}
                        >
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <span className="t-micro">Selector:</span>
                            <input
                              type="color"
                              value={normalizeHexColor(editingMenuItem.cardColor, '#D4322B')}
                              onChange={(e) =>
                                setEditingMenuItem({
                                  ...editingMenuItem,
                                  cardStyle: 'custom',
                                  featuredRed: false,
                                  cardColor: e.target.value.toUpperCase(),
                                })
                              }
                              style={{
                                width: '42px',
                                height: '34px',
                                border: '2px solid var(--ink)',
                                padding: '2px',
                                background: 'var(--paper)',
                                cursor: 'pointer',
                              }}
                            />
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span className="t-micro">HEX:</span>
                            <input
                              type="text"
                              className="swiss-input tnum"
                              style={{ width: '110px', padding: '6px 8px' }}
                              maxLength={7}
                              placeholder="#D4322B"
                              value={editingMenuItem.cardColor || '#D4322B'}
                              onChange={(e) =>
                                setEditingMenuItem({
                                  ...editingMenuItem,
                                  cardStyle: 'custom',
                                  featuredRed: false,
                                  cardColor: e.target.value.toUpperCase(),
                                })
                              }
                            />
                          </label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                            <span className="t-micro">Paleta:</span>
                            {MENU_CUSTOM_SWATCHES.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                title={hex}
                                aria-label={`Elegir color ${hex}`}
                                onClick={() =>
                                  setEditingMenuItem({
                                    ...editingMenuItem,
                                    cardStyle: 'custom',
                                    featuredRed: false,
                                    cardColor: hex,
                                  })
                                }
                                style={{
                                  width: '22px',
                                  height: '22px',
                                  backgroundColor: hex,
                                  border:
                                    normalizeHexColor(editingMenuItem.cardColor, '') === hex
                                      ? '3px solid var(--ink)'
                                      : '1px solid var(--ink)',
                                  cursor: 'pointer',
                                }}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {(() => {
                        const preview = getMenuCardAppearance(editingMenuItem);
                        return (
                          <div style={{ marginTop: '10px' }}>
                            <div className="t-micro" style={{ marginBottom: '4px' }}>
                              Vista previa de tarjeta en el menú:
                            </div>
                            <div
                              className={preview.className}
                              style={{
                                ...(preview.inlineStyle || {}),
                                border: '2px solid var(--ink)',
                                padding: '12px 14px',
                                maxWidth: '460px',
                              }}
                            >
                              <div className="menu-card-top" style={{ alignItems: 'center' }}>
                                <div className="sprite-box" style={{ width: '58px', height: '58px' }}>
                                  <FoodSpriteSvg type={editingMenuItem.sprite} size={46} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '8px',
                                    }}
                                  >
                                    <span className="t-micro">
                                      {editingMenuItem.subtitle || 'Subtítulo del platillo'}
                                    </span>
                                    {preview.showBadge && (
                                      <span
                                        className="t-micro"
                                        style={{
                                          background: preview.badgeBg,
                                          color: preview.badgeColor,
                                          padding: '2px 6px',
                                        }}
                                      >
                                        {preview.badgeText}
                                      </span>
                                    )}
                                  </div>
                                  <div className="t-lead" style={{ fontWeight: 700, marginTop: '2px' }}>
                                    {editingMenuItem.name || 'NOMBRE DEL PLATILLO'}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="field-group full" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: '18px', alignItems: 'center' }}>
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          checked={editingMenuItem.active}
                          onChange={(e) =>
                            setEditingMenuItem({ ...editingMenuItem, active: e.target.checked })
                          }
                        />
                        <span className="t-small">Activo (visible en el sitio)</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn-primary">
                      Guardar Platillo
                    </button>
                  </div>
                </form>
              )}

              <div style={{ overflowX: 'auto' }}>
                <table className="cms-table tnum">
                  <thead>
                    <tr>
                      <th>Sprite</th>
                      <th>Platillo</th>
                      <th>Estilo</th>
                      <th>Categoría</th>
                      <th>Sencilla</th>
                      <th>+ Papas</th>
                      <th>Estado</th>
                      <th style={{ textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMenuList.map((item) => {
                      const appearance = getMenuCardAppearance(item);
                      const styleLabel =
                        MENU_CARD_STYLE_OPTIONS.find((o) => o.value === appearance.style)?.label ||
                        appearance.style;
                      return (
                      <tr key={item.id}>
                        <td style={{ width: '52px' }}>
                          <FoodSpriteSvg type={item.sprite} size={36} />
                        </td>
                        <td>
                          <strong>{item.name}</strong>
                          {appearance.showBadge && (
                            <span
                              style={{
                                marginLeft: '8px',
                                background: appearance.badgeBg,
                                color: appearance.badgeColor,
                                padding: '1px 5px',
                                fontSize: '10px',
                              }}
                            >
                              {appearance.badgeText}
                            </span>
                          )}
                          <div style={{ fontSize: '12px', opacity: 0.75 }}>{item.subtitle}</div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <span
                              style={{
                                width: '14px',
                                height: '14px',
                                backgroundColor: appearance.swatchColor,
                                border: '1px solid var(--ink)',
                                display: 'inline-block',
                              }}
                            />
                            <span className="t-micro">
                              {appearance.style === 'custom' ? appearance.swatchColor : styleLabel}
                            </span>
                          </span>
                        </td>
                        <td style={{ textTransform: 'uppercase' }}>{item.category}</td>
                        <td>${item.priceSimple}</td>
                        <td>{item.pricePapas !== null ? `$${item.pricePapas}` : '—'}</td>
                        <td>
                          <button
                            type="button"
                            className="event-cat-badge"
                            onClick={() => handleToggleMenuActive(item)}
                            title="Clic para activar u ocultar"
                            style={{
                              backgroundColor: item.active ? 'var(--mint)' : 'var(--cream)',
                              cursor: 'pointer',
                            }}
                          >
                            {item.active ? 'ACTIVO' : 'OCULTO'}
                          </button>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                              onClick={() => setEditingMenuItem(item)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                              onClick={() => handleDuplicateMenuItem(item)}
                            >
                              Duplicar
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{
                                padding: '5px 9px',
                                fontSize: 'var(--t-micro)',
                                color: 'var(--red)',
                                borderColor: 'var(--red)',
                              }}
                              onClick={() => handleDeleteMenuItem(item.id)}
                            >
                              Borrar
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 04. EVENTOS PATIO ESCOBEDO */}
          {activeTab === 'events' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="t-h2">Cartelera de Patio Escobedo</h2>
                  <p className="t-small" style={{ marginTop: '4px' }}>
                    Administra tocadas, lecturas, arte y mercaditos con organizador, costos de preventa y día del evento, escenario y aforo.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    setEditingEvent({
                      id: `ev-${Date.now().toString(36)}`,
                      dateCode: 'SÁB 02 ENE',
                      isoDate: '2027-01-02',
                      startMin: 20 * 60,
                      endMin: 24 * 60,
                      timeLabel: '20.00–00.00',
                      discipline: 'tocadas',
                      catLabel: 'Tocadas & Conciertos',
                      catColor: '#D4322B',
                      title: '',
                      organizer: 'Patio Escobedo',
                      stage: 'Patio Central',
                      description: '',
                      isFree: false,
                      presalePrice: 80,
                      doorPrice: 120,
                      cover: '',
                      ticketUrl: '',
                      bannerUrl: '',
                      capacity: 110,
                      booked: 0,
                      published: true,
                      sortOrder: eventsList.length + 1,
                    })
                  }
                >
                  + Nuevo Evento
                </button>
              </div>

              {editingEvent && (
                <form
                  onSubmit={handleSaveEvent}
                  style={{ border: '2px solid var(--red)', background: 'var(--paper)', padding: '20px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 className="t-lead" style={{ fontWeight: 700 }}>
                      {eventsList.some((ev) => ev.id === editingEvent.id)
                        ? 'Editando Evento'
                        : 'Nuevo Evento'}
                    </h3>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '4px 10px' }}
                      onClick={() => setEditingEvent(null)}
                    >
                      Cancelar
                    </button>
                  </div>

                  <div className="form-grid">
                    <div className="field-group full">
                      <label className="t-micro">Título del Evento / Cartel *</label>
                      <input
                        type="text"
                        className="swiss-input"
                        value={editingEvent.title}
                        onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Nombre del Organizador / Colectivo</label>
                      <input
                        type="text"
                        className="swiss-input"
                        placeholder="Ej. Montezion Productions / Colectivo Regio"
                        value={editingEvent.organizer}
                        onChange={(e) => setEditingEvent({ ...editingEvent, organizer: e.target.value })}
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Escenario / Zona</label>
                      <input
                        type="text"
                        className="swiss-input"
                        placeholder="Patio Central"
                        value={editingEvent.stage}
                        onChange={(e) => setEditingEvent({ ...editingEvent, stage: e.target.value })}
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Fecha Corta (ej. VIE 18 DIC) *</label>
                      <input
                        type="text"
                        className="swiss-input"
                        value={editingEvent.dateCode}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, dateCode: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Fecha ISO *</label>
                      <input
                        type="date"
                        className="swiss-input tnum"
                        value={editingEvent.isoDate}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, isoDate: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Hora Inicio &amp; Hora Fin (para agenda y empalmes)</label>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="time"
                          className="swiss-input tnum"
                          value={minsToTimeInput(editingEvent.startMin)}
                          onChange={(e) => {
                            const nextStart = timeInputToMins(e.target.value, false);
                            setEditingEvent({
                              ...editingEvent,
                              startMin: nextStart,
                              timeLabel: formatTimeRangeLabel(nextStart, editingEvent.endMin),
                            });
                          }}
                        />
                        <span>a</span>
                        <input
                          type="time"
                          className="swiss-input tnum"
                          value={minsToTimeInput(editingEvent.endMin >= 1440 ? 0 : editingEvent.endMin)}
                          onChange={(e) => {
                            const nextEnd = timeInputToMins(e.target.value, true);
                            setEditingEvent({
                              ...editingEvent,
                              endMin: nextEnd,
                              timeLabel: formatTimeRangeLabel(editingEvent.startMin, nextEnd),
                            });
                          }}
                        />
                      </div>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Horario Visible (ej. 20.00–00.00)</label>
                      <input
                        type="text"
                        className="swiss-input tnum"
                        value={editingEvent.timeLabel}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, timeLabel: e.target.value })
                        }
                      />
                    </div>

                    {/* Bloque de Costos: Entrada Libre / Preventa / Día del Evento */}
                    <div
                      className="field-group full"
                      style={{
                        border: '1px solid var(--ink)',
                        background: 'var(--cream)',
                        padding: '14px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                        <span className="t-micro">COSTOS DE ACCESO &amp; BOLETOS</span>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <input
                            type="checkbox"
                            checked={editingEvent.isFree}
                            onChange={(e) => {
                              const free = e.target.checked;
                              setEditingEvent({
                                ...editingEvent,
                                isFree: free,
                                presalePrice: free ? null : editingEvent.presalePrice,
                                doorPrice: free ? null : editingEvent.doorPrice,
                                cover: free ? 'Entrada Libre' : '',
                              });
                            }}
                          />
                          <span className="t-small" style={{ fontWeight: 700 }}>Entrada Libre (Gratis)</span>
                        </label>
                      </div>

                      <div className="form-grid">
                        <div className="field-group">
                          <label className="t-micro">Costo Preventa (MXN)</label>
                          <input
                            type="number"
                            className="swiss-input tnum"
                            placeholder="Ej. 50 (vacío si no hay preventa)"
                            disabled={editingEvent.isFree}
                            value={editingEvent.presalePrice ?? ''}
                            onChange={(e) =>
                              setEditingEvent({
                                ...editingEvent,
                                presalePrice: e.target.value === '' ? null : Number(e.target.value) || 0,
                                cover: '',
                              })
                            }
                          />
                        </div>
                        <div className="field-group">
                          <label className="t-micro">Costo Día del Evento / Taquilla (MXN)</label>
                          <input
                            type="number"
                            className="swiss-input tnum"
                            placeholder="Ej. 100"
                            disabled={editingEvent.isFree}
                            value={editingEvent.doorPrice ?? ''}
                            onChange={(e) =>
                              setEditingEvent({
                                ...editingEvent,
                                doorPrice: e.target.value === '' ? null : Number(e.target.value) || 0,
                                cover: '',
                              })
                            }
                          />
                        </div>
                        <div className="field-group">
                          <label className="t-micro">Texto Resumen / Nota de Cover (opcional)</label>
                          <input
                            type="text"
                            className="swiss-input"
                            placeholder="Se genera automático con Preventa / Día del evento"
                            value={editingEvent.cover}
                            onChange={(e) => setEditingEvent({ ...editingEvent, cover: e.target.value })}
                          />
                        </div>
                        <div className="field-group">
                          <label className="t-micro">Enlace de Preventa / Boletos (opcional)</label>
                          <input
                            type="url"
                            className="swiss-input"
                            placeholder="https://..."
                            value={editingEvent.ticketUrl}
                            onChange={(e) =>
                              setEditingEvent({ ...editingEvent, ticketUrl: e.target.value })
                            }
                          />
                        </div>
                      </div>
                    </div>

                    <div className="field-group">
                      <label className="t-micro">Disciplina</label>
                      <select
                        className="swiss-input"
                        value={editingEvent.discipline}
                        onChange={(e) => {
                          const disc = e.target.value as EventDiscipline;
                          const map: Record<EventDiscipline, { label: string; color: string }> = {
                            tocadas: { label: 'Tocadas & Conciertos', color: '#D4322B' },
                            lecturas: { label: 'Lecturas & Poesía', color: '#E89D3C' },
                            arte: { label: 'Presentaciones & Arte', color: '#8E6CEF' },
                            mercaditos: { label: 'Mercaditos', color: '#2370E8' },
                          };
                          setEditingEvent({
                            ...editingEvent,
                            discipline: disc,
                            catLabel: map[disc].label,
                            catColor: map[disc].color,
                          });
                        }}
                      >
                        <option value="tocadas">Tocadas &amp; Conciertos</option>
                        <option value="lecturas">Lecturas &amp; Poesía</option>
                        <option value="arte">Presentaciones &amp; Arte</option>
                        <option value="mercaditos">Mercaditos</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Aforo Reservado / Capacidad Total / Orden</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="number"
                          className="swiss-input tnum"
                          title="Reservado"
                          value={editingEvent.booked}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, booked: Number(e.target.value) || 0 })
                          }
                        />
                        <input
                          type="number"
                          className="swiss-input tnum"
                          title="Capacidad"
                          value={editingEvent.capacity}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              capacity: Number(e.target.value) || 100,
                            })
                          }
                        />
                        <input
                          type="number"
                          className="swiss-input tnum"
                          title="Orden"
                          style={{ width: '80px' }}
                          value={editingEvent.sortOrder}
                          onChange={(e) =>
                            setEditingEvent({
                              ...editingEvent,
                              sortOrder: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div
                      className="field-group full"
                      style={{
                        border: '2px solid var(--ink)',
                        background: 'var(--cream)',
                        padding: '14px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                        <div>
                          <span className="t-micro" style={{ display: 'block' }}>
                            BANNER / PÓSTER DEL EVENTO (VITRINA CON FOCOS)
                          </span>
                          <span className="t-small" style={{ opacity: 0.8 }}>
                            Se muestra en la vitrina iluminada. Formato vertical 9:16 recomendado (ej. 1080×1920 px).
                          </span>
                        </div>
                        {editingEvent.bannerUrl && (
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ padding: '4px 10px', fontSize: 'var(--t-micro)' }}
                            onClick={() => setEditingEvent({ ...editingEvent, bannerUrl: '' })}
                          >
                            Quitar banner
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center' }}>
                        <label
                          className="btn-primary"
                          style={{
                            cursor: uploadingBanner ? 'wait' : 'pointer',
                            opacity: uploadingBanner ? 0.7 : 1,
                          }}
                        >
                          <span>{uploadingBanner ? 'Subiendo banner...' : 'Subir Imagen (JPG / PNG / WebP)'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleUploadEventBanner}
                            disabled={uploadingBanner}
                            style={{ display: 'none' }}
                          />
                        </label>

                        <div style={{ flex: '1 1 240px' }}>
                          <input
                            type="text"
                            className="swiss-input"
                            placeholder="O pega URL directa del póster (https://... o /assets/...)"
                            value={editingEvent.bannerUrl || ''}
                            onChange={(e) =>
                              setEditingEvent({ ...editingEvent, bannerUrl: e.target.value })
                            }
                          />
                        </div>
                      </div>

                      {editingEvent.bannerUrl && (
                        <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                          <div
                            style={{
                              width: '90px',
                              border: '4px solid var(--ink)',
                              background: 'var(--ink)',
                              padding: '4px',
                            }}
                          >
                            <img
                              src={editingEvent.bannerUrl}
                              alt={editingEvent.title || 'Vista previa del banner'}
                              style={{ width: '100%', aspectRatio: '9 / 16', objectFit: 'cover', display: 'block' }}
                            />
                          </div>
                          <div className="t-small">
                            <strong>Vista previa cargada</strong>
                            <div style={{ fontSize: '12px', opacity: 0.75, wordBreak: 'break-all' }}>
                              {editingEvent.bannerUrl}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="field-group full">
                      <label className="t-micro">Descripción del Evento</label>
                      <textarea
                        rows={3}
                        className="swiss-input"
                        value={editingEvent.description}
                        onChange={(e) =>
                          setEditingEvent({ ...editingEvent, description: e.target.value })
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          checked={editingEvent.published}
                          onChange={(e) =>
                            setEditingEvent({ ...editingEvent, published: e.target.checked })
                          }
                        />
                        <span className="t-small">Publicado en cartelera pública</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" className="btn-primary">
                      Guardar Evento
                    </button>
                  </div>
                </form>
              )}

              <div style={{ overflowX: 'auto' }}>
                <table className="cms-table tnum">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Disciplina</th>
                      <th>Evento &amp; Organizador</th>
                      <th>Costos</th>
                      <th>Aforo</th>
                      <th>Estado</th>
                      <th style={{ textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventsList.map((ev) => (
                      <tr key={ev.id}>
                        <td>
                          <strong>{ev.dateCode}</strong>
                          <div style={{ fontSize: '12px' }}>{ev.timeLabel}</div>
                        </td>
                        <td>
                          <span className="event-cat-badge">
                            <span className="cat-swatch" style={{ backgroundColor: ev.catColor }} />
                            <span>{ev.catLabel}</span>
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {ev.bannerUrl && (
                              <img
                                src={ev.bannerUrl}
                                alt=""
                                style={{
                                  width: '36px',
                                  height: '46px',
                                  objectFit: 'cover',
                                  border: '1px solid var(--ink)',
                                  flexShrink: 0,
                                }}
                              />
                            )}
                            <div>
                              <strong>{ev.title}</strong>
                              <div style={{ fontSize: '12px', opacity: 0.8 }}>
                                {ev.organizer ? `Organiza: ${ev.organizer}` : 'Patio Escobedo'} · {ev.stage || 'Patio Central'}
                                {ev.bannerUrl ? ' · Banner listo' : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          {ev.isFree ? (
                            <span>Entrada Libre</span>
                          ) : (
                            <div style={{ fontSize: '12px' }}>
                              {ev.presalePrice !== null && <div>Preventa: ${ev.presalePrice} MXN</div>}
                              {ev.doorPrice !== null && <div>Día: ${ev.doorPrice} MXN</div>}
                              {ev.presalePrice === null && ev.doorPrice === null && <div>{ev.cover}</div>}
                            </div>
                          )}
                        </td>
                        <td>
                          {ev.booked}/{ev.capacity}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="event-cat-badge"
                            onClick={() => handleToggleEventPublished(ev)}
                            title="Clic para publicar o pasar a borrador"
                            style={{
                              backgroundColor: ev.published ? 'var(--mint)' : 'var(--cream)',
                              cursor: 'pointer',
                            }}
                          >
                            {ev.published ? 'PUBLICADO' : 'BORRADOR'}
                          </button>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                              onClick={() => setEditingEvent(ev)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                              onClick={() => handleDuplicateEvent(ev)}
                            >
                              Duplicar
                            </button>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{
                                padding: '5px 9px',
                                fontSize: 'var(--t-micro)',
                                color: 'var(--red)',
                                borderColor: 'var(--red)',
                              }}
                              onClick={() => handleDeleteEvent(ev.id)}
                            >
                              Borrar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 05. PÁGINAS & CONSTRUCTOR VISUAL */}
          {activeTab === 'pages' && siteDraft && (
            <PageBuilderEditor
              token={token}
              pages={pagesList}
              siteContent={siteDraft}
              menuItems={menuList}
              events={eventsList}
              onPagesUpdated={async () => {
                await loadAllPermittedData(token, currentUser.role);
                await onSiteDataChanged();
              }}
              onToast={showToast}
            />
          )}

          {/* 06. BANDEJA DE MENSAJES */}
          {activeTab === 'messages' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h2 className="t-h2">Mensajes de Formularios</h2>
                  <p className="t-small" style={{ marginTop: '4px' }}>
                    Revisa solicitudes de mesas, catering, cotizaciones y propuestas de tocadas en Patio Escobedo.
                  </p>
                </div>
                <button type="button" className="btn-outline" onClick={exportMessagesCsv}>
                  Exportar CSV ({filteredMessages.length})
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <input
                  type="text"
                  className="swiss-input"
                  style={{ maxWidth: '260px' }}
                  placeholder="Buscar por nombre, contacto o texto..."
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                />
                <select
                  className="swiss-input"
                  style={{ maxWidth: '260px' }}
                  value={msgReasonFilter}
                  onChange={(e) => setMsgReasonFilter(e.target.value)}
                >
                  <option value="all">Todos los motivos</option>
                  {msgReasonsAvailable.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <div className="seg-group">
                  {(['all', 'new', 'in_review', 'replied', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      className="chip-toggle"
                      aria-pressed={msgFilter === st}
                      onClick={() => setMsgFilter(st)}
                    >
                      {st === 'all' ? 'Todos' : MSG_STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              {selectedMsg && (
                <div style={{ border: '2px solid var(--red)', background: 'var(--paper)', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <span className="t-micro">{selectedMsg.reason}</span>
                      <h3 className="t-lead" style={{ fontWeight: 700 }}>
                        {selectedMsg.name} — {selectedMsg.contact}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {selectedMsg.contact.includes('@') ? (
                        <a
                          href={`mailto:${selectedMsg.contact}?subject=${encodeURIComponent(
                            `Respuesta Dos Rodríguez / Patio Escobedo — ${selectedMsg.reason}`
                          )}`}
                          className="btn-outline"
                          style={{ padding: '4px 10px' }}
                        >
                          Responder por Correo
                        </a>
                      ) : (
                        <a
                          href={`https://wa.me/${selectedMsg.contact.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hola ${selectedMsg.name}, te escribimos de Dos Rodríguez / Patio Escobedo respecto a: ${selectedMsg.reason}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline"
                          style={{ padding: '4px 10px' }}
                        >
                          Responder por WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ padding: '4px 10px' }}
                        onClick={() => setSelectedMsg(null)}
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>

                  <p className="t-micro tnum">
                    Recibido: {new Date(selectedMsg.createdAt).toLocaleString('es-MX')}
                    {selectedMsg.tentativeDate ? ` · Fecha tentativa: ${selectedMsg.tentativeDate}` : ''}
                  </p>
                  <div
                    style={{
                      marginTop: '12px',
                      padding: '14px',
                      border: '1px solid var(--ink)',
                      background: 'var(--cream)',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {selectedMsg.message}
                  </div>

                  <div className="field-group" style={{ marginTop: '14px' }}>
                    <label className="t-micro">Notas Internas del Equipo</label>
                    <textarea
                      rows={2}
                      className="swiss-input"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Ej. Confirmado por WhatsApp para el viernes..."
                    />
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(['new', 'in_review', 'replied', 'archived'] as MessageStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          className="chip-toggle"
                          aria-pressed={selectedMsg.status === st}
                          onClick={() => handleUpdateMessageStatus(selectedMsg.id, st, notesDraft)}
                        >
                          {MSG_STATUS_LABELS[st]}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() =>
                        handleUpdateMessageStatus(selectedMsg.id, selectedMsg.status, notesDraft)
                      }
                    >
                      Guardar Notas
                    </button>
                  </div>
                </div>
              )}

              {filteredMessages.length === 0 ? (
                <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '28px' }}>
                  <p className="t-lead">No hay mensajes en esta categoría todavía.</p>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="cms-table tnum">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Remitente</th>
                        <th>Motivo</th>
                        <th>Mensaje</th>
                        <th>Estado</th>
                        <th style={{ textAlign: 'right' }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMessages.map((m) => (
                        <tr key={m.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {new Date(m.createdAt).toLocaleDateString('es-MX')}
                          </td>
                          <td>
                            <strong>{m.name}</strong>
                            <div style={{ fontSize: '12px' }}>{m.contact}</div>
                          </td>
                          <td>{m.reason}</td>
                          <td style={{ maxWidth: '280px' }}>
                            {m.message.slice(0, 90)}
                            {m.message.length > 90 ? '…' : ''}
                          </td>
                          <td>
                            <span
                              className="event-cat-badge"
                              style={{
                                backgroundColor:
                                  m.status === 'new'
                                    ? 'var(--mustard)'
                                    : m.status === 'replied'
                                      ? 'var(--mint)'
                                      : 'var(--cream)',
                              }}
                            >
                              {MSG_STATUS_LABELS[m.status]}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                              <button
                                type="button"
                                className="btn-outline"
                                style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                                onClick={() => {
                                  setSelectedMsg(m);
                                  setNotesDraft(m.internalNotes || '');
                                }}
                              >
                                Abrir
                              </button>
                              {currentUser.role === 'admin' && (
                                <button
                                  type="button"
                                  className="btn-outline"
                                  style={{
                                    padding: '5px 9px',
                                    fontSize: 'var(--t-micro)',
                                    color: 'var(--red)',
                                    borderColor: 'var(--red)',
                                  }}
                                  onClick={() => handleDeleteMessage(m.id)}
                                >
                                  Borrar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 07. USUARIOS & ROLES */}
          {activeTab === 'users' && currentUser.role === 'admin' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <h2 className="t-h2">Usuarios &amp; Roles Diferenciados</h2>
                <p className="t-small" style={{ marginTop: '4px' }}>
                  Crea cuentas para tu equipo y controla exactamente qué módulos del CMS pueden gestionar.
                </p>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px', overflowX: 'auto' }}>
                <span className="t-micro">MATRIZ DE PERMISOS POR ROL</span>
                <table className="cms-table" style={{ marginTop: '10px' }}>
                  <thead>
                    <tr>
                      <th>Rol</th>
                      <th>Secciones &amp; Mapa</th>
                      <th>Menú &amp; Precios</th>
                      <th>Eventos Patio</th>
                      <th>Páginas</th>
                      <th>Mensajes</th>
                      <th>Usuarios</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['admin', 'editor', 'events_manager', 'inbox_viewer'] as UserRole[]).map((role) => (
                      <tr key={role}>
                        <td><strong>{ROLE_LABELS[role]}</strong></td>
                        <td>{ROLE_PERMISSIONS[role].includes('sections') ? 'Sí' : '—'}</td>
                        <td>{ROLE_PERMISSIONS[role].includes('menu') ? 'Sí' : '—'}</td>
                        <td>{ROLE_PERMISSIONS[role].includes('events') ? 'Sí' : '—'}</td>
                        <td>{ROLE_PERMISSIONS[role].includes('pages') ? 'Sí' : '—'}</td>
                        <td>{ROLE_PERMISSIONS[role].includes('messages') ? 'Sí' : '—'}</td>
                        <td>{ROLE_PERMISSIONS[role].includes('users') ? 'Sí' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={handleCreateUser}
                style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}
              >
                <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '12px' }}>
                  + Agregar Nuevo Usuario
                </h3>
                <div className="form-grid">
                  <div className="field-group">
                    <label className="t-micro">Nombre *</label>
                    <input
                      type="text"
                      className="swiss-input"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Correo *</label>
                    <input
                      type="email"
                      className="swiss-input"
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Contraseña (mín. 8 caracteres) *</label>
                    <input
                      type="password"
                      className="swiss-input"
                      value={newUserPass}
                      onChange={(e) => setNewUserPass(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label className="t-micro">Rol Asignado</label>
                    <select
                      className="swiss-input"
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                    >
                      <option value="admin">Admin Total (acceso completo + usuarios)</option>
                      <option value="editor">Editor (secciones, menú, precios y páginas)</option>
                      <option value="events_manager">Gestor Eventos (cartelera Patio y mensajes)</option>
                      <option value="inbox_viewer">Moderador Mensajes (solo bandeja)</option>
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: '14px' }}>
                  <button type="submit" className="btn-primary">
                    Crear Usuario
                  </button>
                </div>
              </form>

              {editingUser && (
                <form
                  onSubmit={handleSaveUserEdit}
                  style={{ border: '2px solid var(--red)', background: 'var(--paper)', padding: '20px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 className="t-lead" style={{ fontWeight: 700 }}>
                      Editando Usuario: {editingUser.email}
                    </h3>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '4px 10px' }}
                      onClick={() => setEditingUser(null)}
                    >
                      Cancelar
                    </button>
                  </div>
                  <div className="form-grid">
                    <div className="field-group">
                      <label className="t-micro">Nombre</label>
                      <input
                        type="text"
                        className="swiss-input"
                        value={editingUser.name}
                        onChange={(e) =>
                          setEditingUser({ ...editingUser, name: e.target.value })
                        }
                      />
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Rol</label>
                      <select
                        className="swiss-input"
                        value={editingUser.role}
                        onChange={(e) =>
                          setEditingUser({ ...editingUser, role: e.target.value as UserRole })
                        }
                      >
                        <option value="admin">Admin Total</option>
                        <option value="editor">Editor Contenido &amp; Menú</option>
                        <option value="events_manager">Gestor Eventos Patio</option>
                        <option value="inbox_viewer">Moderador Mensajes</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Estado</label>
                      <select
                        className="swiss-input"
                        value={editingUser.status}
                        onChange={(e) =>
                          setEditingUser({ ...editingUser, status: e.target.value as UserStatus })
                        }
                      >
                        <option value="active">Activo</option>
                        <option value="disabled">Suspendido</option>
                      </select>
                    </div>
                    <div className="field-group">
                      <label className="t-micro">Nueva Contraseña (opcional)</label>
                      <input
                        type="password"
                        className="swiss-input"
                        placeholder="Dejar vacío para mantener"
                        value={editUserPassword}
                        onChange={(e) => setEditUserPassword(e.target.value)}
                      />
                    </div>
                  </div>
                  <div style={{ marginTop: '14px' }}>
                    <button type="submit" className="btn-primary">
                      Guardar Cambios
                    </button>
                  </div>
                </form>
              )}

              <div style={{ overflowX: 'auto' }}>
                <table className="cms-table tnum">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Rol</th>
                      <th>Estado</th>
                      <th style={{ textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          {u.id === currentUser.id && (
                            <span style={{ marginLeft: '6px', fontSize: '11px', color: 'var(--red)' }}>
                              (Tú)
                            </span>
                          )}
                        </td>
                        <td>{u.email}</td>
                        <td>{ROLE_LABELS[u.role]}</td>
                        <td>
                          <span
                            className="event-cat-badge"
                            style={{
                              backgroundColor:
                                u.status === 'active' ? 'var(--mint)' : 'var(--coral)',
                            }}
                          >
                            {u.status === 'active' ? 'ACTIVO' : 'SUSPENDIDO'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '5px 9px', fontSize: 'var(--t-micro)' }}
                              onClick={() => {
                                setEditingUser(u);
                                setEditUserPassword('');
                              }}
                            >
                              Editar
                            </button>
                            {u.id !== currentUser.id && (
                              <button
                                type="button"
                                className="btn-outline"
                                style={{
                                  padding: '5px 9px',
                                  fontSize: 'var(--t-micro)',
                                  color: 'var(--red)',
                                  borderColor: 'var(--red)',
                                }}
                                onClick={() => handleDeleteUser(u.id)}
                              >
                                Borrar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
