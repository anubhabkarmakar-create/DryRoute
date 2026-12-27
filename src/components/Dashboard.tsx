import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Navigation,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  analyseJourney,
  COLLEGE_DESTINATIONS,
  computeHotspotStatesForHour,
  DEMO_SCENARIOS,
  formatTime12h,
  JourneyRequest,
  MODE_META,
  ORIGIN_LOCATIONS,
  RecommendationType,
} from '../data/kolkataData';
import { KolkataMap } from './KolkataMap';
import { RainfallChart } from './RainfallChart';

interface DashboardProps {
  journey: JourneyRequest;
  initialHotspotId?: string | null;
  onScenarioChange: (scenarioId: RecommendationType) => void;
  onApplySuggestedTime: (newTime: string) => void;
  onEditJourney: () => void;
  onViewAllHotspots: () => void;
}

const SCENARIO_BUTTONS: {
  id: RecommendationType;
  label: string;
  activeClass: string;
  icon: typeof CheckCircle2;
}[] = [
  {
    id: 'GO',
    label: 'GO',
    activeClass: 'border-[#22D3EE]/50 bg-[#22D3EE]/12 text-[#22D3EE]',
    icon: CheckCircle2,
  },
  {
    id: 'WAIT',
    label: 'WAIT',
    activeClass: 'border-[#F59E0B]/50 bg-[#F59E0B]/12 text-[#F59E0B]',
    icon: Clock,
  },
  {
    id: 'RESCHEDULE',
    label: 'RESCHEDULE',
    activeClass: 'border-[#EF4444]/50 bg-[#EF4444]/12 text-[#EF4444]',
    icon: ShieldAlert,
  },
];

