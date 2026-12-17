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
    desc: 'Restaurante independiente de burgers de Top Sirloin recién molida ubicado dentro de Patio Escobedo (Mariano Escobedo 728-Norte, acera poniente entre Gral. Carlos Salazar y Jerónimo Treviño).',
    meta: 'ESCOBEDO 728-NTE (ENTRE SALAZAR Y TREVIÑO) · TEL/WA: +52 81 3128 3197',
    x: 240,
    y: 166,
    color: '#D4322B',
  },
  {
    key: 'chorro',
    label: '02 / Plaza del Chorro & Mercado Del Chorro',
    badge: '(Cultura)',
    tag: '(ESPACIO CULTURAL & MERCADITO · 4 MIN A PIE)',
    title: '02. Plaza del Chorro & Mercado Del Chorro',
    desc: 'Plaza histórica del Centro delimitada por Jerónimo Treviño (norte), Isaac Garza (sur), Arista/Zuazua (poniente) y Dr. José Ma. Coss (oriente). Sede del Mercado Del Chorro.',
    meta: 'TREVIÑO · ISAAC GARZA · ARISTA · DR. COSS',
    x: 408,
    y: 220,
    color: '#2BA676',
  },
  {
    key: 'ambr',
    label: '03 / Café Ambr (Isaac Garza 735-Ote)',
    badge: '(Café)',
    tag: '(CAFÉ DE ESPECIALIDAD · ISAAC GARZA OTE.)',
    title: '03. Café Ambr (Isaac Garza 735-Ote)',
    desc: 'Cafetería independiente y galería sobre Isaac Garza #735-Ote, entre Zaragoza y Zuazua / cerca de Dr. Coss, a unos pasos de la Plaza del Chorro.',
    meta: 'ISAAC GARZA 735-OTE · ENTRE ZUAZUA Y DR. COSS',
    x: 378,
    y: 246,
    color: '#E89D3C',
  },
  {
    key: 'radical',
    label: '04 / Radical Espacio Cultural (Salazar 1345)',
    badge: '(Galería)',
    tag: '(GALERÍA & ESCENA INDEPENDIENTE · CORREDOR SALAZAR OTE.)',
    title: '04. Radical Espacio Cultural',
    desc: 'Espacio autogestivo de arte contemporáneo, talleres y fotografía sobre Calle Gral. Carlos Salazar Ote. #1345, siguiendo hacia el oriente rumbo a Félix U. Gómez.',
    meta: 'GRAL. CARLOS SALAZAR OTE. 1345 · RUMBO A FÉLIX U. GÓMEZ',
    x: 468,
    y: 138,
    color: '#8E6CEF',
  },
  {
    key: 'casacultura',
    label: '05 / Casa de la Cultura NL (Av. Colón 400)',
    badge: '(Arte)',
    tag: '(RECINTO CULTURAL CONARTE · AV. COLÓN)',
    title: '05. Casa de la Cultura de Nuevo León (CONARTE)',
    desc: 'Antigua Estación del Golfo convertida en centro cultural, cineclub y museo en Av. Cristóbal Colón #400 Ote., justo entre Emilio Carranza y Mariano Escobedo.',
    meta: 'AV. CRISTÓBAL COLÓN 400 OTE · ENTRE CARRANZA Y ESCOBEDO',
    x: 223,
    y: 22,
    color: '#2370E8',
  },
  {
    key: 'alameda',
    label: '06 / Alameda Monterrey & Metro L2',
    badge: '(Parque)',
    tag: '(PARQUE HISTÓRICO & METRO L2 · PINO SUÁREZ)',
    title: '06. Alameda Mariano Escobedo & Metro Alameda',
    desc: 'Parque emblemático del Centro rodeado por Pino Suárez (oriente), Aramberri (norte), Washington (sur) y Villagrán (poniente), al suroeste del cuadrante con acceso directo a Metro L2.',
    meta: 'AV. PINO SUÁREZ · ARAMBERRI Y WASHINGTON · METRO L2',
    x: 26,
    y: 282,
    color: '#2BA676',
  },
  {
    key: 'washington',
    label: '07 / Ref: Hotel Washington (Galeana 803)',
    badge: '(Guía)',
    tag: '(REFERENCIA DE CUADRA · GALEANA Y SALAZAR)',
    title: '07. Hotel Washington (Galeana #803 Nte)',
    desc: 'Punto de referencia en la esquina de H. Galeana Nte. #803 y Gral. Carlos Salazar (cuadra 800, hacia Arteaga), dos cuadras al poniente de Escobedo.',
    meta: 'HERMENEGILDO GALEANA NTE 803 · ESQ. CARLOS SALAZAR',
    x: 144,
    y: 124,
    color: '#1D1B1A',
  },
  {
    key: 'hacienda',
    label: '08 / Ref: Hotel Hacienda MTY (Salazar 620)',
    badge: '(Guía)',
    tag: '(REFERENCIA DE CUADRA · SALAZAR OTE.)',
    title: '08. Hotel Hacienda Monterrey (Salazar #620 Ote)',
    desc: 'Referencia sobre Gral. Carlos Salazar Ote. #620, entre Ignacio Zaragoza y Juan Zuazua, siguiendo dos cuadras hacia el oriente desde Patio Escobedo.',
    meta: 'GRAL. CARLOS SALAZAR OTE 620 · ENTRE ZARAGOZA Y ZUAZUA',
    x: 338,
    y: 134,
    color: '#1D1B1A',
  },
  {
    key: 'marypina',
    label: '09 / Ref: La Casa de Doña Mary Piña (Escobedo 625)',
    badge: '(Guía)',
    tag: '(REFERENCIA DE CUADRA · ESCOBEDO Y TREVIÑO)',
    title: '09. La Casa de Doña Mary Piña (Escobedo #625)',
    desc: 'Referencia vecina sobre Av. Mariano Escobedo #625 Nte (acera oriente), una cuadra al sur entre Jerónimo Treviño e Isaac Garza.',
    meta: 'AV. MARIANO ESCOBEDO 625 NTE · ENTRE TREVIÑO E ISAAC GARZA',
    x: 262,
    y: 216,
    color: '#E89D3C',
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
                PLANO PIXEL · COLÓN → SALAZAR → TREVIÑO → ISAAC GARZA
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
                {/* Fondo vial */}
                <rect x="0" y="0" width="500" height="320" fill="#B8C0C8" />

                {/* Manzanas Fila 1: Colón (y=32) a Madero (y=56) */}
                <rect x="38" y="32" width="46" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="32" width="42" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="32" width="44" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="200" y="32" width="46" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="258" y="32" width="46" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="314" y="32" width="50" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="374" y="32" width="58" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="442" y="32" width="48" height="24" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />

                {/* Casa de la Cultura NL (Av. Colón #400 Ote, entre Carranza y Escobedo, lado norte) */}
                <rect x="200" y="4" width="46" height="17" fill="#2370E8" stroke="#1D1B1A" strokeWidth="1.5" />
                <text x="203" y="15" fontFamily="Inter Tight, sans-serif" fontSize="5.5" fontWeight="800" fill="#FFFFFF">
                  CASA CULTURA
                </text>

                {/* Manzanas Fila 2: Madero (y=66) a Arteaga (y=94) */}
                <rect x="38" y="66" width="46" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="66" width="42" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="66" width="44" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="200" y="66" width="46" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="258" y="66" width="46" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="314" y="66" width="50" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="374" y="66" width="58" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="442" y="66" width="48" height="28" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Manzanas Fila 3: Arteaga (y=104) a Carlos Salazar (y=136) */}
                <rect x="38" y="104" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="104" width="42" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="104" width="44" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="200" y="104" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="258" y="104" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="314" y="104" width="50" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="374" y="104" width="58" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="442" y="104" width="48" height="32" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />

                {/* Hotel Washington (Galeana #803 Nte esq. Carlos Salazar) */}
                <rect x="146" y="118" width="12" height="16" fill="#1D1B1A" stroke="#1D1B1A" strokeWidth="1" />
                <text x="148" y="115" fontFamily="Inter Tight, sans-serif" fontSize="5.5" fontWeight="700" fill="#1D1B1A">
                  H. Washington
                </text>

                {/* Hotel Hacienda MTY (Carlos Salazar #620 Ote, entre Zaragoza y Zuazua) */}
                <rect x="328" y="124" width="20" height="12" fill="#1D1B1A" stroke="#1D1B1A" strokeWidth="1" />
                <text x="316" y="120" fontFamily="Inter Tight, sans-serif" fontSize="5.5" fontWeight="700" fill="#1D1B1A">
                  H. Hacienda
                </text>

                {/* Manzanas Fila 4: Carlos Salazar (y=146) a Jerónimo Treviño (y=188) — Cuadra 700 */}
                <rect x="38" y="146" width="46" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="146" width="42" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="146" width="44" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                {/* Manzana Carranza–Escobedo donde está Dos Rodríguez (#728 Nte acera poniente) */}
                <rect x="200" y="146" width="46" height="42" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1.5" />
                <rect x="230" y="158" width="15" height="18" fill="#D4322B" stroke="#1D1B1A" strokeWidth="1.5" />
                <rect x="258" y="146" width="46" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="314" y="146" width="50" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="374" y="146" width="58" height="42" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                {/* Corredor Radical Espacio Cultural (Carlos Salazar #1345 Ote hacia Félix U. Gómez) */}
                <rect x="442" y="146" width="48" height="42" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <text x="445" y="159" fontFamily="Inter Tight, sans-serif" fontSize="5.8" fontWeight="800" fill="#8E6CEF">
                  Radical
                </text>
                <text x="445" y="167" fontFamily="Inter Tight, sans-serif" fontSize="5.2" fontWeight="700" fill="#1D1B1A">
                  Salazar 1345 →
                </text>

                {/* Manzanas Fila 5: Jerónimo Treviño (y=198) a Isaac Garza (y=244) — Cuadra 600 */}
                <rect x="38" y="198" width="46" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="198" width="42" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="198" width="44" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="200" y="198" width="46" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Manzana Escobedo–Zaragoza: La Casa de Doña Mary Piña (Escobedo #625 acera oriente) */}
                <rect x="258" y="198" width="46" height="46" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="258" y="210" width="10" height="12" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />
                <text x="260" y="232" fontFamily="Inter Tight, sans-serif" fontSize="5.5" fontWeight="700" fill="#1D1B1A">
                  Doña Mary Piña
                </text>

                <rect x="314" y="198" width="50" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Plaza del Chorro (entre Treviño, Isaac Garza, Arista/Zuazua y Dr. Coss) */}
                <rect x="374" y="198" width="58" height="46" fill="#2BA676" stroke="#1D1B1A" strokeWidth="2" />
                <line x1="374" y1="198" x2="432" y2="244" stroke="#1D1B1A" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="432" y1="198" x2="374" y2="244" stroke="#1D1B1A" strokeWidth="1" strokeDasharray="2,2" />
                <rect x="392" y="214" width="22" height="12" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <text x="377" y="241" fontFamily="Inter Tight, sans-serif" fontSize="5.5" fontWeight="800" fill="#FFFFFF">
                  PLAZA CHORRO
                </text>

                <rect x="442" y="198" width="48" height="46" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Manzanas Fila 6: Isaac Garza (y=254) a Santiago Tapia (y=286) */}
                <rect x="38" y="254" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="94" y="254" width="42" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="146" y="254" width="44" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="200" y="254" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="258" y="254" width="46" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="314" y="254" width="50" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Café Ambr (Isaac Garza #735 Ote, entre Zaragoza/Zuazua y Dr. Coss) */}
                <rect x="374" y="254" width="58" height="32" fill="#EFECE4" stroke="#1D1B1A" strokeWidth="1" />
                <rect x="374" y="254" width="12" height="10" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />
                <text x="388" y="262" fontFamily="Inter Tight, sans-serif" fontSize="5.8" fontWeight="800" fill="#1D1B1A">
                  Café Ambr #735
                </text>

                <rect x="442" y="254" width="48" height="32" fill="#FFFFFF" stroke="#1D1B1A" strokeWidth="1" />

                {/* Zona Sur-Oeste: Alameda Monterrey & Metro L2 (Pino Suárez · Aramberri–Washington) */}
                <rect x="6" y="254" width="28" height="58" fill="#2BA676" stroke="#1D1B1A" strokeWidth="1.5" />
                <text x="8" y="302" fontFamily="Inter Tight, sans-serif" fontSize="5" fontWeight="800" fill="#FFFFFF">
                  ALAMEDA
                </text>
                <text x="8" y="309" fontFamily="Inter Tight, sans-serif" fontSize="4.8" fontWeight="700" fill="#FFF7CC">
                  METRO L2 ↓
                </text>

                {/* Eje Principal Highlight: Av. Mariano Escobedo */}
                <rect x="246" y="22" width="12" height="278" fill="#E89D3C" stroke="#1D1B1A" strokeWidth="1" />

                {/* Etiquetas de Calles Horizontales (Norte → Sur exacto) */}
                <text x="40" y="29" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="800" fill="#1D1B1A">
                  AV. CRISTÓBAL COLÓN
                </text>
                <text x="40" y="63" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                  AV. FRANCISCO I. MADERO
                </text>
                <text x="40" y="101" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                  JOSÉ MARÍA ARTEAGA
                </text>
                <text x="40" y="143" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="800" fill="#1D1B1A">
                  CALLE GRAL. CARLOS SALAZAR OTE.
                </text>
                <text x="40" y="195" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="800" fill="#1D1B1A">
                  GRAL. JERÓNIMO TREVIÑO OTE.
                </text>
                <text x="40" y="251" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="800" fill="#1D1B1A">
                  ISAAC GARZA OTE.
                </text>
                <text x="40" y="293" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                  SANTIAGO TAPIA OTE. → ALAMEDA (ARAMBERRI–WASHINGTON)
                </text>

                {/* Etiquetas de Calles Verticales (Oeste → Este exacto) */}
                <g transform="translate(35, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    AV. PINO SUÁREZ
                  </text>
                </g>
                <g transform="translate(91, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    AV. BENITO JUÁREZ
                  </text>
                </g>
                <g transform="translate(143, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    H. GALEANA
                  </text>
                </g>
                <g transform="translate(197, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    EMILIO CARRANZA
                  </text>
                </g>
                <g transform="translate(254, 118) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6.5" fontWeight="800" fill="#1D1B1A">
                    M. ESCOBEDO
                  </text>
                </g>
                <g transform="translate(311, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    IGNACIO ZARAGOZA
                  </text>
                </g>
                <g transform="translate(371, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    JUAN ZUAZUA
                  </text>
                </g>
                <g transform="translate(439, 184) rotate(-90)">
                  <text x="0" y="0" fontFamily="Inter Tight, sans-serif" fontSize="6" fontWeight="700" fill="#1D1B1A">
                    DR. JOSÉ MA. COSS
                  </text>
                </g>

                {/* Etiqueta fija Dos Rodríguez sobre Escobedo #728 */}
                <rect x="174" y="159" width="60" height="13" fill="#D4322B" stroke="#1D1B1A" strokeWidth="1.5" />
                <text x="177" y="168" fontFamily="Inter Tight, sans-serif" fontSize="6.2" fontWeight="800" fill="#FFFFFF">
                  DOS RODRÍGUEZ
                </text>

                {/* Todos los puntos clicables en su ubicación real */}
                {pois.map((p) => {
                  const isActive = p.key === poi.key;
                  return (
                    <g
                      key={p.key}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveKey(p.key)}
                    >
                      <circle cx={p.x} cy={p.y} r={11} fill="transparent" />
                      {isActive && (
                        <rect
                          x={p.x - 9}
                          y={p.y - 9}
                          width={18}
                          height={18}
                          fill="none"
                          stroke={p.color}
                          strokeWidth="2"
                        />
                      )}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={p.key === 'dosrdz' ? 6 : 5}
                        fill={p.color}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={p.key === 'dosrdz' ? 6 : 5}
                        fill="none"
                        stroke="#1D1B1A"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}

                {/* Pin pixel art posicionado en <g> externo y animado en <g> interno para no sobreescribir translate() */}
                <g transform={`translate(${poi.x - 10}, ${poi.y - 25})`}>
                  <g className="map-pin-anim">
                    <rect x="4" y="0" width="12" height="4" fill="#1D1B1A" />
                    <rect x="0" y="4" width="20" height="10" fill={poi.color} stroke="#1D1B1A" strokeWidth="2" />
                    <rect x="8" y="7" width="4" height="4" fill="#FFFFFF" />
                    <rect x="4" y="14" width="12" height="4" fill="#1D1B1A" />
                    <rect x="8" y="18" width="4" height="5" fill="#1D1B1A" />
                  </g>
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
