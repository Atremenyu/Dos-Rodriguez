import React, { useState } from 'react';
import type {
  CustomPage,
  EventDiscipline,
  MenuItem,
  PageBlock,
  PageBlockItem,
  PageBlockType,
  PageStatus,
  PatioEvent,
  SiteContent,
  SurfaceTheme,
} from '../../shared/cmsTypes';
import { DynamicPageView } from '../DynamicPageView';

const BLOCK_CATALOG: Array<{ type: PageBlockType; label: string; desc: string }> = [
  { type: 'hero', label: 'Cabecera Hero', desc: 'Título grande, subtítulo, texto y botón CTA' },
  { type: 'editorial_grid', label: 'Grilla Editorial 3/9', desc: 'Columna lateral de datos + texto principal' },
  { type: 'cards_grid', label: 'Tarjetas / Paquetes', desc: 'Cuadrícula de 2 columnas con precios o ítems' },
  { type: 'menu_spotlight', label: 'Menú en Vivo', desc: 'Muestra burgers o fries directo del catálogo' },
  { type: 'events_feed', label: 'Cartelera en Vivo', desc: 'Lista de eventos publicados de Patio Escobedo' },
  { type: 'promo_banner', label: 'Banner Destacado', desc: 'Caja mostaza/roja de alto contraste con CTA' },
  { type: 'contact_form', label: 'Formulario de Contacto', desc: 'Captura de mensajes directo a la bandeja' },
  { type: 'checker_divider', label: 'Cenefa Checkerboard', desc: 'Separador blanco y negro de 24px' },
];

const SURFACES: Array<{ value: SurfaceTheme; label: string }> = [
  { value: 'cream', label: 'Cream (#EFECE4)' },
  { value: 'paper', label: 'Paper (#FFFFFF)' },
  { value: 'red', label: 'Red (#D4322B)' },
  { value: 'mustard', label: 'Mustard (#E89D3C)' },
];

