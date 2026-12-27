import { ArrowRight, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  analyseJourney,
  DEMO_SCENARIOS,
  HotspotSeverity,
  JourneyRequest,
  RecommendationType,
} from '../data/kolkataData';

const HOTSPOTS_BANNER = '/src/assets/images/kolkata_tram_color_graded_1798367360234.jpg';

const FIELD_REFERENCES = [
  {
    src: '/src/assets/images/kolkata_victoria_color_graded_1798367358981.jpg',
    alt: 'Victoria Memorial reflected in monsoon rainwater puddles',
    hotspotId: 'camac',
    title: 'Camac St / Maidan Basin',
    caption: 'Moderate shallow pooling · clears rapidly',
  },
  {
    src: '/src/assets/images/kolkata_park_st_color_graded_1798367360060.jpg',
    alt: 'Commuters crossing rain-slicked Park Street at night',
    hotspotId: 'park_circus',
    title: 'Park St – Park Circus',
    caption: 'Junction backlog during squall hours',
  },
  {
    src: '/src/assets/images/kolkata_princep_color_graded_1798367358663.jpg',
    alt: 'Prinsep Ghat and Vidyasagar Setu in monsoon fog',
    hotspotId: 'behala',
    title: 'Riverfront & DH Rd South',
    caption: 'High-tide runoff lag affects south corridors',
  },
];

interface HotspotsExplorerProps {
  journey: JourneyRequest;
  onScenarioChange: (scenarioId: RecommendationType) => void;
  onInspectOnMap: (hotspotId: string) => void;
}

export function HotspotsExplorer({
  journey,
  onScenarioChange,
  onInspectOnMap,
}: HotspotsExplorerProps) {
  const [query, setQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | HotspotSeverity>('all');
  const [bannerError, setBannerError] = useState(false);

  const analysis = useMemo(() => analyseJourney(journey), [journey]);
  const scenario = DEMO_SCENARIOS[journey.scenarioId];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return analysis.allHotspots
      .filter((h) => (severityFilter === 'all' ? true : h.severity === severityFilter))
      .filter(
        (h) =>
          !q ||
          h.name.toLowerCase().includes(q) ||
          h.area.toLowerCase().includes(q) ||
          h.corridor.toLowerCase().includes(q)
      )
      .sort((a, b) => b.depthCm - a.depthCm);
  }, [analysis.allHotspots, query, severityFilter]);

  return (
    <div className="view-enter bg-[#09090B]">
      {/* Atmospheric Tramway Header Banner */}
      <section className="relative overflow-hidden border-b border-[#27272A] bg-[#09090B]">
        {!bannerError ? (
          <img
            src={HOTSPOTS_BANNER}
            alt="Heritage Kolkata tram moving through monsoon rain on glistening wet tracks"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="cinema-photo absolute inset-0 h-full w-full object-cover object-center opacity-60"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-[#111113]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/82 to-[#09090B]/40"
        />

        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-4 px-4 py-12 sm:px-6 md:flex-row md:items-end lg:px-10 lg:py-14">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#22D3EE]">
              Hotspot Directory
              <span aria-hidden="true" className="mx-2 text-[#52525B]">
                /
              </span>
              <span className="text-[#A1A1AA]">Simulated data</span>
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F5] sm:text-4xl">
              Kolkata waterlogging reference
            </h1>
            <p className="mt-2 text-sm text-[#A1A1AA]">
              Simulated pooling estimates under{' '}
              <span className="text-[#F4F4F5]">{scenario.label}</span> (
              {analysis.departureRainfallMm} mm/hr at departure).
            </p>
          </div>

          <div className="flex items-center gap-1 rounded border border-[#27272A] bg-[#09090B]/85 p-1 backdrop-blur-md">
            {(['GO', 'WAIT', 'RESCHEDULE'] as RecommendationType[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onScenarioChange(id)}
                className={`rounded-xs px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  journey.scenarioId === id
                    ? id === 'GO'
                      ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                      : id === 'WAIT'
                      ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                      : 'bg-[#EF4444]/15 text-[#EF4444]'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        {/* Filters Toolbar */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area, crossing, or corridor..."
              className="w-full rounded border border-[#27272A] bg-[#18181B] py-2 pl-9 pr-3.5 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:border-[#22D3EE] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded border border-[#27272A] bg-[#18181B] p-1">
            {(['all', 'high', 'moderate', 'low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSeverityFilter(lvl)}
                className={`rounded-xs px-3 py-1 text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                  severityFilter === lvl
                    ? 'bg-[#27272A] text-[#F4F4F5]'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Data Table */}
        <div className="panel-surface mt-6 overflow-hidden rounded-md">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-[#27272A] bg-[#111113] text-xs font-medium text-[#71717A]">
                <tr>
                  <th className="px-5 py-3">Hotspot &amp; Corridor</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Profile</th>
                  <th className="px-4 py-3 text-right">Est. Depth</th>
                  <th className="px-4 py-3 text-right">Drain Time</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-5 py-3 text-right">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#71717A]">
                      No hotspots match your current filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((h) => {
                    const sevClass =
                      h.severity === 'high'
                        ? 'text-[#EF4444]'
                        : h.severity === 'moderate'
                        ? 'text-[#F59E0B]'
                        : 'text-[#A1A1AA]';

                    return (
                      <tr
                        key={h.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-[#F4F4F5]">{h.name}</p>
                          <p className="text-xs text-[#71717A]">{h.corridor}</p>
                        </td>
                        <td className="px-4 py-3.5 text-[#A1A1AA]">{h.area}</td>
                        <td className="px-4 py-3.5 text-xs text-[#71717A]">
                          {h.elevationProfile}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[#F4F4F5] tabular-nums">
                          {h.depthCm} cm
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-[#A1A1AA] tabular-nums">
                          ~{h.drainageClearMinutes}m
                        </td>
                        <td className={`px-4 py-3.5 font-mono text-xs font-medium uppercase ${sevClass}`}>
                          {h.severity}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onInspectOnMap(h.id)}
                            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#22D3EE] transition-colors hover:text-[#F4F4F5]"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Visual Corridor Reference Strip */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {FIELD_REFERENCES.map((ref) => (
            <button
              key={ref.hotspotId}
              type="button"
              onClick={() => onInspectOnMap(ref.hotspotId)}
              className="group relative aspect-[4/3] overflow-hidden rounded-md border border-[#27272A] bg-[#18181B] text-left transition-colors hover:border-[#22D3EE]/50"
            >
              <img
                src={ref.src}
                alt={ref.alt}
                referrerPolicy="no-referrer"
                className="cinema-photo h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4">
                <div>
                  <p className="font-display text-sm font-semibold text-[#F4F4F5]">
                    {ref.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">{ref.caption}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#22D3EE] transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>

        <p className="mt-6 text-xs text-[#71717A]">
          All depths and drainage clearance windows above are simulated prototype
          figures for academic demonstration.
        </p>
      </div>
    </div>
  );
}
