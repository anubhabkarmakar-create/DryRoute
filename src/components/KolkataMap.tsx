import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { PointerEvent, useRef, useState } from 'react';
import {
  ARTERIAL_ROADS,
  ComputedHotspotState,
  DemoScenario,
  EAST_KOLKATA_WETLANDS,
  GeoPoint,
  HOOGHLY_RIVER,
  HOWRAH_BRIDGE,
  latLngToXY,
  MAIDAN_PARK,
  MAP_HEIGHT,
  MAP_LABELS,
  MAP_WIDTH,
  METRO_BLUE_LINE,
  pointsToSvgPath,
  RABINDRA_SAROBAR,
  SALT_LAKE_CANAL,
  VIDYASAGAR_SETU,
} from '../data/kolkataData';

interface KolkataMapProps {
  scenario: DemoScenario;
  originName: string;
  collegeName: string;
  primaryRoute: GeoPoint[];
  altRoute: GeoPoint[];
  hotspots: ComputedHotspotState[];
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  scrubRainfallMm: number;
  scrubLabel: string;
  fullBleed?: boolean;
}

export function KolkataMap({
  scenario,
  originName,
  collegeName,
  primaryRoute,
  altRoute,
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
  scrubRainfallMm,
  scrubLabel,
  fullBleed = false,
}: KolkataMapProps) {
  const [zoom, setZoom] = useState(1.06);
  const [pan, setPan] = useState({ x: 85, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const [showHotspots, setShowHotspots] = useState(true);
  const [showRainCells, setShowRainCells] = useState(true);
  const [showAltRoute, setShowAltRoute] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  const selectedHotspot = hotspots.find((h) => h.id === selectedHotspotId) ?? null;

  const rainScale = Math.min(1.2, Math.max(0.2, scrubRainfallMm / 38));

  const originXY = latLngToXY(primaryRoute[0].lat, primaryRoute[0].lng);
  const destXY = latLngToXY(
    primaryRoute[primaryRoute.length - 1].lat,
    primaryRoute[primaryRoute.length - 1].lng
  );

  const handlePointerDown = (e: PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest?.('[data-interactive="true"]')) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    setPan({
      x: Math.max(-260, Math.min(280, dragStart.current.panX + dx)),
      y: Math.max(-220, Math.min(220, dragStart.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStart.current = null;
  };

  const handleReset = () => {
    setZoom(fullBleed ? 1.06 : 1);
    setPan({ x: fullBleed ? 85 : 0, y: 0 });
  };

  const riverPath = pointsToSvgPath(HOOGHLY_RIVER);
  const wetlandsPath = `${pointsToSvgPath(EAST_KOLKATA_WETLANDS)} Z`;
  const maidanPath = `${pointsToSvgPath(MAIDAN_PARK)} Z`;
  const sarobarPath = `${pointsToSvgPath(RABINDRA_SAROBAR)} Z`;
  const canalPath = pointsToSvgPath(SALT_LAKE_CANAL);
  const metroPath = pointsToSvgPath(METRO_BLUE_LINE);
  const primaryPath = pointsToSvgPath(primaryRoute);
  const altPath = pointsToSvgPath(altRoute);

  return (
    <div
      className={`relative overflow-hidden bg-[#0B0B0D] ${
        fullBleed
          ? 'h-full w-full'
          : 'rounded-md border border-[#27272A]'
      }`}
    >
      {/* Full-bleed SVG Graphite-Black Map Canvas */}
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        className={`h-full w-full select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={`Interactive graphite-black Kolkata map showing route from ${originName} to ${collegeName}`}
      >
        <defs>
          {/* Subtle geospatial tile grid */}
          <pattern
            id="graphiteTileGrid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="#1C1C20"
              strokeWidth="0.9"
            />
          </pattern>

          <pattern
            id="graphiteMicroGrid"
            width="15"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 15 0 L 0 0 0 15"
              fill="none"
              stroke="#141417"
              strokeWidth="0.5"
            />
          </pattern>

          {/* Restrained precipitation overlays (zero neon) */}
          <radialGradient id="precipSevere" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="precipLight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.14" />
            <stop offset="55%" stopColor="#52525B" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </radialGradient>

          <filter id="cyanThinGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base Graphite-Black Map Tiles */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#09090B" />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#graphiteMicroGrid)" />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#graphiteTileGrid)" />

        <g
          transform={`translate(${MAP_WIDTH / 2 + pan.x}, ${
            MAP_HEIGHT / 2 + pan.y
          }) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
          style={{
            transition: isDragging
              ? 'none'
              : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Urban Landmass (East of Hooghly) */}
          <path
            d="M 390 0 L 900 0 L 900 720 L 0 720 L 0 430 Q 170 390 250 320 Q 330 230 390 0 Z"
            fill="#121215"
            fillOpacity="0.72"
          />

          {/* East Kolkata Wetlands (neutral matte dark tone) */}
          <path
            d={wetlandsPath}
            fill="#16161A"
            stroke="#27272A"
            strokeWidth="1"
            strokeDasharray="3 4"
          />

          {/* Maidan Zone */}
          <path
            d={maidanPath}
            fill="#17171B"
            stroke="#2D2D32"
            strokeWidth="0.9"
          />

          {/* Rabindra Sarobar */}
          <path
            d={sarobarPath}
            fill="#1E1E22"
            stroke="#323238"
            strokeWidth="0.8"
          />

          {/* Salt Lake Canal */}
          <path
            d={canalPath}
            fill="none"
            stroke="#1C1C20"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* Hooghly River (graphite slate channel, zero blue) */}
          <path
            d={riverPath}
            fill="none"
            stroke="#060608"
            strokeWidth="44"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={riverPath}
            fill="none"
            stroke="#1B1B1F"
            strokeWidth="36"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={riverPath}
            fill="none"
            stroke="#2C2C32"
            strokeWidth="0.8"
            strokeDasharray="6 10"
            strokeLinecap="round"
          />

          {/* Major & Minor Arterial Roads */}
          {ARTERIAL_ROADS.map((road) => (
            <path
              key={road.name}
              d={pointsToSvgPath(road.points)}
              fill="none"
              stroke={road.weight === 'major' ? '#323238' : '#242429'}
              strokeWidth={road.weight === 'major' ? 2.2 : 1.2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {/* Metro Line 1 Reference */}
          <path
            d={metroPath}
            fill="none"
            stroke="#52525B"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            strokeLinecap="round"
          />

          {/* Iconic Bridges */}
          <path
            d={pointsToSvgPath(HOWRAH_BRIDGE)}
            fill="none"
            stroke="#71717A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d={pointsToSvgPath(VIDYASAGAR_SETU)}
            fill="none"
            stroke="#71717A"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Dynamic Simulated Precipitation Overlay */}
          {showRainCells &&
            scenario.rainCells.map((cell, idx) => {
              const { x, y } = latLngToXY(cell.lat, cell.lng);
              const radiusPx = cell.radiusKm * 42 * (0.72 + rainScale * 0.45);
              const isHeavy = cell.intensity * rainScale >= 0.56;
              return (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r={radiusPx}
                  fill={isHeavy ? 'url(#precipSevere)' : 'url(#precipLight)'}
                  style={{
                    opacity: Math.min(0.9, 0.24 + rainScale * 0.65),
                    transition: 'opacity 300ms ease, r 300ms ease',
                  }}
                />
              );
            })}

          {/* Alternative Corridor */}
          {showAltRoute && (
            <path
              d={altPath}
              fill="none"
              stroke="#71717A"
              strokeWidth="1.8"
              strokeOpacity="0.82"
              strokeDasharray="5 5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Thin Luminous Cyan Primary Route Path */}
          <path
            d={primaryPath}
            fill="none"
            stroke="#22D3EE"
            strokeOpacity="0.24"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={primaryPath}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#cyanThinGlow)"
          />
          <path
            d={primaryPath}
            fill="none"
            stroke="#F4F4F5"
            strokeOpacity="0.82"
            strokeWidth="1"
            strokeDasharray="5 16"
            strokeLinecap="round"
            className="route-flow-line"
          />

          {/* Neighborhood Labels */}
          {showLabels &&
            MAP_LABELS.map((lbl) => {
              const { x, y } = latLngToXY(lbl.lat, lbl.lng);
              return (
                <text
                  key={lbl.name}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  className="pointer-events-none font-sans"
                  fill={
                    lbl.name === 'Hooghly River'
                      ? '#52525B'
                      : lbl.subtle
                      ? '#52525B'
                      : '#A1A1AA'
                  }
                  fontSize={lbl.name === 'Hooghly River' ? '10' : '8.5'}
                  fontStyle={lbl.name === 'Hooghly River' ? 'italic' : 'normal'}
                  fontWeight={lbl.subtle ? '500' : '600'}
                  letterSpacing={lbl.name === 'Hooghly River' ? '0.08em' : '0.16em'}
                >
                  {lbl.name}
                </text>
              );
            })}

          {/* Waterlogging Hotspot Nodes */}
          {showHotspots &&
            hotspots.map((h) => {
              const { x, y } = latLngToXY(h.lat, h.lng);
              const isSelected = selectedHotspotId === h.id;
              const color =
                h.severity === 'high'
                  ? '#EF4444'
                  : h.severity === 'moderate'
                  ? '#F59E0B'
                  : '#71717A';
              const radius = h.onPrimaryRoute
                ? h.severity === 'high'
                  ? 7.5
                  : 6.2
                : 4.8;

              return (
                <g
                  key={h.id}
                  data-interactive="true"
                  role="button"
                  tabIndex={0}
                  aria-label={`${h.name}: ${h.severity} risk, ${h.depthCm} cm simulated pooling`}
                  onClick={() => onSelectHotspot(isSelected ? null : h.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectHotspot(isSelected ? null : h.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {(h.onPrimaryRoute || isSelected) && (
                    <circle
                      cx={x}
                      cy={y}
                      r={radius + (isSelected ? 7 : 4.2)}
                      fill={color}
                      fillOpacity={isSelected ? 0.18 : 0.08}
                      stroke={color}
                      strokeWidth={isSelected ? 1.4 : 0.8}
                      strokeOpacity={isSelected ? 0.9 : 0.5}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={radius}
                    fill="#09090B"
                    stroke={color}
                    strokeWidth={2}
                  />
                  <circle cx={x} cy={y} r={radius * 0.42} fill={color} />
                </g>
              );
            })}

          {/* Origin Waypoint */}
          <g className="pointer-events-none">
            <circle cx={originXY.x} cy={originXY.y} r="10" fill="#22D3EE" fillOpacity="0.14" />
            <circle cx={originXY.x} cy={originXY.y} r="5.5" fill="#09090B" stroke="#22D3EE" strokeWidth="2.2" />
            <circle cx={originXY.x} cy={originXY.y} r="2" fill="#22D3EE" />
            <g transform={`translate(${originXY.x + 11}, ${originXY.y - 10})`}>
              <rect
                x="0"
                y="0"
                width={Math.max(72, originName.length * 6.3 + 14)}
                height="20"
                rx="3"
                fill="#09090B"
                fillOpacity="0.92"
                stroke="#27272A"
                strokeWidth="1"
              />
              <text
                x="7"
                y="13.5"
                fill="#F4F4F5"
                fontSize="9.5"
                fontWeight="500"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {originName}
              </text>
            </g>
          </g>

          {/* Destination Waypoint */}
          <g className="pointer-events-none">
            <circle cx={destXY.x} cy={destXY.y} r="11" fill="#22D3EE" fillOpacity="0.16" />
            <circle cx={destXY.x} cy={destXY.y} r="6" fill="#22D3EE" stroke="#09090B" strokeWidth="2" />
            <g transform={`translate(${destXY.x + 11}, ${destXY.y + 4})`}>
              <rect
                x="0"
                y="0"
                width={Math.max(78, collegeName.length * 6.3 + 14)}
                height="20"
                rx="3"
                fill="#09090B"
                fillOpacity="0.92"
                stroke="#22D3EE"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
              <text
                x="7"
                y="13.5"
                fill="#F4F4F5"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {collegeName}
              </text>
            </g>
          </g>
        </g>
      </svg>

      {/* Top-Right Floating Map Controls (Layer toggles + Zoom) */}
      <div className="pointer-events-auto absolute right-4 top-4 z-10 flex flex-col items-end gap-2">
        <div className="panel-float flex items-center gap-0.5 rounded p-1">
          {[
            { label: 'Hotspots', active: showHotspots, toggle: () => setShowHotspots((v) => !v) },
            { label: 'Rain', active: showRainCells, toggle: () => setShowRainCells((v) => !v) },
            { label: 'Alt', active: showAltRoute, toggle: () => setShowAltRoute((v) => !v) },
            { label: 'Labels', active: showLabels, toggle: () => setShowLabels((v) => !v) },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={btn.toggle}
              className={`rounded-sm px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                btn.active
                  ? 'bg-[#27272A] text-[#F4F4F5]'
                  : 'text-[#71717A] hover:text-[#A1A1AA]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="panel-float flex flex-col overflow-hidden rounded">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.3, Math.round((z + 0.25) * 100) / 100))}
            aria-label="Zoom in map"
            className="flex h-8 w-8 items-center justify-center border-b border-[#27272A] text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#F4F4F5]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Math.round((z - 0.25) * 100) / 100))}
            aria-label="Zoom out map"
            className="flex h-8 w-8 items-center justify-center border-b border-[#27272A] text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#F4F4F5]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset map view"
            className="flex h-8 w-8 items-center justify-center text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#F4F4F5]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>

        {/* Compact inline map status readout */}
        <div className="panel-float hidden rounded px-2.5 py-1 font-mono text-[10px] text-[#A1A1AA] tabular-nums sm:block">
          {scrubLabel} · {scrubRainfallMm} mm/hr · Simulated
        </div>
      </div>

      {/* Subtle Floating Map Legend (top-right / below controls on large, bottom-right on dock) */}
      <div className="panel-float pointer-events-none absolute right-4 bottom-4 z-10 hidden items-center gap-4 rounded px-3 py-1.5 text-[11px] text-[#A1A1AA] xl:flex">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
          High
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          Moderate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#71717A]" />
          Low
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-[2px] w-3.5 bg-[#22D3EE]" />
          Route
        </span>
      </div>

      {/* Selected Hotspot Floating Card */}
      {selectedHotspot && (
        <div className="panel-float-elevated absolute right-4 top-[190px] z-20 w-[290px] rounded-md p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p
                className={`font-mono text-[11px] font-medium ${
                  selectedHotspot.severity === 'high'
                    ? 'text-[#EF4444]'
                    : selectedHotspot.severity === 'moderate'
                    ? 'text-[#F59E0B]'
                    : 'text-[#A1A1AA]'
                }`}
              >
                {selectedHotspot.severity.toUpperCase()} · {selectedHotspot.depthCm} cm est.
              </p>
              <h4 className="mt-0.5 font-display text-sm font-semibold text-[#F4F4F5]">
                {selectedHotspot.name}
              </h4>
              <p className="text-[11px] text-[#A1A1AA]">
                {selectedHotspot.corridor}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectHotspot(null)}
              aria-label="Close hotspot details"
              className="rounded p-1 text-[#71717A] transition-colors hover:bg-[#27272A] hover:text-[#F4F4F5]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2.5 text-xs leading-relaxed text-[#D4D4D8]">
            {selectedHotspot.typicalCause}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-[#27272A] pt-2 text-[11px] text-[#A1A1AA]">
            <span>Drain: ~{selectedHotspot.drainageClearMinutes} min</span>
            {selectedHotspot.onPrimaryRoute && (
              <span className="font-medium text-[#22D3EE]">On route</span>
            )}
          </div>
          <p className="mt-2 text-[11px] text-[#22D3EE]/90">{selectedHotspot.advice}</p>
        </div>
      )}
    </div>
  );
}
