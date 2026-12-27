import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { RecommendationType } from '../data/kolkataData';
import { RainBackdrop } from './RainBackdrop';

const HERO_IMAGE = '/src/assets/images/kolkata_hero_color_graded_1798367358067.jpg';
const COLLEGE_IMAGE = '/src/assets/images/kolkata_college_rain_1798366239346.jpg';

const GALLERY_ITEMS: {
  src: string;
  alt: string;
  title: string;
  corridor: string;
  scenario: RecommendationType;
  spanClass: string;
}[] = [
  {
    src: '/src/assets/images/kolkata_tram_color_graded_1798367360234.jpg',
    alt: 'Heritage Kolkata tram gliding through monsoon rain on wet steel rails',
    title: 'Heritage Tramway',
    corridor: 'Central Ave / College St',
    scenario: 'WAIT',
    spanClass: 'md:col-span-7 md:aspect-[16/10]',
  },
  {
    src: '/src/assets/images/kolkata_victoria_color_graded_1798367358981.jpg',
    alt: 'Victoria Memorial Kolkata reflected in calm monsoon rain puddles',
    title: 'Victoria Memorial',
    corridor: 'Maidan & Camac St',
    scenario: 'GO',
    spanClass: 'md:col-span-5 md:aspect-[4/3]',
  },
  {
    src: '/src/assets/images/kolkata_park_st_color_graded_1798367360060.jpg',
    alt: 'Commuters with umbrellas crossing wet Park Street asphalt at night',
    title: 'Park Street Crossing',
    corridor: 'Esplanade → St. Xavier’s',
    scenario: 'GO',
    spanClass: 'md:col-span-4 md:aspect-[4/3]',
  },
  {
    src: '/src/assets/images/kolkata_taxi_color_graded_1798367362658.jpg',
    alt: 'Classic yellow Kolkata Ambassador taxi along a quiet rain-soaked North Kolkata lane',
    title: 'North Kolkata Lanes',
    corridor: 'Amherst St / Thanthania',
    scenario: 'RESCHEDULE',
    spanClass: 'md:col-span-4 md:aspect-[4/3]',
  },
  {
    src: '/src/assets/images/kolkata_princep_color_graded_1798367358663.jpg',
    alt: 'Prinsep Ghat and Vidyasagar Setu rising out of monsoon mist over the Hooghly River',
    title: 'Prinsep Ghat & Vidyasagar Setu',
    corridor: 'Riverfront Approach',
    scenario: 'WAIT',
    spanClass: 'md:col-span-4 md:aspect-[4/3]',
  },
  {
    src: '/src/assets/images/kolkata_heavy_monsoon_night_1798366666543.jpg',
    alt: 'Wet Kolkata arterial road reflecting lights toward Howrah Bridge in heavy rain',
    title: 'Howrah Bridge Approach',
    corridor: 'West Bank → Central',
    scenario: 'RESCHEDULE',
    spanClass: 'md:col-span-6 md:aspect-[16/9]',
  },
  {
    src: '/src/assets/images/kolkata_monsoon_hero_1798366235398.jpg',
    alt: 'Howrah Bridge and Hooghly riverfront illuminated through evening monsoon mist',
    title: 'Hooghly Riverfront',
    corridor: 'Strand Rd / Howrah Stn',
    scenario: 'GO',
    spanClass: 'md:col-span-6 md:aspect-[16/9]',
  },
];

interface LandingPageProps {
  onPlanJourney: () => void;
  onOpenScenario: (scenario: RecommendationType) => void;
  onOpenHotspots: () => void;
}

const SCENARIO_CARDS: {
  id: RecommendationType;
  label: string;
  title: string;
  detail: string;
  example: string;
  accentClass: string;
  borderHover: string;
  icon: typeof CheckCircle2;
}[] = [
  {
    id: 'GO',
    label: 'GO · Low Risk',
    title: 'Clear window to depart now',
    detail:
      'Light rainfall under 10 mm/hr with normal surface drainage across central student corridors.',
    example: 'Esplanade → St. Xavier’s College',
    accentClass: 'text-[#22D3EE]',
    borderHover: 'hover:border-[#22D3EE]/50',
    icon: CheckCircle2,
  },
  {
    id: 'WAIT',
    label: 'WAIT · Temporary Peak',
    title: 'Short heavy rain cell ahead',
    detail:
      'Brief 30–35 mm/hr squall elevates pooling near College St and Amherst St before tapering off.',
    example: 'Sealdah → Presidency University',
    accentClass: 'text-[#F59E0B]',
    borderHover: 'hover:border-[#F59E0B]/50',
    icon: Clock,
  },
  {
    id: 'RESCHEDULE',
    label: 'RESCHEDULE · High Risk',
    title: 'Persistent waterlogging threat',
    detail:
      'Sustained 40–52 mm/hr monsoon trough slows runoff across low-lying basins for several hours.',
    example: 'Behala Chowrasta → Jadavpur Univ',
    accentClass: 'text-[#EF4444]',
    borderHover: 'hover:border-[#EF4444]/50',
    icon: ShieldAlert,
  },
];

