import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import {
  COLLEGE_DESTINATIONS,
  CommuteMode,
  DEMO_SCENARIOS,
  JourneyRequest,
  MODE_META,
  ORIGIN_LOCATIONS,
  RecommendationType,
} from '../data/kolkataData';

const PLANNER_BANNER = '/src/assets/images/kolkata_princep_color_graded_1798367358663.jpg';
const TAXI_LANE_IMG = '/src/assets/images/kolkata_taxi_color_graded_1798367362658.jpg';

interface JourneyPlannerProps {
  journey: JourneyRequest;
  onChange: (next: JourneyRequest) => void;
  onAnalyse: (next: JourneyRequest) => void;
}

const SCENARIO_ORDER: RecommendationType[] = ['GO', 'WAIT', 'RESCHEDULE'];

const TIME_PRESETS = [
  { label: '08:30', value: '08:30' },
  { label: '09:30', value: '09:30' },
  { label: '12:30', value: '12:30' },
  { label: '14:00', value: '14:00' },
];

export function JourneyPlanner({
  journey,
  onChange,
  onAnalyse,
}: JourneyPlannerProps) {
  const [analysing, setAnalysing] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [sideImgError, setSideImgError] = useState(false);

  const selectedOrigin = ORIGIN_LOCATIONS.find((o) => o.id === journey.originId);
  const selectedCollege = COLLEGE_DESTINATIONS.find((c) => c.id === journey.collegeId);
  const activeScenario = DEMO_SCENARIOS[journey.scenarioId];

  const handleScenarioPick = (id: RecommendationType) => {
    const sc = DEMO_SCENARIOS[id];
    onChange({
      ...journey,
      scenarioId: id,
      originId: sc.defaultOriginId,
      collegeId: sc.defaultCollegeId,
      time: sc.defaultTime,
      mode: sc.defaultMode,
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAnalysing(true);
    window.setTimeout(() => {
      setAnalysing(false);
      onAnalyse(journey);
    }, 450);
  };

  return (
    <div className="view-enter bg-[#09090B]">
      {/* Atmospheric Monochrome Prinsep Ghat Header Banner */}
      <section className="relative overflow-hidden border-b border-[#27272A] bg-[#09090B]">
        {!bannerError ? (
          <img
            src={PLANNER_BANNER}
            alt="Prinsep Ghat and Vidyasagar Setu shrouded in monsoon mist above the Hooghly River"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="cinema-photo absolute inset-0 h-full w-full object-cover object-center opacity-70"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-[#111113]" />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/80 to-[#09090B]/35"
        />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="max-w-2xl">
            <p className="font-mono text-xs text-[#22D3EE]">
              Route Configuration
              <span aria-hidden="true" className="mx-2 text-[#52525B]">
                /
              </span>
              <span className="text-[#A1A1AA]">Simulated prototype data</span>
            </p>
            <h1
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F5] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Plan your college commute
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              Configure your starting hub, campus destination, and departure window
              to evaluate simulated Kolkata rainfall and waterlogging exposure.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="panel-surface rounded-md p-6 sm:p-8 lg:col-span-7"
          >
            {/* Faculty Demo Scenario Selector */}
            <div className="border-b border-[#27272A] pb-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label className="text-xs font-medium text-[#F4F4F5]">
                  Simulated weather scenario
                </label>
                <span className="text-[11px] text-[#71717A]">Demo preset</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {SCENARIO_ORDER.map((id) => {
                  const isSelected = journey.scenarioId === id;
                  const Icon =
                    id === 'GO'
                      ? CheckCircle2
                      : id === 'WAIT'
                      ? Clock
                      : ShieldAlert;
                  const activeStyles =
                    id === 'GO'
                      ? 'border-[#22D3EE]/55 bg-[#22D3EE]/10 text-[#22D3EE]'
                      : id === 'WAIT'
                      ? 'border-[#F59E0B]/55 bg-[#F59E0B]/10 text-[#F59E0B]'
                      : 'border-[#EF4444]/55 bg-[#EF4444]/10 text-[#EF4444]';
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleScenarioPick(id)}
                      className={`flex items-center justify-center gap-2 rounded border px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                        isSelected
                          ? activeStyles
                          : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{id}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#71717A]">
                {activeScenario.summary}
              </p>
            </div>

            {/* Starting Location & Destination */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="origin-select"
                  className="flex items-center gap-2 text-xs font-medium text-[#D4D4D8]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Starting location</span>
                </label>
                <select
                  id="origin-select"
                  value={journey.originId}
                  onChange={(e) => onChange({ ...journey, originId: e.target.value })}
                  className="mt-2 w-full rounded border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#F4F4F5] transition-colors hover:border-[#3F3F46] focus:border-[#22D3EE] focus:outline-none"
                >
                  {ORIGIN_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name} ({loc.zone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="college-select"
                  className="flex items-center gap-2 text-xs font-medium text-[#D4D4D8]"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>College destination</span>
                </label>
                <select
                  id="college-select"
                  value={journey.collegeId}
                  onChange={(e) => onChange({ ...journey, collegeId: e.target.value })}
                  className="mt-2 w-full rounded border border-[#27272A] bg-[#09090B] px-3 py-2.5 text-sm text-[#F4F4F5] transition-colors hover:border-[#3F3F46] focus:border-[#22D3EE] focus:outline-none"
                >
                  {COLLEGE_DESTINATIONS.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name} ({col.zone})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="departure-date"
                  className="flex items-center gap-2 text-xs font-medium text-[#D4D4D8]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Departure date</span>
                </label>
                <input
                  id="departure-date"
                  type="date"
                  value={journey.date}
                  onChange={(e) => onChange({ ...journey, date: e.target.value })}
                  className="mt-2 w-full rounded border border-[#27272A] bg-[#09090B] px-3 py-2.5 font-mono text-sm text-[#F4F4F5] transition-colors hover:border-[#3F3F46] focus:border-[#22D3EE] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="departure-time"
                  className="flex items-center gap-2 text-xs font-medium text-[#D4D4D8]"
                >
                  <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
                  <span>Departure time</span>
                </label>
                <input
                  id="departure-time"
                  type="time"
                  value={journey.time}
                  onChange={(e) => onChange({ ...journey, time: e.target.value })}
                  className="mt-2 w-full rounded border border-[#27272A] bg-[#09090B] px-3 py-2.5 font-mono text-sm text-[#F4F4F5] transition-colors hover:border-[#3F3F46] focus:border-[#22D3EE] focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Time Presets */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TIME_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => onChange({ ...journey, time: preset.value })}
                  className={`rounded border px-2.5 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${
                    journey.time === preset.value
                      ? 'border-[#22D3EE]/50 bg-[#22D3EE]/10 text-[#22D3EE]'
                      : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Commute Mode */}
            <div className="mt-6">
              <span className="text-xs font-medium text-[#D4D4D8]">Commute mode</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(MODE_META) as CommuteMode[]).map((modeKey) => {
                  const active = journey.mode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => onChange({ ...journey, mode: modeKey })}
                      className={`rounded border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'border-[#22D3EE]/55 bg-[#22D3EE]/10 text-[#22D3EE]'
                          : 'border-[#27272A] bg-[#09090B] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {MODE_META[modeKey].shortLabel}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-[#71717A]">
                {MODE_META[journey.mode].note}
              </p>
            </div>

            <div className="mt-8 border-t border-[#27272A] pt-6">
              <button
                type="submit"
                disabled={analysing}
                className="group flex w-full items-center justify-center gap-2 rounded bg-[#22D3EE] px-6 py-3 text-sm font-semibold text-[#09090B] transition-all duration-150 hover:bg-[#67E8F9] active:scale-[0.99] disabled:opacity-70"
              >
                {analysing ? (
                  <span>Computing route risk…</span>
                ) : (
                  <>
                    <span>Analyse Journey</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
            </div>
          </form>

          <aside className="flex flex-col gap-4 lg:col-span-5">
            <div className="panel-surface rounded-md p-6">
              <p className="font-mono text-[11px] text-[#22D3EE]">Active Route Preview</p>
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-[11px] text-[#71717A]">Origin</p>
                  <p className="mt-0.5 font-display text-lg font-medium text-[#F4F4F5]">
                    {selectedOrigin?.name}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">
                    {selectedOrigin?.zone} · {selectedOrigin?.nearestMetro}
                  </p>
                </div>
                <div className="h-px bg-[#27272A]" />
                <div>
                  <p className="text-[11px] text-[#71717A]">Destination</p>
                  <p className="mt-0.5 font-display text-lg font-medium text-[#F4F4F5]">
                    {selectedCollege?.name}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">
                    {selectedCollege?.zone} · {selectedCollege?.nearestMetro}
                  </p>
                </div>
                <div className="h-px bg-[#27272A]" />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-[11px] text-[#71717A]">Scheduled</p>
                    <p className="mt-0.5 font-mono text-[#F4F4F5] tabular-nums">
                      {journey.time}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#71717A]">Scenario</p>
                    <p className="mt-0.5 text-[#F4F4F5]">{activeScenario.weatherTag}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Atmospheric North Kolkata Photo Card */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-[#27272A] bg-[#18181B]">
              {!sideImgError ? (
                <img
                  src={TAXI_LANE_IMG}
                  alt="Classic yellow Kolkata Ambassador taxi on a rain-slicked North Kolkata heritage lane"
                  referrerPolicy="no-referrer"
                  onError={() => setSideImgError(true)}
                  className="cinema-photo h-full w-full object-cover"
                />
              ) : (
                <div aria-hidden="true" className="h-full w-full bg-[#18181B]" />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-mono text-[11px] text-[#22D3EE]">North Kolkata Corridor</p>
                <p className="mt-1 text-xs leading-relaxed text-[#D4D4D8]">
                  Low-lying heritage lanes around Amherst St and Thanthania are
                  prioritized in DryRoute&apos;s simulated exposure scoring.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
