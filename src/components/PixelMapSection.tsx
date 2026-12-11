import React, { useState } from 'react';
import type { SiteContent } from '../shared/cmsTypes';
import { PixelIconSvg, PixelStarSvg } from './PixelArt';

interface PoiEntry {
  key: string;
  label: string;
  badge: string;
  tag: string;
  title: string;
  desc: string;
  meta: string;
  x: number;
  y: number;
  color: string;
}

const MAP_POIS: PoiEntry[] = [
  {
    key: 'dosrdz',
    label: '01 / Dos Rodríguez (en Patio Escobedo)',
    badge: '(Local)',
    tag: '(RESTAURANTE · UBICADO EN PATIO ESCOBEDO)',
    title: '01. Dos Rodríguez (en Patio Escobedo)',
    desc: 'Restaurante independiente de burgers de Top Sirloin recién molida ubicado dentro de Patio Escobedo (Mariano Escobedo 728-Norte). Abierto al público general y con servicio de comida durante los eventos del foro.',
    meta: 'ESCOBEDO 728-NTE · TEL/WA: +52 81 3128 3197',
    x: 256,
    y: 156,
    color: '#D4322B',
  },
  {
    key: 'chorro',
    label: '02 / Plaza del Chorro & Mercado Del Chorro',
    badge: '(Cultura)',
    tag: '(ESPACIO CULTURAL & MERCADITO · 4 MIN A PIE)',
    title: '02. Plaza del Chorro & Mercado Del Chorro',
    desc: 'Punto histórico del Centro sobre Isaac Garza y Dr. José Ma. Coss. Sede del Mercado Del Chorro con bazar de arte, diseño independiente, vinilos y gastronomía local.',
    meta: 'ISAAC GARZA & COSS · BAZAR CULTURAL Y ÁREA VERDE',
    x: 446,
    y: 238,
    color: '#2BA676',
  },
  {
    key: 'ambr',
    label: '03 / Café Ambr (Isaac Garza 735-Ote)',
    badge: '(Café)',
    tag: '(CAFÉ DE ESPECIALIDAD · A 1 CUADRA)',
    title: '03. Café Ambr (Isaac Garza 735-Ote)',
    desc: 'Cafetería independiente y punto de encuentro creativo sobre Isaac Garza, entre Escobedo y Zaragoza. Ideal para antes de las lecturas o conciertos.',
    meta: 'ISAAC GARZA 735-OTE · ENTRE ESCOBEDO Y ZARAGOZA',
    x: 288,
    y: 232,
    color: '#E89D3C',
  },
  {
    key: 'radical',
    label: '04 / Radical Espacio Cultural (Salazar)',
    badge: '(Galería)',
    tag: '(GALERÍA & ESCENA INDEPENDIENTE · CORREDOR SALAZAR)',
    title: '04. Radical Espacio Cultural',
    desc: 'Espacio autogestivo de arte contemporáneo, talleres, exposiciones y música experimental sobre Calle Gral. Carlos Salazar Ote., siguiendo el corredor hacia el oriente.',
    meta: 'CALLE GRAL. CARLOS SALAZAR OTE. 1345 · CENTRO MTY',
    x: 432,
    y: 118,
    color: '#8E6CEF',
  },
  {
    key: 'casacultura',
    label: '05 / Casa de la Cultura NL (Corredor)',
    badge: '(Arte)',
    tag: '(RECINTO CULTURAL · CORREDOR ESCOBEDO-ZARAGOZA)',
    title: '05. Casa de la Cultura de Nuevo León (CONARTE)',
    desc: 'Antigua estación de ferrocarril convertida en centro de exposiciones, cineclub, teatro y literatura subiendo por el corredor Mariano Escobedo / Zaragoza.',
    meta: 'AV. COLÓN 400 OTE · CONEXIÓN DIRECTA POR ESCOBEDO NTE',
    x: 256,
    y: 26,
    color: '#2370E8',
  },
  {
    key: 'alameda',
    label: '06 / Alameda Monterrey & Metro L2',
    badge: '(Parque)',
    tag: '(PARQUE HISTÓRICO & METRO L2 · CORREDOR CENTRO)',
    title: '06. Alameda Monterrey & Estación Metro Alameda',
    desc: 'Corredor peatonal y parque emblemático del Centro de Monterrey conectado por Av. Benito Juárez, Treviño e Isaac Garza con acceso directo a Línea 2 del Metro.',
    meta: 'AV. BENITO JUÁREZ / PINO SUÁREZ · METRO LÍNEA 2',
    x: 34,
    y: 196,
    color: '#2BA676',
  },
  {
    key: 'vecinos',
    label: '07 / Ref: Hotel Washington / Hacienda / Doña Mary',
    badge: '(Guía)',
    tag: '(REFERENCIAS INMEDIATAS EN EL MAPA)',
    title: '07. Hotel Washington, Hotel Hacienda MTY y Doña Mary Piña',
    desc: 'Referencias exactas de cuadra: Hotel Washington (Salazar y Galeana), Hotel Hacienda Monterrey (Salazar y Zaragoza), La Casa de Doña Mary Piña (Escobedo e Isaac Garza) y parque vecinal Galeana-Carranza.',
    meta: 'CUADRANTE CARLOS SALAZAR · TREVIÑO · ISAAC GARZA',
    x: 332,
    y: 132,
    color: '#1D1B1A',
  },
];