export function Dashboard({
  journey,
  initialHotspotId = null,
  onScenarioChange,
  onApplySuggestedTime,
  onEditJourney,
  onViewAllHotspots,
}: DashboardProps) {
  const analysis = useMemo(() => analyseJourney(journey), [journey]);
  const scenario = DEMO_SCENARIOS[journey.scenarioId];

  const [scrubIndex, setScrubIndex] = useState(analysis.activeHourIndex);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    initialHotspotId
  );
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);
  const [railOpen, setRailOpen] = useState(true);
  const [chartExpanded, setChartExpanded] = useState(true);

  useEffect(() => {
    setScrubIndex(analysis.activeHourIndex);
  }, [journey.scenarioId, journey.time, analysis.activeHourIndex]);

  useEffect(() => {
    if (initialHotspotId) {
      setSelectedHotspotId(initialHotspotId);
    }
  }, [initialHotspotId]);

  const origin =
    ORIGIN_LOCATIONS.find((o) => o.id === journey.originId) ?? ORIGIN_LOCATIONS[0];
  const college =
    COLLEGE_DESTINATIONS.find((c) => c.id === journey.collegeId) ??
    COLLEGE_DESTINATIONS[0];

  const scrubbedHour =
    analysis.hourlyForecast[scrubIndex] ??
    analysis.hourlyForecast[analysis.activeHourIndex];

  const liveHotspots = useMemo(
    () =>
      computeHotspotStatesForHour(
        scenario,
        scrubbedHour.rainfallMm,
        analysis.primaryRoute,
        analysis.altRoute
      ),
    [scenario, scrubbedHour.rainfallMm, analysis.primaryRoute, analysis.altRoute]
  );

  const verdictStyles =
    analysis.recommendation === 'GO'
      ? {
          text: 'text-[#22D3EE]',
          bar: 'bg-[#22D3EE]',
          border: 'border-[#22D3EE]/35',
          icon: CheckCircle2,
        }
      : analysis.recommendation === 'WAIT'
      ? {
          text: 'text-[#F59E0B]',
          bar: 'bg-[#F59E0B]',
          border: 'border-[#F59E0B]/35',
          icon: Clock,
        }
      : {
          text: 'text-[#EF4444]',
          bar: 'bg-[#EF4444]',
          border: 'border-[#EF4444]/35',
          icon: ShieldAlert,
        };

  const VerdictIcon = verdictStyles.icon;

  const handleUseSuggested = () => {
    onApplySuggestedTime(analysis.suggestedDepartureTime);
    setAppliedNotice(
      `Departure updated to ${formatTime12h(analysis.suggestedDepartureTime)} (simulated).`
    );
    window.setTimeout(() => setAppliedNotice(null), 4000);
  };

  return (
    <div className="view-enter bg-[#09090B]">
      {/* Desktop Full-Bleed Map Cockpit */}
      <div className="relative flex flex-col lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden">
        {/* Map Layer — dominant centerpiece filling 100% of desktop canvas */}
        <div className="relative h-[430px] w-full sm:h-[500px] lg:absolute lg:inset-0 lg:h-full">
          <KolkataMap
            scenario={scenario}
            originName={origin.shortName}
            collegeName={college.shortName}
            primaryRoute={analysis.primaryRoute}
            altRoute={analysis.altRoute}
            hotspots={liveHotspots}
            selectedHotspotId={selectedHotspotId}
            onSelectHotspot={setSelectedHotspotId}
            scrubRainfallMm={scrubbedHour.rainfallMm}
            scrubLabel={scrubbedHour.label}
            fullBleed
          />
        </div>

        {/* Left Floating Translucent Navigation Intelligence Rail */}
        <div
          className={`relative z-20 flex flex-col gap-3 p-4 lg:pointer-events-none lg:max-h-[calc(100vh-5.5rem)] lg:w-[376px] lg:overflow-y-auto lg:p-4 xl:w-[392px] ${
            railOpen ? '' : 'lg:w-auto'
          }`}
        >
          {!railOpen ? (
            <button
              type="button"
              onClick={() => setRailOpen(true)}
              className="panel-float pointer-events-auto hidden items-center gap-2 rounded px-3 py-2 text-xs font-medium text-[#F4F4F5] transition-colors hover:bg-[#18181B] lg:inline-flex"
            >
              <ChevronRight className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span>Show Route Panel</span>
            </button>
          ) : (
            <div className="panel-float pointer-events-auto flex flex-col rounded-md">
              {/* Top Route Header */}
              <div className="flex items-start justify-between gap-2 border-b border-[#27272A] p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                    <button
                      type="button"
                      onClick={onEditJourney}
                      className="inline-flex items-center gap-1 font-medium text-[#22D3EE] transition-colors hover:text-[#F4F4F5]"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{MODE_META[journey.mode].shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>Simulated data</span>
                  </div>
                  <h1 className="mt-1.5 truncate font-display text-lg font-semibold tracking-tight text-[#F4F4F5]">
                    {origin.shortName}{' '}
                    <span className="text-[#52525B]" aria-hidden="true">
                      →
                    </span>{' '}
                    {college.shortName}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setRailOpen(false)}
                  aria-label="Collapse route panel"
                  className="hidden h-7 w-7 shrink-0 items-center justify-center rounded border border-[#27272A] text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#F4F4F5] lg:inline-flex"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Faculty Demo Scenario Switcher */}
              <div className="border-b border-[#27272A] px-4 py-3">
                <div className="mb-2 flex items-center justify-between text-[11px] text-[#71717A]">
                  <span>Scenario selector</span>
                  <span className="font-mono">{journey.date}</span>
                </div>
                <div
                  className="grid grid-cols-3 gap-1"
                  role="group"
                  aria-label="Faculty demo scenario selector"
                >
                  {SCENARIO_BUTTONS.map((btn) => {
                    const Icon = btn.icon;
                    const isActive = journey.scenarioId === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => {
                          setSelectedHotspotId(null);
                          onScenarioChange(btn.id);
                        }}
                        className={`flex items-center justify-center gap-1 rounded border px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          isActive
                            ? btn.activeClass
                            : 'border-[#27272A] bg-[#18181B]/60 text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" />
                        <span>{btn.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Recommendation Verdict */}
              <div className={`border-b border-[#27272A] p-4 ${verdictStyles.border}`} aria-live="polite">
                <div className="flex items-center gap-2">
                  <VerdictIcon className={`h-4 w-4 shrink-0 ${verdictStyles.text}`} />
                  <span className={`font-mono text-xs font-semibold tracking-wide ${verdictStyles.text}`}>
                    {analysis.recommendation}
                    <span aria-hidden="true" className="mx-1.5 text-[#52525B]">
                      ·
                    </span>
                    {analysis.riskLabel} risk
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-[#F4F4F5]">
                  {analysis.verdictTitle}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  {analysis.verdictBody}
                </p>

                {appliedNotice && (
                  <p className="mt-2 font-mono text-[11px] text-[#22D3EE]">
                    {appliedNotice}
                  </p>
                )}

                {/* Compact Automotive Telemetry Grid */}
                <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[#27272A] pt-3">
                  <div>
                    <p className="text-[10px] text-[#71717A]">Risk score</p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-[#F4F4F5] tabular-nums">
                      {analysis.riskScore}
                      <span className="text-[11px] font-normal text-[#71717A]">/100</span>
                    </p>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-xs bg-[#27272A]">
                      <div
                        className={`h-full transition-all duration-300 ${verdictStyles.bar}`}
                        style={{ width: `${analysis.riskScore}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#71717A]">Duration</p>
                    <p className="mt-0.5 font-mono text-lg font-semibold text-[#F4F4F5] tabular-nums">
                      {analysis.totalDurationMin}
                      <span className="ml-0.5 text-[11px] font-normal text-[#71717A]">m</span>
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                      +{analysis.rainDelayMin}m delay
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-[#71717A]">Suggested</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-[#22D3EE] tabular-nums">
                      {formatTime12h(analysis.suggestedDepartureTime)}
                    </p>
                    {analysis.recommendation !== 'GO' ? (
                      <button
                        type="button"
                        onClick={handleUseSuggested}
                        className="mt-1 text-[10px] font-medium text-[#F4F4F5] underline decoration-[#22D3EE] underline-offset-2 transition-colors hover:text-[#22D3EE]"
                      >
                        Apply time
                      </button>
                    ) : (
                      <p className="mt-1 text-[10px] text-[#A1A1AA]">On time</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Risk Breakdown Factors */}
              <div className="divide-y divide-[#27272A] px-4">
                {analysis.factors.map((factor) => (
                  <div
                    key={factor.label}
                    className="flex items-start justify-between gap-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#F4F4F5]">
                        {factor.label}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-[#71717A]">
                        {factor.detail}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[11px] font-medium tabular-nums ${
                        factor.tone === 'danger'
                          ? 'text-[#EF4444]'
                          : factor.tone === 'warn'
                          ? 'text-[#F59E0B]'
                          : factor.tone === 'good'
                          ? 'text-[#22D3EE]'
                          : 'text-[#A1A1AA]'
                      }`}
                    >
                      {factor.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Alternative Corridor + Hotspots link */}
              <div className="border-t border-[#27272A] bg-[#18181B]/55 px-4 py-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#F4F4F5]">
                    <Navigation className="h-3 w-3 text-[#22D3EE]" />
                    Alt corridor tip
                  </span>
                  <button
                    type="button"
                    onClick={onViewAllHotspots}
                    className="font-medium text-[#22D3EE] hover:text-[#67E8F9]"
                  >
                    All 12 hotspots
                  </button>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
                  {analysis.altRouteTip}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-[#71717A] tabular-nums">
                  {analysis.distanceKm} km · Alt ~{analysis.altRouteDurationMin}m (risk {analysis.altRouteRiskScore}/100)
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Floating Rainfall Forecast Dock (beside left rail on desktop) */}
        <div
          className={`relative z-20 px-4 pb-6 lg:pointer-events-none lg:absolute lg:bottom-4 lg:right-4 lg:pb-0 xl:right-[236px] ${
            railOpen ? 'lg:left-[388px] xl:left-[404px]' : 'lg:left-4'
          }`}
        >
          <div className="panel-float pointer-events-auto rounded-md">
            {/* Scrubber header row */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] px-3.5 py-2">
              <div className="flex items-center gap-3 text-[11px]">
                <span className="font-medium text-[#F4F4F5]">Rainfall forecast</span>
                <span className="font-mono text-[#22D3EE] tabular-nums">
                  {scrubbedHour.label} · {scrubbedHour.rainfallMm} mm/hr
                </span>
                <span className="hidden text-[#71717A] sm:inline">
                  {scrubbedHour.condition} · Simulated
                </span>
              </div>

              <button
                type="button"
                onClick={() => setChartExpanded((v) => !v)}
                className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-[#A1A1AA] transition-colors hover:bg-[#18181B] hover:text-[#F4F4F5]"
                aria-expanded={chartExpanded}
              >
                <span>{chartExpanded ? 'Minimize' : 'Graph'}</span>
                {chartExpanded ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {chartExpanded && (
              <div className="px-3 pt-2">
                <RainfallChart
                  data={analysis.hourlyForecast}
                  recommendation={analysis.recommendation}
                  departureLabel={journey.time}
                  suggestedLabel={analysis.suggestedDepartureTime}
                  activeScrubIndex={scrubIndex}
                  onSelectHour={setScrubIndex}
                  compact
                />
              </div>
            )}

            {/* Timeline Scrubber */}
            <div className="px-3.5 pb-2.5 pt-2">
              <input
                type="range"
                min={0}
                max={analysis.hourlyForecast.length - 1}
                step={1}
                value={scrubIndex}
                onChange={(e) => setScrubIndex(Number(e.target.value))}
                aria-label="Forecast hour scrubber"
                className="h-1 w-full cursor-pointer appearance-none rounded-xs bg-[#27272A] accent-[#22D3EE]"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#71717A] tabular-nums">
                {analysis.hourlyForecast.map((pt, idx) => (
                  <button
                    key={pt.label}
                    type="button"
                    onClick={() => setScrubIndex(idx)}
                    className={`transition-colors ${
                      idx === scrubIndex
                        ? 'font-semibold text-[#22D3EE]'
                        : 'hover:text-[#F4F4F5]'
                    }`}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