function createEmptyBlock(type: PageBlockType): PageBlock {
  const id = `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case 'hero':
      return {
        id,
        type,
        surface: 'red',
        data: {
          kicker: 'NUEVA SECCIÓN',
          title: 'Título principal de la página',
          body: 'Descripción introductoria con el tono directo de Dos Rodríguez.',
          ctaLabel: 'Explorar',
          ctaUrl: '#bloque-contacto',
          showStars: true,
        },
      };
    case 'editorial_grid':
      return {
        id,
        type,
        surface: 'cream',
        data: {
          kicker: '01 / DETALLES',
          subtitle: 'Subtítulo lateral',
          title: 'Encabezado editorial',
          body: 'Contenido principal en una o más líneas.',
          ctaLabel: '',
          ctaUrl: '',
        },
      };
    case 'cards_grid':
      return {
        id,
        type,
        surface: 'paper',
        data: {
          kicker: '02 / OPCIONES',
          title: 'Tarjetas destacadas',
          items: [
            {
              id: `card-${Date.now()}`,
              title: 'Opción 01',
              subtitle: 'Categoría',
              price: '$150 MXN',
              description: 'Descripción breve de esta tarjeta.',
            },
          ],
        },
      };
    case 'menu_spotlight':
      return {
        id,
        type,
        surface: 'paper',
        data: {
          kicker: 'MENÚ EN VIVO',
          title: 'Nuestras Burgers y Fries',
          categoryFilter: 'all',
        },
      };
    case 'events_feed':
      return {
        id,
        type,
        surface: 'cream',
        data: {
          kicker: 'CARTELERA',
          title: 'Próximas fechas en Patio Escobedo',
          disciplineFilter: 'all',
        },
      };
    case 'promo_banner':
      return {
        id,
        type,
        surface: 'cream',
        data: {
          kicker: 'PROMOCIÓN',
          title: 'Aviso destacado de temporada',
          body: 'Detalles de la promoción o convocatoria.',
          ctaLabel: 'Más información',
          ctaUrl: '#bloque-contacto',
          accentColor: '#E89D3C',
        },
      };
    case 'contact_form':
      return {
        id,
        type,
        surface: 'paper',
        data: {
          kicker: 'CONTACTO',
          title: 'Envíanos tu solicitud',
          body: 'Los mensajes enviados aquí llegan directo a la bandeja del CMS.',
        },
      };
    case 'checker_divider':
    default:
      return { id, type: 'checker_divider', surface: 'paper', data: {} };
  }
}

export const PageBuilderEditor: React.FC<{
  token: string;
  pages: CustomPage[];
  siteContent: SiteContent;
  menuItems: MenuItem[];
  events: PatioEvent[];
  onPagesUpdated: () => Promise<void>;
  onToast: (msg: string) => void;
}> = ({ token, pages, siteContent, menuItems, events, onPagesUpdated, onToast }) => {
  const [editingPage, setEditingPage] = useState<CustomPage | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const startNewPage = () => {
    const now = new Date().toISOString();
    const firstBlock = createEmptyBlock('hero');
    setEditingPage({
      id: '',
      slug: '',
      title: 'Nueva Página',
      seoDescription: '',
      status: 'draft',
      showInNav: false,
      navLabel: 'Nueva',
      navOrder: pages.length + 1,
      blocks: [firstBlock],
      createdAt: now,
      updatedAt: now,
    });
    setSelectedBlockId(firstBlock.id);
    setIsNew(true);
    setPreviewMode(false);
    setErrorMsg(null);
  };

  const startEditPage = (pg: CustomPage) => {
    const normalizedBlocks = pg.blocks.map((b) => ({
      ...b,
      surface: b.surface === 'ink' ? ('cream' as SurfaceTheme) : b.surface,
    }));
    setEditingPage({ ...(JSON.parse(JSON.stringify(pg)) as CustomPage), blocks: normalizedBlocks });
    setSelectedBlockId(pg.blocks[0]?.id ?? null);
    setIsNew(false);
    setPreviewMode(false);
    setErrorMsg(null);
  };

  const handleDuplicatePage = async (pg: CustomPage) => {
    setErrorMsg(null);
    const suffix = Date.now().toString(36).slice(-4);
    const cloned = {
      ...pg,
      id: '',
      title: `${pg.title} (Copia)`,
      slug: `${pg.slug}-copia-${suffix}`,
      status: 'draft' as PageStatus,
      showInNav: false,
      blocks: pg.blocks.map((b, i) => ({
        ...b,
        id: `blk-${Date.now().toString(36)}-${i}`,
      })),
    };
    try {
      const res = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(cloned),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'No se pudo duplicar la página.');
      onToast('(Página duplicada como borrador)');
      await onPagesUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al duplicar.');
    }
  };

  const handleDeletePage = async (pg: CustomPage) => {
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(pg.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('No se pudo eliminar la página.');
      onToast(`(Página "${pg.title}" eliminada)`);
      if (editingPage?.id === pg.id) setEditingPage(null);
      await onPagesUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al eliminar.');
    }
  };

  const handleSavePage = async () => {
    if (!editingPage) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const url = isNew
        ? '/api/admin/pages'
        : `/api/admin/pages/${encodeURIComponent(editingPage.id)}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editingPage),
      });
      const data = (await res.json().catch(() => ({}))) as { page?: CustomPage; error?: string };
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar la página.');
      if (data.page) {
        setEditingPage(data.page);
        setIsNew(false);
      }
      onToast('(Página guardada correctamente)');
      await onPagesUpdated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error guardando página.');
    } finally {
      setSaving(false);
    }
  };

  const addBlock = (type: PageBlockType) => {
    if (!editingPage) return;
    const block = createEmptyBlock(type);
    setEditingPage({
      ...editingPage,
      blocks: [...editingPage.blocks, block],
    });
    setSelectedBlockId(block.id);
  };

  const duplicateBlock = (index: number) => {
    if (!editingPage) return;
    const source = editingPage.blocks[index];
    if (!source) return;
    const copyBlock: PageBlock = {
      ...(JSON.parse(JSON.stringify(source)) as PageBlock),
      id: `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    };
    const next = [...editingPage.blocks];
    next.splice(index + 1, 0, copyBlock);
    setEditingPage({ ...editingPage, blocks: next });
    setSelectedBlockId(copyBlock.id);
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    if (!editingPage) return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= editingPage.blocks.length) return;
    const copy = [...editingPage.blocks];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    setEditingPage({ ...editingPage, blocks: copy });
  };

  const removeBlock = (id: string) => {
    if (!editingPage) return;
    const next = editingPage.blocks.filter((b) => b.id !== id);
    setEditingPage({ ...editingPage, blocks: next });
    if (selectedBlockId === id) {
      setSelectedBlockId(next[0]?.id ?? null);
    }
  };

  const updateSelectedBlock = (updater: (b: PageBlock) => PageBlock) => {
    if (!editingPage || !selectedBlockId) return;
    setEditingPage({
      ...editingPage,
      blocks: editingPage.blocks.map((b) => (b.id === selectedBlockId ? updater(b) : b)),
    });
  };

  if (!editingPage) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <h2 className="t-h2">Páginas Dinámicas</h2>
            <p className="t-small" style={{ marginTop: '4px' }}>
              Crea nuevas páginas ensamblando bloques modulares del sistema Dos Rodríguez y publícalas en la navegación.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={startNewPage}>
            <span>+ Crear Nueva Página</span>
          </button>
        </div>

        {errorMsg && <div className="status-box error">{errorMsg}</div>}

        {pages.length === 0 ? (
          <div style={{ border: '2px solid var(--ink)', padding: '32px', background: 'var(--paper)' }}>
            <p className="t-lead">Aún no hay páginas personalizadas creadas.</p>
            <p className="t-small" style={{ marginTop: '6px' }}>
              Crea tu primera página para promociones, historia, menús especiales o festivales.
            </p>
            <button type="button" className="btn-primary" style={{ marginTop: '14px' }} onClick={startNewPage}>
              Crear Primera Página
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="cms-table tnum">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Ruta URL</th>
                  <th>Estado</th>
                  <th>Navegación</th>
                  <th>Bloques</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((pg) => (
                  <tr key={pg.id}>
                    <td>
                      <strong>{pg.title}</strong>
                    </td>
                    <td>/p/{pg.slug}</td>
                    <td>
                      <span
                        className="event-cat-badge"
                        style={{
                          backgroundColor: pg.status === 'published' ? 'var(--mint)' : 'var(--cream)',
                        }}
                      >
                        {pg.status === 'published' ? 'PUBLICADA' : 'BORRADOR'}
                      </span>
                    </td>
                    <td>{pg.showInNav ? `Sí (${pg.navLabel})` : 'Oculta en nav'}</td>
                    <td>{pg.blocks.length} bloques</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                          onClick={() => startEditPage(pg)}
                        >
                          Editar Bloques
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                          onClick={() => handleDuplicatePage(pg)}
                        >
                          Duplicar
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          style={{
                            padding: '6px 10px',
                            fontSize: 'var(--t-micro)',
                            borderColor: 'var(--red)',
                            color: 'var(--red)',
                          }}
                          onClick={() => handleDeletePage(pg)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  const selectedBlock = editingPage.blocks.find((b) => b.id === selectedBlockId) ?? null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Cabecera del Editor */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '2px solid var(--ink)',
          paddingBottom: '14px',
        }}
      >
        <div>
          <span className="t-micro">
            {isNew ? 'NUEVA PÁGINA' : `EDITANDO /p/${editingPage.slug}`}
          </span>
          <h2 className="t-h2">{editingPage.title || 'Sin título'}</h2>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button type="button" className="btn-outline" onClick={() => setEditingPage(null)}>
            Volver al Listado
          </button>
          <button
            type="button"
            className="btn-outline"
            style={{ background: previewMode ? 'var(--mustard)' : 'var(--paper)' }}
            onClick={() => setPreviewMode((p) => !p)}
          >
            {previewMode ? 'Volver al Editor' : 'Vista Previa Real'}
          </button>
          <button type="button" className="btn-primary" disabled={saving} onClick={handleSavePage}>
            {saving ? 'Guardando...' : 'Guardar Página'}
          </button>
        </div>
      </div>

      {errorMsg && <div className="status-box error">{errorMsg}</div>}

      {previewMode ? (
        <div style={{ border: '2px solid var(--ink)', background: 'var(--cream)' }}>
          <DynamicPageView
            page={editingPage}
            siteContent={siteContent}
            menuItems={menuItems}
            events={events}
            onBackHome={() => setPreviewMode(false)}
            onShowToast={onToast}
          />
        </div>
      ) : (
        <>
          {/* Configuración general de la página */}
          <div
            style={{
              border: '2px solid var(--ink)',
              backgroundColor: 'var(--paper)',
              padding: '18px',
            }}
          >
            <h3 className="t-lead" style={{ fontWeight: 700, marginBottom: '14px' }}>
              01. Configuración de Ruta y Publicación
            </h3>
            <div className="form-grid">
              <div className="field-group">
                <label className="t-micro">Título de la Página *</label>
                <input
                  type="text"
                  className="swiss-input"
                  value={editingPage.title}
                  onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="t-micro">Slug URL (/p/tu-ruta) *</label>
                <input
                  type="text"
                  className="swiss-input"
                  placeholder="ej-promociones-verano"
                  value={editingPage.slug}
                  onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                />
              </div>
              <div className="field-group">
                <label className="t-micro">Estado de Publicación</label>
                <select
                  className="swiss-input"
                  value={editingPage.status}
                  onChange={(e) =>
                    setEditingPage({ ...editingPage, status: e.target.value as PageStatus })
                  }
                >
                  <option value="published">Publicada (visible en el sitio)</option>
                  <option value="draft">Borrador (solo visible en CMS)</option>
                </select>
              </div>
              <div className="field-group">
                <label className="t-micro">Etiqueta en Menú Superior &amp; Orden</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                    <input
                      type="checkbox"
                      checked={editingPage.showInNav}
                      onChange={(e) =>
                        setEditingPage({ ...editingPage, showInNav: e.target.checked })
                      }
                    />
                    <span className="t-small">Mostrar en nav</span>
                  </label>
                  <input
                    type="text"
                    className="swiss-input"
                    placeholder="Etiqueta corta"
                    value={editingPage.navLabel}
                    onChange={(e) => setEditingPage({ ...editingPage, navLabel: e.target.value })}
                  />
                  <input
                    type="number"
                    className="swiss-input tnum"
                    style={{ width: '80px' }}
                    value={editingPage.navOrder}
                    onChange={(e) =>
                      setEditingPage({ ...editingPage, navOrder: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
              <div className="field-group full">
                <label className="t-micro">Descripción SEO</label>
                <input
                  type="text"
                  className="swiss-input"
                  value={editingPage.seoDescription}
                  onChange={(e) =>
                    setEditingPage({ ...editingPage, seoDescription: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Constructor Visual de Bloques */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)',
              gap: '20px',
              alignItems: 'start',
            }}
          >
            {/* Columna Izquierda: Paleta + Lista Ordenada de Bloques */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px' }}>
                <span className="t-micro">02. Agregar Bloque Visual</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px', marginTop: '10px' }}>
                  {BLOCK_CATALOG.map((item) => (
                    <button
                      key={item.type}
                      type="button"
                      className="poi-btn"
                      onClick={() => addBlock(item.type)}
                      style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}
                    >
                      <span>+ {item.label}</span>
                      <span style={{ fontSize: '11px', opacity: 0.75, fontWeight: 400 }}>{item.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '16px' }}>
                <span className="t-micro tnum">
                  03. Bloques en la Página ({editingPage.blocks.length})
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  {editingPage.blocks.length === 0 ? (
                    <p className="t-small">Agrega al menos un bloque desde la paleta superior.</p>
                  ) : (
                    editingPage.blocks.map((blk, idx) => {
                      const cat = BLOCK_CATALOG.find((c) => c.type === blk.type);
                      const isSel = blk.id === selectedBlockId;
                      return (
                        <div
                          key={blk.id}
                          style={{
                            border: isSel ? '2px solid var(--red)' : '1px solid var(--ink)',
                            background: isSel ? 'var(--cream)' : 'var(--paper)',
                            padding: '10px',
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedBlockId(blk.id)}
                              style={{
                                background: 'transparent',
                                border: 'none',
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontWeight: 700,
                                fontSize: 'var(--t-small)',
                                flex: 1,
                              }}
                            >
                              {String(idx + 1).padStart(2, '0')}. {cat?.label || blk.type}
                            </button>
                            <span className="t-micro">{blk.surface}</span>
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                            <button
                              type="button"
                              className="chip-toggle"
                              style={{ padding: '2px 8px', fontSize: '11px' }}
                              disabled={idx === 0}
                              onClick={() => moveBlock(idx, -1)}
                            >
                              Subir
                            </button>
                            <button
                              type="button"
                              className="chip-toggle"
                              style={{ padding: '2px 8px', fontSize: '11px' }}
                              disabled={idx === editingPage.blocks.length - 1}
                              onClick={() => moveBlock(idx, 1)}
                            >
                              Bajar
                            </button>
                            <button
                              type="button"
                              className="chip-toggle"
                              style={{ padding: '2px 8px', fontSize: '11px' }}
                              onClick={() => duplicateBlock(idx)}
                            >
                              Duplicar
                            </button>
                            <button
                              type="button"
                              className="chip-toggle"
                              style={{
                                padding: '2px 8px',
                                fontSize: '11px',
                                borderColor: 'var(--red)',
                                color: 'var(--red)',
                              }}
                              onClick={() => removeBlock(blk.id)}
                            >
                              Quitar
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Columna Derecha: Inspector de Propiedades del Bloque */}
            <div style={{ border: '2px solid var(--ink)', background: 'var(--paper)', padding: '20px' }}>
              {!selectedBlock ? (
                <p className="t-body">Selecciona o agrega un bloque para editar su contenido y superficie.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderBottom: '2px solid var(--ink)',
                      paddingBottom: '10px',
                    }}
                  >
                    <h3 className="t-lead" style={{ fontWeight: 700 }}>
                      Propiedades: {BLOCK_CATALOG.find((c) => c.type === selectedBlock.type)?.label}
                    </h3>
                    <span className="t-micro">{selectedBlock.id}</span>
                  </div>

                  {selectedBlock.type !== 'checker_divider' && (
                    <div className="field-group">
                      <label className="t-micro">Superficie Cromática</label>
                      <select
                        className="swiss-input"
                        value={selectedBlock.surface}
                        onChange={(e) =>
                          updateSelectedBlock((b) => ({
                            ...b,
                            surface: e.target.value as SurfaceTheme,
                          }))
                        }
                      >
                        {SURFACES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedBlock.type === 'checker_divider' && (
                    <p className="t-small">
                      Este bloque renderiza una banda divisoria checkerboard blanco y negro de 24px. No requiere configuración adicional.
                    </p>
                  )}

                  {selectedBlock.type !== 'checker_divider' && (
                    <>
                      <div className="form-grid">
                        <div className="field-group">
                          <label className="t-micro">Etiqueta Lateral (Kicker)</label>
                          <input
                            type="text"
                            className="swiss-input"
                            value={selectedBlock.data.kicker || ''}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: { ...b.data, kicker: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="field-group">
                          <label className="t-micro">Título del Bloque</label>
                          <input
                            type="text"
                            className="swiss-input"
                            value={selectedBlock.data.title || ''}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: { ...b.data, title: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>

                      {(selectedBlock.type === 'hero' ||
                        selectedBlock.type === 'editorial_grid' ||
                        selectedBlock.type === 'promo_banner' ||
                        selectedBlock.type === 'contact_form') && (
                        <div className="field-group">
                          <label className="t-micro">Texto Principal (Body)</label>
                          <textarea
                            rows={4}
                            className="swiss-input"
                            value={selectedBlock.data.body || ''}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: { ...b.data, body: e.target.value },
                              }))
                            }
                          />
                        </div>
                      )}

                      {(selectedBlock.type === 'hero' ||
                        selectedBlock.type === 'editorial_grid' ||
                        selectedBlock.type === 'promo_banner') && (
                        <div className="form-grid">
                          <div className="field-group">
                            <label className="t-micro">Texto del Botón CTA (opcional)</label>
                            <input
                              type="text"
                              className="swiss-input"
                              value={selectedBlock.data.ctaLabel || ''}
                              onChange={(e) =>
                                updateSelectedBlock((b) => ({
                                  ...b,
                                  data: { ...b.data, ctaLabel: e.target.value },
                                }))
                              }
                            />
                          </div>
                          <div className="field-group">
                            <label className="t-micro">Enlace del Botón CTA</label>
                            <input
                              type="text"
                              className="swiss-input"
                              placeholder="#bloque-contacto o https://..."
                              value={selectedBlock.data.ctaUrl || ''}
                              onChange={(e) =>
                                updateSelectedBlock((b) => ({
                                  ...b,
                                  data: { ...b.data, ctaUrl: e.target.value },
                                }))
                              }
                            />
                          </div>
                        </div>
                      )}

                      {selectedBlock.type === 'hero' && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(selectedBlock.data.showStars)}
                              onChange={(e) =>
                                updateSelectedBlock((b) => ({
                                  ...b,
                                  data: { ...b.data, showStars: e.target.checked },
                                }))
                              }
                            />
                            <span className="t-small">Mostrar estrella pixel</span>
                          </label>
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <input
                              type="checkbox"
                              checked={Boolean(selectedBlock.data.showEmblem)}
                              onChange={(e) =>
                                updateSelectedBlock((b) => ({
                                  ...b,
                                  data: { ...b.data, showEmblem: e.target.checked },
                                }))
                              }
                            />
                            <span className="t-small">Mostrar emblema oficial Dos Rodríguez</span>
                          </label>
                        </div>
                      )}

                      {selectedBlock.type === 'promo_banner' && (
                        <div className="field-group">
                          <label className="t-micro">Color de Fondo del Banner</label>
                          <select
                            className="swiss-input"
                            value={selectedBlock.data.accentColor || '#E89D3C'}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: { ...b.data, accentColor: e.target.value },
                              }))
                            }
                          >
                            <option value="#E89D3C">Mostaza (#E89D3C)</option>
                            <option value="#EFECE4">Crema (#EFECE4)</option>
                            <option value="#FFFFFF">Blanco (#FFFFFF)</option>
                          </select>
                        </div>
                      )}

                      {selectedBlock.type === 'menu_spotlight' && (
                        <div className="field-group">
                          <label className="t-micro">Filtrar Categoría de Menú</label>
                          <select
                            className="swiss-input"
                            value={selectedBlock.data.categoryFilter || 'all'}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: {
                                  ...b.data,
                                  categoryFilter: e.target.value as 'all' | 'burgers' | 'fries',
                                },
                              }))
                            }
                          >
                            <option value="all">Burgers y Fries</option>
                            <option value="burgers">Solo Burgers</option>
                            <option value="fries">Solo Fries</option>
                          </select>
                        </div>
                      )}

                      {selectedBlock.type === 'events_feed' && (
                        <div className="field-group">
                          <label className="t-micro">Filtrar Disciplina de Eventos</label>
                          <select
                            className="swiss-input"
                            value={selectedBlock.data.disciplineFilter || 'all'}
                            onChange={(e) =>
                              updateSelectedBlock((b) => ({
                                ...b,
                                data: {
                                  ...b.data,
                                  disciplineFilter: e.target.value as 'all' | EventDiscipline,
                                },
                              }))
                            }
                          >
                            <option value="all">Todas las disciplinas</option>
                            <option value="tocadas">Tocadas &amp; Conciertos</option>
                            <option value="lecturas">Lecturas &amp; Poesía</option>
                            <option value="arte">Presentaciones &amp; Arte</option>
                            <option value="mercaditos">Mercaditos</option>
                          </select>
                        </div>
                      )}

                      {selectedBlock.type === 'cards_grid' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="t-micro">Tarjetas dentro del bloque</span>
                            <button
                              type="button"
                              className="btn-outline"
                              style={{ padding: '6px 10px', fontSize: 'var(--t-micro)' }}
                              onClick={() => {
                                const nextItem: PageBlockItem = {
                                  id: `card-${Date.now().toString(36)}`,
                                  title: 'Nueva Tarjeta',
                                  subtitle: 'Subtítulo',
                                  price: '',
                                  description: 'Descripción de la tarjeta.',
                                };
                                updateSelectedBlock((b) => ({
                                  ...b,
                                  data: {
                                    ...b.data,
                                    items: [...(b.data.items ?? []), nextItem],
                                  },
                                }));
                              }}
                            >
                              + Agregar Tarjeta
                            </button>
                          </div>

                          {(selectedBlock.data.items ?? []).map((card, cIdx) => (
                            <div
                              key={card.id}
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
                                <span className="t-micro">Tarjeta #{cIdx + 1}</span>
                                <button
                                  type="button"
                                  className="chip-toggle"
                                  style={{ padding: '2px 8px', fontSize: '11px', color: 'var(--red)' }}
                                  onClick={() =>
                                    updateSelectedBlock((b) => ({
                                      ...b,
                                      data: {
                                        ...b.data,
                                        items: (b.data.items ?? []).filter((it) => it.id !== card.id),
                                      },
                                    }))
                                  }
                                >
                                  Eliminar
                                </button>
                              </div>
                              <div className="form-grid">
                                <input
                                  type="text"
                                  className="swiss-input"
                                  placeholder="Título"
                                  value={card.title}
                                  onChange={(e) =>
                                    updateSelectedBlock((b) => ({
                                      ...b,
                                      data: {
                                        ...b.data,
                                        items: (b.data.items ?? []).map((it) =>
                                          it.id === card.id ? { ...it, title: e.target.value } : it
                                        ),
                                      },
                                    }))
                                  }
                                />
                                <input
                                  type="text"
                                  className="swiss-input"
                                  placeholder="Precio o dato (ej. $160 MXN)"
                                  value={card.price || ''}
                                  onChange={(e) =>
                                    updateSelectedBlock((b) => ({
                                      ...b,
                                      data: {
                                        ...b.data,
                                        items: (b.data.items ?? []).map((it) =>
                                          it.id === card.id ? { ...it, price: e.target.value } : it
                                        ),
                                      },
                                    }))
                                  }
                                />
                              </div>
                              <input
                                type="text"
                                className="swiss-input"
                                placeholder="Subtítulo"
                                value={card.subtitle || ''}
                                onChange={(e) =>
                                  updateSelectedBlock((b) => ({
                                    ...b,
                                    data: {
                                      ...b.data,
                                      items: (b.data.items ?? []).map((it) =>
                                        it.id === card.id ? { ...it, subtitle: e.target.value } : it
                                      ),
                                    },
                                  }))
                                }
                              />
                              <textarea
                                rows={2}
                                className="swiss-input"
                                placeholder="Descripción"
                                value={card.description || ''}
                                onChange={(e) =>
                                  updateSelectedBlock((b) => ({
                                    ...b,
                                    data: {
                                      ...b.data,
                                      items: (b.data.items ?? []).map((it) =>
                                        it.id === card.id ? { ...it, description: e.target.value } : it
                                      ),
                                    },
                                  }))
                                }
                              />
                              <div className="form-grid">
                                <input
                                  type="text"
                                  className="swiss-input"
                                  placeholder="Botón CTA (opcional)"
                                  value={card.ctaLabel || ''}
                                  onChange={(e) =>
                                    updateSelectedBlock((b) => ({
                                      ...b,
                                      data: {
                                        ...b.data,
                                        items: (b.data.items ?? []).map((it) =>
                                          it.id === card.id ? { ...it, ctaLabel: e.target.value } : it
                                        ),
                                      },
                                    }))
                                  }
                                />
                                <input
                                  type="text"
                                  className="swiss-input"
                                  placeholder="Enlace CTA (#bloque-contacto o https://)"
                                  value={card.ctaUrl || ''}
                                  onChange={(e) =>
                                    updateSelectedBlock((b) => ({
                                      ...b,
                                      data: {
                                        ...b.data,
                                        items: (b.data.items ?? []).map((it) =>
                                          it.id === card.id ? { ...it, ctaUrl: e.target.value } : it
                                        ),
                                      },
                                    }))
                                  }
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