function GalleryTile({
  item,
  onSelect,
}: {
  item: (typeof GALLERY_ITEMS)[number];
  onSelect: () => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative aspect-[4/3] w-full overflow-hidden rounded-md border border-[#27272A] bg-[#18181B] text-left transition-colors duration-200 hover:border-[#22D3EE]/50 ${item.spanClass}`}
    >
      {!imgError ? (
        <img
          src={item.src}
          alt={item.alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="cinema-photo h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div aria-hidden="true" className="h-full w-full bg-[#18181B]" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/20 to-transparent"
      />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
        <div>
          <p className="font-mono text-[11px] text-[#A1A1AA]">{item.corridor}</p>
          <h3 className="mt-0.5 font-display text-base font-semibold text-[#F4F4F5] sm:text-lg">
            {item.title}
          </h3>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[11px] text-[#22D3EE] opacity-85 transition-opacity group-hover:opacity-100">
          <span>{item.scenario}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}

export function LandingPage({
  onPlanJourney,
  onOpenScenario,
  onOpenHotspots,
}: LandingPageProps) {
  const [heroError, setHeroError] = useState(false);
  const [collegeError, setCollegeError] = useState(false);

  return (
    <div className="view-enter bg-[#09090B]">
      {/* Full-Screen Monochrome Rainy Kolkata Hero */}
      <section className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between overflow-hidden bg-[#09090B]">
        {!heroError ? (
          <img
            src={HERO_IMAGE}
            alt="Color-graded cinematic night photograph of Kolkata street and Howrah Bridge during heavy monsoon rain"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="cinema-photo absolute inset-0 h-full w-full object-cover object-center"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-[#09090B]" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/74 to-[#09090B]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/52"
        />

        <RainBackdrop intensity="moderate" />

        <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-4 py-20 sm:px-6 lg:px-12 lg:py-28">
          <div className="max-w-2xl">
            <p className="mb-5 font-mono text-xs tracking-wide text-[#A1A1AA]">
              Kolkata Mobility Intelligence
              <span aria-hidden="true" className="mx-2.5 text-[#52525B]">
                /
              </span>
              Simulated prototype data
            </p>

            <h1
              className="font-display font-semibold tracking-tight text-[#F4F4F5]"
              style={{
                fontSize: 'clamp(2.8rem, 5.4vw, 4.75rem)',
                lineHeight: 1.03,
                textWrap: 'balance',
              }}
            >
              Navigate the Rain. Reach Safely.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Intelligent rain-aware commute planning for Kolkata&apos;s students.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onPlanJourney}
                className="group inline-flex items-center gap-2 whitespace-nowrap rounded bg-[#22D3EE] px-5 py-3 text-sm font-semibold text-[#09090B] transition-all duration-150 hover:bg-[#67E8F9] active:scale-[0.98]"
              >
                <span>Plan Your Journey</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => onOpenScenario('WAIT')}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded border border-[#27272A] bg-[#09090B]/70 px-5 py-3 text-sm font-medium text-[#F4F4F5] backdrop-blur-md transition-all duration-150 hover:border-[#52525B] hover:bg-[#18181B] active:scale-[0.98]"
              >
                <span>Explore Dashboard</span>
              </button>
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-[#27272A] bg-[#09090B]/88 backdrop-blur-md">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 divide-y divide-[#27272A] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-12">
            <div className="py-5 sm:pr-8">
              <p className="font-mono text-[11px] text-[#22D3EE]">01 / Geospatial Routing</p>
              <p className="mt-1.5 text-sm text-[#D4D4D8]">
                Corridor-level risk scoring across Kolkata transit hubs and campuses
              </p>
            </div>
            <div className="py-5 sm:px-8">
              <p className="font-mono text-[11px] text-[#22D3EE]">02 / Flood-Basin Overlay</p>
              <p className="mt-1.5 text-sm text-[#D4D4D8]">
                12 mapped waterlogging zones from Thanthania to Behala Chowrasta
              </p>
            </div>
            <div className="py-5 sm:pl-8">
              <p className="font-mono text-[11px] text-[#22D3EE]">03 / Decision Guidance</p>
              <p className="mt-1.5 text-sm text-[#D4D4D8]">
                Clear GO, WAIT, and RESCHEDULE windows synced to hourly rainfall
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Decision Scenarios Grid */}
      <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-12 lg:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-[#27272A] pb-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[#22D3EE]">Recommendation Modes</p>
            <h2
              className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F5] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Three precision verdicts for daily transit
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
            Launch any preset scenario directly on the graphite navigation map to
            demonstrate how rainfall shifts alter departure safety.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SCENARIO_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onOpenScenario(card.id)}
                className={`panel-surface group flex h-full flex-col justify-between rounded-md p-6 text-left transition-all duration-150 ${card.borderHover}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className={`font-mono text-xs font-medium ${card.accentClass}`}>
                      {card.label}
                    </span>
                    <Icon className={`h-4 w-4 shrink-0 ${card.accentClass}`} />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#F4F4F5]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {card.detail}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#27272A] pt-4 text-xs text-[#A1A1AA]">
                  <span>{card.example}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#22D3EE]" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Monochrome Kolkata Corridor Photography Index */}
      <section className="border-t border-[#27272A] bg-[#0B0B0D] py-20 lg:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-[#27272A] pb-8 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="font-mono text-xs text-[#22D3EE]">Monsoon Archive</p>
              <h2
                className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F5] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Kolkata corridors in the rain
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#A1A1AA]">
              Select any landmark below to jump straight into its simulated weather
              scenario on the interactive map.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
            {GALLERY_ITEMS.map((item) => (
              <GalleryTile
                key={item.src}
                item={item}
                onSelect={() => onOpenScenario(item.scenario)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Software-Only Architecture Split (preserves College St image) */}
      <section className="border-t border-[#27272A] bg-[#111113] py-20 lg:py-24">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-12">
          <div className="relative overflow-hidden rounded-md border border-[#27272A] lg:col-span-6">
            {!collegeError ? (
              <img
                src={COLLEGE_IMAGE}
                alt="Color-graded heritage corridor near College Street in Kolkata during evening rain"
                referrerPolicy="no-referrer"
                onError={() => setCollegeError(true)}
                className="cinema-photo h-72 w-full object-cover lg:h-full"
              />
            ) : (
              <div aria-hidden="true" className="h-72 w-full bg-[#18181B] lg:h-full" />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#09090B]/92 via-[#09090B]/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="font-mono text-xs text-[#22D3EE]">
                College Street Corridor · Kolkata
              </p>
              <p className="mt-1.5 max-w-md text-sm text-[#D4D4D8]">
                Modeled around real commute links connecting Howrah, Sealdah,
                Behala, Salt Lake, and south Kolkata campuses.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="font-mono text-xs text-[#22D3EE]">System Architecture</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F4F5]">
                Pure software intelligence. Zero physical hardware.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                DryRoute combines route geometry, simulated hourly precipitation,
                drainage basin sensitivity, and commute mode exposure into a
                single transparent navigation interface.
              </p>

              <div className="mt-8 divide-y divide-[#27272A] border-t border-[#27272A]">
                <div className="py-4">
                  <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                    01. Configure origin, campus, and mode
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    Select transit hubs, university destinations, departure time,
                    and Metro, Bus, Cab, or Two-Wheeler exposure profile.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                    02. Intersect corridor with waterlogging basins
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    Inspect estimated pooling depths along arterial roads and rail
                    underpasses with amber and red severity markers.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                    03. Scrub the timeline &amp; pick a safer window
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">
                    Step through forecast hours directly on the map and apply the
                    recommended departure shift with one click.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onPlanJourney}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-[#67E8F9]"
              >
                <span>Plan Your Journey</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onOpenHotspots}
                className="whitespace-nowrap border-b border-[#3F3F46] pb-0.5 text-sm font-medium text-[#A1A1AA] transition-colors hover:border-[#22D3EE] hover:text-[#F4F4F5]"
              >
                Inspect 12 hotspots
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#27272A] bg-[#09090B]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-3 px-4 py-7 text-xs text-[#71717A] sm:flex-row sm:items-center sm:px-6 lg:px-12">
          <p>
            DryRoute · Software-only academic prototype for Kolkata urban commute
            planning.
          </p>
          <p>Simulated rainfall, pooling depth, and route risk data.</p>
        </div>
      </footer>
    </div>
  );
}