export const PixelMapSection: React.FC<{
  siteContent: SiteContent;
  onCopy: (text: string, toastMsg: string) => void;
}> = React.memo(({ siteContent, onCopy }) => {
  const pois = siteContent.mapPois && siteContent.mapPois.length > 0 ? siteContent.mapPois : MAP_POIS;
  const [activeKey, setActiveKey] = useState<string>(pois[0]?.key || 'dosrdz');
  const poi = pois.find((p) => p.key === activeKey) ?? pois[0];
  const sectionLabel =
    siteContent.sectionsConfig?.find((s) => s.key === 'ubicacion')?.label || '(03 / Ubicación)';

  const coordLines = siteContent.locationCoordinates.split('\n');
  const waLocUrl = `https://wa.me/${siteContent.whatsappRaw}?text=${encodeURIComponent(
    'Hola Dos Rodríguez, quisiera ubicación y horarios de Patio Escobedo'
  )}`;

  return (
    <section id="ubicacion" className="section-block" data-surface="paper">
      <div className="swiss-container">
        <div className="swiss-grid" style={{ marginBottom: '28px' }}>
          <div className="col-aside">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PixelStarSvg color="#E89D3C" size={14} />
              <p className="t-micro">{sectionLabel}</p>
            </div>
            <p className="t-small tnum" style={{ marginTop: '10px', fontWeight: 700 }}>
              {coordLines.map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < coordLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </p>
          </div>

          <div className="col-main">
            <h2 className="t-h2">{siteContent.locationSectionTitle}</h2>
            <p className="t-lead" style={{ marginTop: '10px' }}>
              {siteContent.locationFullAddress}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  onCopy(siteContent.locationFullAddress, '(Dirección copiada al portapapeles)')
                }
              >
                <span>Copiar Dirección</span>
                <PixelIconSvg name="check" />
              </button>
              <a
                href={waLocUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
                style={{ background: 'var(--cream)' }}
              >
                <span>Ubicación por WhatsApp</span>
                <PixelIconSvg name="arrow-right" />
              </a>
              <a
                href={siteContent.locationGoogleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <span>Abrir en Google Maps</span>
                <PixelIconSvg name="arrow-right" />
              </a>
            </div>
          </div>
        </div>

        <div className="map-layout">
          <div className="pixel-map-canvas">
            <div
              style={{
                padding: '10px 14px',
                borderBottom: '2px solid var(--ink)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: 'var(--cream)',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <span className="t-micro tnum">
                PLANO PIXEL · ESCOBEDO · SALAZAR · TREVIÑO · ISAAC GARZA
              </span>
              <span className="t-micro tnum">TOCA UN PIN O REFERENCIA</span>
            </div>

            <div style={{ width: '100%', overflow: 'hidden' }}>
              <svg
                viewBox="0 0 500 320"
                width="100%"
                height="auto"
                shapeRendering="crispEdges"
                role="img"
                aria-label="Mapa pixel art de Dos Rodríguez en Mariano Escobedo 728-Norte, Centro, Monterrey"
              >
                <rect x="0" y="0" width="500" height="320" fill="#B8C0C8" />
                <rect x="42" y="38" width="84" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="138" y="38" width="54" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="204" y="38" width="46" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="262" y="38" width="62" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="336" y="38" width="66" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="414" y="38" width="76" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />

                <rect x="42" y="76" width="84" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="138" y="76" width="54" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="204" y="76" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="262" y="76" width="62" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="336" y="76" width="66" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="414" y="76" width="76" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="142" y="94" width="12" height="10" fill="#8E6CEF" stroke="#1D1B1A" strokeWidth="1" />
                <text x="156" y="102" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  Hotel Washington
                </text>

                <rect x="42" y="124" width="84" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="138" y="124" width="54" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="204" y="124" width="46" height="46" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1.5" />
                <rect x="234" y="144" width="14" height="18" fill="#D4322B" stroke="#1D1B1A" strokeWidth="1.5" />
                <rect x="262" y="124" width="62" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="336" y="124" width="66" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="340" y="128" width="12" height="10" fill="#8E6CEF" stroke="#1D1B1A" strokeWidth="1" />
                <text x="354" y="136" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  Hotel Hacienda
                </text>
                <rect x="414" y="124" width="76" height="46" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <text x="418" y="142" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#8E6CEF">
                  Radical Espacio
                </text>
                <text x="418" y="150" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                  Cultural (Salazar)
                </text>

                <rect x="42" y="186" width="84" height="50" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="138" y="186" width="54" height="50" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="204" y="186" width="18" height="50" fill="#2BA676" stroke="#1D1B1A" strokeWidth="1.5" />
                <rect x="225" y="186" width="25" height="50" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="240" y="218" width="8" height="8" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />
                <text x="205" y="232" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                  Doña Mary Piña
                </text>

                <rect x="262" y="186" width="62" height="50" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="282" y="222" width="12" height="10" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />
                <text x="266" y="218" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  Café Ambr
                </text>

                <rect x="336" y="186" width="66" height="50" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                <rect x="414" y="186" width="76" height="68" fill="#2BA676" stroke="#1D1B1A" strokeWidth="2" />
                <line x1="414" y1="186" x2="490" y2="254" stroke="#1D1B1A" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="490" y1="186" x2="414" y2="254" stroke="#1D1B1A" strokeWidth="1" strokeDasharray="2,2" />
                <rect x="438" y="212" width="28" height="14" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <text x="421" y="246" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#FFFFFF">
                  PLAZA DEL CHORRO
                </text>

                <rect x="42" y="252" width="84" height="36" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="138" y="252" width="54" height="36" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="204" y="252" width="46" height="36" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="262" y="252" width="62" height="36" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="336" y="252" width="66" height="36" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="414" y="262" width="76" height="26" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                <rect x="6" y="38" width="24" height="250" fill="#2BA676" stroke="#1D1B1A" strokeWidth="1.5" />
                <g transform="translate(21, 215) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="7" fontWeight="700" fill="#FFFFFF">
                    ALAMEDA / METRO L2
                  </text>
                </g>

                <rect x="251" y="28" width="10" height="268" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />

                <text x="44" y="35" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  AV. FRANCISCO I. MADERO → CASA DE LA CULTURA NL
                </text>
                <text x="275" y="74" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  JOSÉ MARÍA ARTEAGA
                </text>
                <text x="44" y="122" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  CALLE GRAL. CARLOS SALAZAR OTE.
                </text>
                <text x="44" y="184" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  JERÓNIMO TREVIÑO OTE.
                </text>
                <text x="142" y="250" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  ISAAC GARZA
                </text>
                <text x="44" y="295" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                  SANTIAGO TAPIA OTE.
                </text>

                <g transform="translate(38, 175) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                    AV. BENITO JUÁREZ
                  </text>
                </g>
                <g transform="translate(135, 175) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                    H. GALEANA
                  </text>
                </g>
                <g transform="translate(201, 175) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                    EMILIO CARRANZA
                  </text>
                </g>
                <g transform="translate(259, 112) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="7" fontWeight="700" fill="#1D1B1A">
                    M. ESCOBEDO
                  </text>
                </g>
                <g transform="translate(333, 175) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="700" fill="#1D1B1A">
                    IGNACIO ZARAGOZA
                  </text>
                </g>

                <rect x="264" y="146" width="66" height="14" fill="#D4322B" stroke="#1D1B1A" strokeWidth="1.5" />
                <text x="268" y="156" fontFamily="Inter Tight, sans-serif" fontSize="7.5" fontWeight="700" fill="#FFFFFF">
                  DOS RODRÍGUEZ
                </text>

                {pois.filter((p) => p.key !== 'vecinos').map((p) => (
                  <circle
                    key={p.key}
                    cx={p.x}
                    cy={p.y}
                    r={p.key === 'dosrdz' ? 6 : 5}
                    fill={p.color}
                    stroke="#1D1B1A"
                    strokeWidth={p.key === 'dosrdz' ? 2 : 1.5}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setActiveKey(p.key)}
                  />
                ))}

                <g className="map-pin-anim" transform={`translate(${poi.x - 10}, ${poi.y - 24})`}>
                  <rect x="4" y="0" width="12" height="4" fill="#1D1B1A" />
                  <rect x="0" y="4" width="20" height="10" fill={poi.color} stroke="#1D1B1A" strokeWidth="2" />
                  <rect x="8" y="7" width="4" height="4" fill="#FFFFFF" />
                  <rect x="4" y="14" width="12" height="4" fill="#1D1B1A" />
                  <rect x="8" y="18" width="4" height="4" fill="#1D1B1A" />
                </g>
              </svg>
            </div>
          </div>

          <div className="map-poi-panel">
            <div>
              <span className="t-micro">{poi.tag}</span>
              <h3 className="t-lead" style={{ marginTop: '6px', fontWeight: 700 }}>
                {poi.title}
              </h3>
              <p className="t-small" style={{ marginTop: '8px' }}>
                {poi.desc}
              </p>
              <p
                className="t-micro tnum"
                style={{
                  marginTop: '10px',
                  padding: '6px 8px',
                  border: '1px solid var(--ink)',
                  background: 'var(--paper)',
                }}
              >
                {poi.meta}
              </p>
            </div>

            <div
              className="poi-list"
              role="group"
              aria-label="Seleccionar punto en el mapa"
              style={{ maxHeight: '290px', overflowY: 'auto', paddingRight: '2px' }}
            >
              {pois.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`poi-btn ${activeKey === item.key ? 'active' : ''}`}
                  onClick={() => setActiveKey(item.key)}
                >
                  <span>{item.label}</span>
                  <span>{item.badge}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
