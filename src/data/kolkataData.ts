export type RecommendationType = 'GO' | 'WAIT' | 'RESCHEDULE';

export type CommuteMode = 'metro' | 'bus' | 'cab' | 'bike';

export type HotspotSeverity = 'low' | 'moderate' | 'high';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface LocationNode extends GeoPoint {
  id: string;
  name: string;
  shortName: string;
  zone: string;
  kind: 'origin' | 'college';
  nearestMetro?: string;
}

export interface WaterloggingHotspot extends GeoPoint {
  id: string;
  name: string;
  area: string;
  corridor: string;
  elevationProfile: 'Very Low Basin' | 'Low-Lying Stretch' | 'Moderate Slope' | 'Rail Underpass';
  baseVulnerability: number; // 0.3 to 1.0
  drainageClearMinutes: number;
  typicalCause: string;
  advice: string;
}

export interface HourlyForecastPoint {
  hourOffset: number; // -2 to +6 from reference departure hour
  label: string; // e.g., "09:00"
  rainfallMm: number; // mm/hr
  riskScore: number; // 0 - 100 baseline citywide
  condition: string;
  windKmh: number;
}

export interface DemoScenario {
  id: RecommendationType;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  defaultOriginId: string;
  defaultCollegeId: string;
  defaultTime: string;
  defaultMode: CommuteMode;
  rainMultiplier: number; // drives hotspot depths & map overlays
  hourlyPattern: Omit<HourlyForecastPoint, 'label'>[];
  rainCells: {
    lat: number;
    lng: number;
    radiusKm: number;
    intensity: number; // 0.2 - 1.0
  }[];
  weatherTag: string;
  humidityPct: number;
  tideNote: string;
}

export interface JourneyRequest {
  originId: string;
  collegeId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  mode: CommuteMode;
  scenarioId: RecommendationType;
}

export interface ComputedHotspotState extends WaterloggingHotspot {
  depthCm: number;
  severity: HotspotSeverity;
  onPrimaryRoute: boolean;
  onAltRoute: boolean;
  estimatedDelayMin: number;
  statusNote: string;
}

export interface RouteAnalysis {
  recommendation: RecommendationType;
  riskScore: number; // 0-100
  riskLabel: 'Low' | 'Moderate' | 'Elevated' | 'High';
  baseDurationMin: number;
  rainDelayMin: number;
  totalDurationMin: number;
  distanceKm: number;
  suggestedDepartureTime: string;
  suggestedDeltaLabel: string;
  suggestedReason: string;
  verdictTitle: string;
  verdictBody: string;
  altRouteTip: string;
  altRouteDurationMin: number;
  altRouteRiskScore: number;
  primaryRoute: GeoPoint[];
  altRoute: GeoPoint[];
  peakRainfallMm: number;
  departureRainfallMm: number;
  intersectedHotspots: ComputedHotspotState[];
  allHotspots: ComputedHotspotState[];
  hourlyForecast: HourlyForecastPoint[];
  factors: {
    label: string;
    value: string;
    detail: string;
    tone: 'good' | 'warn' | 'danger' | 'neutral';
  }[];
  activeHourIndex: number; // index inside hourlyForecast representing departure
}

// SVG Projection mapping real Kolkata lat/lng to 900x720 canvas
export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 720;

const BOUNDS = {
  north: 22.642,
  south: 22.458,
  west: 88.288,
  east: 88.458,
};

export function latLngToXY(lat: number, lng: number): { x: number; y: number } {
  const padX = 36;
  const padY = 30;
  const x =
    padX +
    ((lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * (MAP_WIDTH - padX * 2);
  const y =
    padY +
    ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) *
      (MAP_HEIGHT - padY * 2);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

export function pointsToSvgPath(points: GeoPoint[]): string {
  if (points.length === 0) return '';
  return points
    .map((pt, idx) => {
      const { x, y } = latLngToXY(pt.lat, pt.lng);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

// Real geographic river curve of the Hooghly River through Kolkata
export const HOOGHLY_RIVER: GeoPoint[] = [
  { lat: 22.642, lng: 88.360 },
  { lat: 22.625, lng: 88.361 },
  { lat: 22.608, lng: 88.359 },
  { lat: 22.593, lng: 88.351 },
  { lat: 22.583, lng: 88.348 },
  { lat: 22.573, lng: 88.343 },
  { lat: 22.561, lng: 88.336 },
  { lat: 22.551, lng: 88.329 },
  { lat: 22.543, lng: 88.320 },
  { lat: 22.539, lng: 88.308 },
  { lat: 22.537, lng: 88.294 },
  { lat: 22.532, lng: 88.285 },
];

export const EAST_KOLKATA_WETLANDS: GeoPoint[] = [
  { lat: 22.556, lng: 88.426 },
  { lat: 22.546, lng: 88.445 },
  { lat: 22.525, lng: 88.455 },
  { lat: 22.498, lng: 88.450 },
  { lat: 22.487, lng: 88.429 },
  { lat: 22.502, lng: 88.414 },
  { lat: 22.529, lng: 88.412 },
];

export const MAIDAN_PARK: GeoPoint[] = [
  { lat: 22.562, lng: 88.345 },
  { lat: 22.562, lng: 88.351 },
  { lat: 22.545, lng: 88.350 },
  { lat: 22.544, lng: 88.338 },
  { lat: 22.553, lng: 88.339 },
];

export const RABINDRA_SAROBAR: GeoPoint[] = [
  { lat: 22.513, lng: 88.354 },
  { lat: 22.513, lng: 88.365 },
  { lat: 22.509, lng: 88.367 },
  { lat: 22.509, lng: 88.353 },
];

export const SALT_LAKE_CANAL: GeoPoint[] = [
  { lat: 22.602, lng: 88.395 },
  { lat: 22.592, lng: 88.401 },
  { lat: 22.578, lng: 88.404 },
  { lat: 22.566, lng: 88.400 },
  { lat: 22.554, lng: 88.402 },
];

export const HOWRAH_BRIDGE: GeoPoint[] = [
  { lat: 22.5855, lng: 88.3445 },
  { lat: 22.5842, lng: 88.3495 },
];

export const VIDYASAGAR_SETU: GeoPoint[] = [
  { lat: 22.5595, lng: 88.3245 },
  { lat: 22.5545, lng: 88.3335 },
];

// Major arterial roads for map texture
export const ARTERIAL_ROADS: { name: string; points: GeoPoint[]; weight?: 'major' | 'minor' }[] = [
  // EM Bypass
  {
    name: 'EM Bypass',
    weight: 'major',
    points: [
      { lat: 22.625, lng: 88.414 },
      { lat: 22.592, lng: 88.394 },
      { lat: 22.571, lng: 88.398 },
      { lat: 22.548, lng: 88.401 },
      { lat: 22.536, lng: 88.397 },
      { lat: 22.515, lng: 88.401 },
      { lat: 22.492, lng: 88.395 },
      { lat: 22.470, lng: 88.384 },
    ],
  },
  // Central Avenue / Chittaranjan Ave -> Jawaharlal Nehru Rd -> Ashutosh Mukherjee Rd
  {
    name: 'Central Ave / JL Nehru Rd',
    weight: 'major',
    points: [
      { lat: 22.601, lng: 88.373 },
      { lat: 22.584, lng: 88.363 },
      { lat: 22.572, lng: 88.358 },
      { lat: 22.565, lng: 88.352 },
      { lat: 22.549, lng: 88.352 },
      { lat: 22.533, lng: 88.347 },
      { lat: 22.517, lng: 88.346 },
      { lat: 22.495, lng: 88.348 },
      { lat: 22.473, lng: 88.378 },
    ],
  },
  // AJC Bose Rd
  {
    name: 'AJC Bose Rd',
    weight: 'major',
    points: [
      { lat: 22.566, lng: 88.370 },
      { lat: 22.553, lng: 88.367 },
      { lat: 22.544, lng: 88.366 },
      { lat: 22.540, lng: 88.352 },
      { lat: 22.542, lng: 88.338 },
      { lat: 22.545, lng: 88.329 },
    ],
  },
  // VIP Road
  {
    name: 'VIP Road',
    weight: 'major',
    points: [
      { lat: 22.592, lng: 88.390 },
      { lat: 22.604, lng: 88.404 },
      { lat: 22.620, lng: 88.425 },
      { lat: 22.636, lng: 88.440 },
    ],
  },
  // Salt Lake Broadway / Sec V spine
  {
    name: 'Salt Lake Grid',
    weight: 'minor',
    points: [
      { lat: 22.591, lng: 88.404 },
      { lat: 22.583, lng: 88.414 },
      { lat: 22.576, lng: 88.427 },
      { lat: 22.568, lng: 88.436 },
    ],
  },
  // Rashbehari Ave
  {
    name: 'Rashbehari Ave',
    weight: 'minor',
    points: [
      { lat: 22.517, lng: 88.346 },
      { lat: 22.519, lng: 88.365 },
      { lat: 22.520, lng: 88.382 },
      { lat: 22.515, lng: 88.401 },
    ],
  },
  // Gariahat Rd -> Raja SC Mullick Rd
  {
    name: 'Gariahat Rd',
    weight: 'minor',
    points: [
      { lat: 22.544, lng: 88.366 },
      { lat: 22.528, lng: 88.365 },
      { lat: 22.519, lng: 88.365 },
      { lat: 22.499, lng: 88.371 },
      { lat: 22.473, lng: 88.378 },
    ],
  },
  // Diamond Harbour Rd
  {
    name: 'Diamond Harbour Rd',
    weight: 'major',
    points: [
      { lat: 22.539, lng: 88.327 },
      { lat: 22.519, lng: 88.322 },
      { lat: 22.502, lng: 88.318 },
      { lat: 22.487, lng: 88.313 },
      { lat: 22.466, lng: 88.308 },
    ],
  },
  // BT Road
  {
    name: 'BT Road',
    weight: 'minor',
    points: [
      { lat: 22.640, lng: 88.377 },
      { lat: 22.620, lng: 88.376 },
      { lat: 22.601, lng: 88.373 },
    ],
  },
  // Park St Connector -> Science City
  {
    name: 'Park St',
    weight: 'minor',
    points: [
      { lat: 22.553, lng: 88.352 },
      { lat: 22.549, lng: 88.359 },
      { lat: 22.544, lng: 88.366 },
      { lat: 22.540, lng: 88.382 },
      { lat: 22.539, lng: 88.396 },
    ],
  },
  // Prince Anwar Shah Rd
  {
    name: 'Prince Anwar Shah Rd',
    weight: 'minor',
    points: [
      { lat: 22.499, lng: 88.371 },
      { lat: 22.501, lng: 88.353 },
      { lat: 22.502, lng: 88.334 },
      { lat: 22.502, lng: 88.318 },
    ],
  },
  // Howrah -> MG Rd -> Sealdah
  {
    name: 'MG Road',
    weight: 'minor',
    points: [
      { lat: 22.583, lng: 88.343 },
      { lat: 22.581, lng: 88.354 },
      { lat: 22.576, lng: 88.363 },
      { lat: 22.566, lng: 88.370 },
    ],
  },
  // Behala Taratala link
  {
    name: 'Taratala Rd',
    weight: 'minor',
    points: [
      { lat: 22.512, lng: 88.320 },
      { lat: 22.517, lng: 88.346 },
    ],
  },
  // Heritage / Anandapur link
  {
    name: 'Anandapur Rd',
    weight: 'minor',
    points: [
      { lat: 22.515, lng: 88.401 },
      { lat: 22.519, lng: 88.419 },
    ],
  },
];

// Metro Line 1 (Blue Line) elevated/underground corridor (resilient to surface waterlogging)
export const METRO_BLUE_LINE: GeoPoint[] = [
  { lat: 22.622, lng: 88.393 },
  { lat: 22.601, lng: 88.373 },
  { lat: 22.582, lng: 88.363 },
  { lat: 22.565, lng: 88.352 },
  { lat: 22.551, lng: 88.351 },
  { lat: 22.533, lng: 88.347 },
  { lat: 22.517, lng: 88.346 },
  { lat: 22.495, lng: 88.348 },
  { lat: 22.473, lng: 88.378 },
];

export const MAP_LABELS: { name: string; lat: number; lng: number; subtle?: boolean }[] = [
  { name: 'HOWRAH', lat: 22.585, lng: 88.316, subtle: true },
  { name: 'DUM DUM', lat: 22.628, lng: 88.394, subtle: true },
  { name: 'SHYAMBAZAR', lat: 22.607, lng: 88.373, subtle: true },
  { name: 'SALT LAKE', lat: 22.588, lng: 88.423, subtle: true },
  { name: 'NEW TOWN', lat: 22.578, lng: 88.448, subtle: true },
  { name: 'ESPLANADE', lat: 22.564, lng: 88.346 },
  { name: 'SEALDAH', lat: 22.568, lng: 88.376, subtle: true },
  { name: 'MAIDAN', lat: 22.552, lng: 88.343, subtle: true },
  { name: 'PARK ST', lat: 22.551, lng: 88.361, subtle: true },
  { name: 'TOPSIA', lat: 22.539, lng: 88.394, subtle: true },
  { name: 'BALLYGUNGE', lat: 22.528, lng: 88.371, subtle: true },
  { name: 'BEHALA', lat: 22.487, lng: 88.308, subtle: true },
  { name: 'JADAVPUR', lat: 22.498, lng: 88.376, subtle: true },
  { name: 'GARIA', lat: 22.468, lng: 88.378, subtle: true },
  { name: 'Hooghly River', lat: 22.548, lng: 88.322, subtle: true },
];

export const ORIGIN_LOCATIONS: LocationNode[] = [
  { id: 'howrah', name: 'Howrah Station', shortName: 'Howrah Stn', zone: 'West Bank', kind: 'origin', lat: 22.583, lng: 88.343, nearestMetro: 'Howrah Maidan (Green)' },
  { id: 'sealdah', name: 'Sealdah Station', shortName: 'Sealdah', zone: 'Central', kind: 'origin', lat: 22.566, lng: 88.370, nearestMetro: 'Sealdah (Green)' },
  { id: 'esplanade', name: 'Esplanade Metro', shortName: 'Esplanade', zone: 'Central', kind: 'origin', lat: 22.565, lng: 88.352, nearestMetro: 'Esplanade (Blue/Green)' },
  { id: 'shyambazar', name: 'Shyambazar 5-Point', shortName: 'Shyambazar', zone: 'North', kind: 'origin', lat: 22.601, lng: 88.373, nearestMetro: 'Shyambazar (Blue)' },
  { id: 'dumdum', name: 'Dum Dum Junction', shortName: 'Dum Dum', zone: 'North', kind: 'origin', lat: 22.622, lng: 88.393, nearestMetro: 'Dum Dum (Blue)' },
  { id: 'karunamoyee', name: 'Salt Lake Karunamoyee', shortName: 'Karunamoyee', zone: 'East', kind: 'origin', lat: 22.580, lng: 88.421, nearestMetro: 'Karunamoyee (Green)' },
  { id: 'ballygunge', name: 'Ballygunge Phari', shortName: 'Ballygunge', zone: 'South', kind: 'origin', lat: 22.528, lng: 88.365, nearestMetro: 'Kalighat (Blue)' },
  { id: 'gariahat', name: 'Gariahat Crossing', shortName: 'Gariahat', zone: 'South', kind: 'origin', lat: 22.519, lng: 88.365, nearestMetro: 'Kalighat (Blue)' },
  { id: 'behala', name: 'Behala Chowrasta', shortName: 'Behala', zone: 'South-West', kind: 'origin', lat: 22.487, lng: 88.313, nearestMetro: 'Behala Chowrasta (Purple)' },
  { id: 'garia', name: 'Garia More', shortName: 'Garia More', zone: 'South', kind: 'origin', lat: 22.473, lng: 88.378, nearestMetro: 'Kavi Nazrul (Blue)' },
];

export const COLLEGE_DESTINATIONS: LocationNode[] = [
  { id: 'ju', name: 'Jadavpur University', shortName: 'Jadavpur Univ', zone: 'South', kind: 'college', lat: 22.499, lng: 88.371, nearestMetro: 'Tollygunge / Garia' },
  { id: 'presidency', name: 'Presidency University', shortName: 'Presidency Univ', zone: 'Central', kind: 'college', lat: 22.576, lng: 88.363, nearestMetro: 'Mahatma Gandhi Rd' },
  { id: 'sxc', name: "St. Xavier's College", shortName: "St. Xavier's", zone: 'Central', kind: 'college', lat: 22.549, lng: 88.356, nearestMetro: 'Park Street (Blue)' },
  { id: 'cu', name: 'Calcutta University (College St)', shortName: 'Calcutta Univ', zone: 'Central', kind: 'college', lat: 22.574, lng: 88.362, nearestMetro: 'Central (Blue)' },
  { id: 'iem', name: 'IEM Salt Lake', shortName: 'IEM Salt Lake', zone: 'Sector V', kind: 'college', lat: 22.573, lng: 88.431, nearestMetro: 'Salt Lake Sec V (Green)' },
  { id: 'techno', name: 'Techno India Main', shortName: 'Techno India', zone: 'Sector V', kind: 'college', lat: 22.576, lng: 88.427, nearestMetro: 'Salt Lake Sec V (Green)' },
  { id: 'heritage', name: 'Heritage Institute of Technology', shortName: 'Heritage Inst', zone: 'Anandapur', kind: 'college', lat: 22.519, lng: 88.419, nearestMetro: 'Kavi Subhash (Blue)' },
  { id: 'scottish', name: 'Scottish Church College', shortName: 'Scottish Church', zone: 'North', kind: 'college', lat: 22.589, lng: 88.371, nearestMetro: 'Girish Park (Blue)' },
  { id: 'ashutosh', name: 'Asutosh College', shortName: 'Asutosh College', zone: 'South', kind: 'college', lat: 22.523, lng: 88.346, nearestMetro: 'Jatin Das Park (Blue)' },
];

export const WATERLOGGING_HOTSPOTS: WaterloggingHotspot[] = [
  {
    id: 'thanthania',
    name: 'Thanthania Kalibari',
    area: 'North-Central',
    corridor: 'Bidhan Sarani / Amherst St',
    lat: 22.5818,
    lng: 88.3662,
    elevationProfile: 'Very Low Basin',
    baseVulnerability: 0.96,
    drainageClearMinutes: 140,
    typicalCause: 'Bowl-shaped catchment along Bidhan Sarani with slow trunk discharge.',
    advice: 'Use Central Ave Metro corridor instead of surface buses through Amherst St.',
  },
  {
    id: 'college_st',
    name: 'College St / Central Ave',
    area: 'Central',
    corridor: 'College St Junction',
    lat: 22.5752,
    lng: 88.3618,
    elevationProfile: 'Low-Lying Stretch',
    baseVulnerability: 0.85,
    drainageClearMinutes: 95,
    typicalCause: 'Dense pedestrian/tram corridor with narrow kerbside inlets.',
    advice: 'Exit via MG Road Metro footway on the western edge to reduce ankle-deep exposure.',
  },
  {
    id: 'amherst',
    name: 'Amherst Street Crossing',
    area: 'Central',
    corridor: 'Amherst St / MG Rd',
    lat: 22.5778,
    lng: 88.3688,
    elevationProfile: 'Very Low Basin',
    baseVulnerability: 0.92,
    drainageClearMinutes: 125,
    typicalCause: 'Historic low elevation pocket connecting Sealdah to north Kolkata.',
    advice: 'Two-wheelers and autos frequently stall here during >25 mm/hr downpours.',
  },
  {
    id: 'ultadanga',
    name: 'Ultadanga Underpass',
    area: 'North-East',
    corridor: 'VIP Rd / EM Bypass',
    lat: 22.5922,
    lng: 88.3902,
    elevationProfile: 'Rail Underpass',
    baseVulnerability: 0.88,
    drainageClearMinutes: 110,
    typicalCause: 'Depressed underpass collecting runoff from Bidhannagar and VIP Road.',
    advice: 'Allow +25 min delay for Sector V buses or route via Salt Lake flyover.',
  },
  {
    id: 'camac',
    name: 'Camac St / Theatre Rd',
    area: 'Central',
    corridor: 'Park St – Shakespeare Sarani',
    lat: 22.5468,
    lng: 88.3532,
    elevationProfile: 'Low-Lying Stretch',
    baseVulnerability: 0.62,
    drainageClearMinutes: 55,
    typicalCause: 'Temporary pooling after sharp cloudbursts; drains fairly steadily.',
    advice: 'Usually passable on foot along raised footpaths within 45 min of peak rain.',
  },
  {
    id: 'park_circus',
    name: 'Park Circus 7-Point',
    area: 'Central-East',
    corridor: 'AJC Bose / Syed Amir Ali',
    lat: 22.5441,
    lng: 88.3658,
    elevationProfile: 'Low-Lying Stretch',
    baseVulnerability: 0.78,
    drainageClearMinutes: 85,
    typicalCause: 'High junction convergence creates backlog and standing water on southern arms.',
    advice: 'Prefer Park Circus flyover or Metro Blue Line connection where possible.',
  },
  {
    id: 'science_city',
    name: 'Topsia / Science City',
    area: 'East',
    corridor: 'EM Bypass Connector',
    lat: 22.5396,
    lng: 88.3964,
    elevationProfile: 'Low-Lying Stretch',
    baseVulnerability: 0.74,
    drainageClearMinutes: 75,
    typicalCause: 'Runoff pooling near canal lock gates during high-tide monsoon hours.',
    advice: 'Keep extra buffer for Heritage & Sector V east-bound commutes.',
  },
  {
    id: 'ballygunge',
    name: 'Ballygunge Station Rd',
    area: 'South',
    corridor: 'Ballygunge / Gariahat',
    lat: 22.5276,
    lng: 88.3665,
    elevationProfile: 'Low-Lying Stretch',
    baseVulnerability: 0.76,
    drainageClearMinutes: 80,
    typicalCause: 'Suburban rail frontage pools rapidly when intensity crosses 20 mm/hr.',
    advice: 'Avoid lower kerb lanes near the railway bridge during active warnings.',
  },
  {
    id: 'gariahat_underpass',
    name: 'Gariahat / Golpark Stretch',
    area: 'South',
    corridor: 'Gariahat Rd',
    lat: 22.5175,
    lng: 88.3646,
    elevationProfile: 'Moderate Slope',
    baseVulnerability: 0.68,
    drainageClearMinutes: 60,
    typicalCause: 'Slowed surface runoff along Gariahat flyover flank roads.',
    advice: 'Outer flank roads slow down quickly; expect steady bus bunching.',
  },
  {
    id: 'behala',
    name: 'Behala Chowrasta',
    area: 'South-West',
    corridor: 'Diamond Harbour Rd',
    lat: 22.4875,
    lng: 88.3135,
    elevationProfile: 'Very Low Basin',
    baseVulnerability: 0.94,
    drainageClearMinutes: 155,
    typicalCause: 'Persistent flat drainage grade along DH Road and James Long Sarani.',
    advice: 'High risk during sustained rainfall; reschedule non-essential two-wheeler trips.',
  },
  {
    id: 'jadavpur_8b',
    name: 'Jadavpur 8B Crossing',
    area: 'South',
    corridor: 'Raja SC Mullick Rd',
    lat: 22.4992,
    lng: 88.3712,
    elevationProfile: 'Moderate Slope',
    baseVulnerability: 0.64,
    drainageClearMinutes: 65,
    typicalCause: 'Bus terminus puddles and traffic congestion amplify moderate rainfall delays.',
    advice: 'Allow 15–20 min buffer before lab or morning attendance windows.',
  },
  {
    id: 'lake_town',
    name: 'Lake Town / Patipukur',
    area: 'North-East',
    corridor: 'VIP Rd Underpass',
    lat: 22.6038,
    lng: 88.4018,
    elevationProfile: 'Rail Underpass',
    baseVulnerability: 0.86,
    drainageClearMinutes: 105,
    typicalCause: 'Subway sump backs up during heavy back-to-back monsoon spells.',
    advice: 'Bypass Patipukur underpass by taking the upper ring road approach.',
  },
];

export const DEMO_SCENARIOS: Record<RecommendationType, DemoScenario> = {
  GO: {
    id: 'GO',
    label: 'GO — Clear Window',
    shortLabel: 'GO',
    headline: 'Low estimated risk along your route',
    summary: 'Light passing drizzle across central Kolkata. Drainage remains clear across key junctions.',
    defaultOriginId: 'esplanade',
    defaultCollegeId: 'sxc',
    defaultTime: '09:00',
    defaultMode: 'metro',
    rainMultiplier: 0.24,
    weatherTag: 'Light Passing Drizzle',
    humidityPct: 78,
    tideNote: 'Low Hooghly tide · normal discharge',
    rainCells: [
      { lat: 22.58, lng: 88.43, radiusKm: 2.2, intensity: 0.28 },
      { lat: 22.50, lng: 88.38, radiusKm: 1.9, intensity: 0.22 },
    ],
    hourlyPattern: [
      { hourOffset: -2, rainfallMm: 2, riskScore: 14, condition: 'Cloudy', windKmh: 9 },
      { hourOffset: -1, rainfallMm: 3, riskScore: 16, condition: 'Light Drizzle', windKmh: 11 },
      { hourOffset: 0, rainfallMm: 4, riskScore: 18, condition: 'Light Drizzle', windKmh: 12 },
      { hourOffset: 1, rainfallMm: 6, riskScore: 22, condition: 'Spotty Rain', windKmh: 13 },
      { hourOffset: 2, rainfallMm: 5, riskScore: 20, condition: 'Light Drizzle', windKmh: 11 },
      { hourOffset: 3, rainfallMm: 3, riskScore: 15, condition: 'Overcast', windKmh: 9 },
      { hourOffset: 4, rainfallMm: 2, riskScore: 12, condition: 'Overcast', windKmh: 8 },
      { hourOffset: 5, rainfallMm: 4, riskScore: 16, condition: 'Spotty Rain', windKmh: 10 },
      { hourOffset: 6, rainfallMm: 1, riskScore: 10, condition: 'Partly Cloudy', windKmh: 7 },
    ],
  },
  WAIT: {
    id: 'WAIT',
    label: 'WAIT — Heavy Cell Passing',
    shortLabel: 'WAIT',
    headline: 'Temporary heavy rainfall peak ahead',
    summary: 'A short convective band brings 32 mm/hr near College Street and Amherst St before tapering off.',
    defaultOriginId: 'sealdah',
    defaultCollegeId: 'presidency',
    defaultTime: '09:30',
    defaultMode: 'bus',
    rainMultiplier: 0.64,
    weatherTag: 'Convective Squall Cell',
    humidityPct: 89,
    tideNote: 'Rising Hooghly tide · slight drain lag',
    rainCells: [
      { lat: 22.576, lng: 88.366, radiusKm: 3.1, intensity: 0.78 },
      { lat: 22.548, lng: 88.372, radiusKm: 2.5, intensity: 0.56 },
      { lat: 22.596, lng: 88.392, radiusKm: 2.4, intensity: 0.62 },
    ],
    hourlyPattern: [
      { hourOffset: -2, rainfallMm: 7, riskScore: 28, condition: 'Light Rain', windKmh: 14 },
      { hourOffset: -1, rainfallMm: 19, riskScore: 49, condition: 'Moderate Rain', windKmh: 21 },
      { hourOffset: 0, rainfallMm: 33, riskScore: 66, condition: 'Heavy Rain', windKmh: 28 },
      { hourOffset: 1, rainfallMm: 16, riskScore: 48, condition: 'Tapering Rain', windKmh: 19 },
      { hourOffset: 2, rainfallMm: 6, riskScore: 24, condition: 'Light Drizzle', windKmh: 12 },
      { hourOffset: 3, rainfallMm: 4, riskScore: 18, condition: 'Cloudy', windKmh: 10 },
      { hourOffset: 4, rainfallMm: 3, riskScore: 15, condition: 'Cloudy', windKmh: 9 },
      { hourOffset: 5, rainfallMm: 5, riskScore: 19, condition: 'Light Drizzle', windKmh: 10 },
      { hourOffset: 6, rainfallMm: 4, riskScore: 17, condition: 'Overcast', windKmh: 8 },
    ],
  },
  RESCHEDULE: {
    id: 'RESCHEDULE',
    label: 'RESCHEDULE — Persistent Risk',
    shortLabel: 'RESCHEDULE',
    headline: 'Persistent severe waterlogging risk',
    summary: 'Slow-moving monsoon trough sustaining 40–52 mm/hr across south & central basins with slow drainage.',
    defaultOriginId: 'behala',
    defaultCollegeId: 'ju',
    defaultTime: '08:30',
    defaultMode: 'bike',
    rainMultiplier: 1.0,
    weatherTag: 'Active Monsoon Trough',
    humidityPct: 96,
    tideNote: 'High Hooghly lock-gate hold · slow runoff',
    rainCells: [
      { lat: 22.495, lng: 88.332, radiusKm: 4.1, intensity: 0.96 },
      { lat: 22.578, lng: 88.366, radiusKm: 3.7, intensity: 0.92 },
      { lat: 22.536, lng: 88.382, radiusKm: 3.4, intensity: 0.85 },
      { lat: 22.596, lng: 88.400, radiusKm: 2.9, intensity: 0.80 },
    ],
    hourlyPattern: [
      { hourOffset: -2, rainfallMm: 28, riskScore: 68, condition: 'Heavy Rain', windKmh: 27 },
      { hourOffset: -1, rainfallMm: 42, riskScore: 81, condition: 'Downpour', windKmh: 34 },
      { hourOffset: 0, rainfallMm: 52, riskScore: 90, condition: 'Severe Rain', windKmh: 39 },
      { hourOffset: 1, rainfallMm: 46, riskScore: 86, condition: 'Downpour', windKmh: 36 },
      { hourOffset: 2, rainfallMm: 38, riskScore: 79, condition: 'Heavy Rain', windKmh: 31 },
      { hourOffset: 3, rainfallMm: 29, riskScore: 69, condition: 'Heavy Rain', windKmh: 26 },
      { hourOffset: 4, rainfallMm: 18, riskScore: 54, condition: 'Moderate Rain', windKmh: 20 },
      { hourOffset: 5, rainfallMm: 11, riskScore: 39, condition: 'Light Rain', windKmh: 15 },
      { hourOffset: 6, rainfallMm: 8, riskScore: 32, condition: 'Light Drizzle', windKmh: 12 },
    ],
  },
};

export const MODE_META: Record<
  CommuteMode,
  { label: string; shortLabel: string; vulnerabilityFactor: number; speedKmh: number; note: string }
> = {
  metro: {
    label: 'Metro + Walk',
    shortLabel: 'Metro',
    vulnerabilityFactor: 0.58,
    speedKmh: 26,
    note: 'Shielded from surface flooding except station approaches.',
  },
  bus: {
    label: 'Public Bus',
    shortLabel: 'Bus',
    vulnerabilityFactor: 0.94,
    speedKmh: 18,
    note: 'Sensitive to low-lying junction congestion and diversions.',
  },
  cab: {
    label: 'Cab / Auto',
    shortLabel: 'Cab',
    vulnerabilityFactor: 0.88,
    speedKmh: 21,
    note: 'Can reroute dynamically but faces surge and slow lane pooling.',
  },
  bike: {
    label: 'Two-Wheeler / Walk',
    shortLabel: 'Bike',
    vulnerabilityFactor: 1.18,
    speedKmh: 24,
    note: 'Highest exposure to hydroplaning, stalled water, and potholes.',
  },
};

// Distance in km between two GPS points
function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// Minimum distance from point P to segment A-B
function distPointToSegmentKm(p: GeoPoint, a: GeoPoint, b: GeoPoint): number {
  const dx = b.lng - a.lng;
  const dy = b.lat - a.lat;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return haversineKm(p, a);
  let t = ((p.lng - a.lng) * dx + (p.lat - a.lat) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return haversineKm(p, { lat: a.lat + t * dy, lng: a.lng + t * dx });
}

function minDistToRouteKm(p: GeoPoint, route: GeoPoint[]): number {
  let min = Infinity;
  for (let i = 0; i < route.length - 1; i++) {
    const d = distPointToSegmentKm(p, route[i], route[i + 1]);
    if (d < min) min = d;
  }
  return min;
}

// Generate realistic arterial Kolkata waypoints between origin and college
function buildRoutes(origin: LocationNode, college: LocationNode): {
  primary: GeoPoint[];
  alt: GeoPoint[];
} {
  const key = `${origin.id}->${college.id}`;

  // Hand-tuned authentic Kolkata corridors for signature demo pairs
  const presets: Record<string, { primary: GeoPoint[]; alt: GeoPoint[] }> = {
    'esplanade->sxc': {
      primary: [
        { lat: 22.565, lng: 88.352 },
        { lat: 22.559, lng: 88.352 },
        { lat: 22.553, lng: 88.352 },
        { lat: 22.549, lng: 88.356 },
      ],
      alt: [
        { lat: 22.565, lng: 88.352 },
        { lat: 22.562, lng: 88.358 },
        { lat: 22.554, lng: 88.361 },
        { lat: 22.549, lng: 88.356 },
      ],
    },
    'sealdah->presidency': {
      primary: [
        { lat: 22.566, lng: 88.370 },
        { lat: 22.573, lng: 88.369 },
        { lat: 22.5778, lng: 88.3688 },
        { lat: 22.576, lng: 88.363 },
      ],
      alt: [
        { lat: 22.566, lng: 88.370 },
        { lat: 22.565, lng: 88.361 },
        { lat: 22.565, lng: 88.352 },
        { lat: 22.572, lng: 88.358 },
        { lat: 22.576, lng: 88.363 },
      ],
    },
    'behala->ju': {
      primary: [
        { lat: 22.487, lng: 88.313 },
        { lat: 22.498, lng: 88.319 },
        { lat: 22.502, lng: 88.334 },
        { lat: 22.501, lng: 88.353 },
        { lat: 22.499, lng: 88.371 },
      ],
      alt: [
        { lat: 22.487, lng: 88.313 },
        { lat: 22.512, lng: 88.320 },
        { lat: 22.517, lng: 88.346 },
        { lat: 22.519, lng: 88.365 },
        { lat: 22.499, lng: 88.371 },
      ],
    },
    'howrah->cu': {
      primary: [
        { lat: 22.583, lng: 88.343 },
        { lat: 22.5842, lng: 88.3495 },
        { lat: 22.581, lng: 88.356 },
        { lat: 22.5752, lng: 88.3618 },
      ],
      alt: [
        { lat: 22.583, lng: 88.343 },
        { lat: 22.576, lng: 88.346 },
        { lat: 22.569, lng: 88.353 },
        { lat: 22.5752, lng: 88.3618 },
      ],
    },
  };

  if (presets[key]) return presets[key];

  // Dynamic curved arterial synthesis connecting arbitrary origin -> college
  const o: GeoPoint = { lat: origin.lat, lng: origin.lng };
  const c: GeoPoint = { lat: college.lat, lng: college.lng };
  const midLat = (o.lat + c.lat) / 2;
  const midLng = (o.lng + c.lng) / 2;
  const dLat = c.lat - o.lat;
  const dLng = c.lng - o.lng;

  // Primary route leans slightly along urban grid
  const p1: GeoPoint = { lat: o.lat + dLat * 0.35, lng: o.lng + dLng * 0.2 };
  const p2: GeoPoint = { lat: midLat + dLng * 0.14, lng: midLng - dLat * 0.12 };
  const p3: GeoPoint = { lat: o.lat + dLat * 0.75, lng: o.lng + dLng * 0.8 };

  // Alternative route swings to the opposite corridor (e.g., Metro/Bypass side)
  const a1: GeoPoint = { lat: o.lat + dLat * 0.18, lng: o.lng + dLng * 0.42 };
  const a2: GeoPoint = { lat: midLat - dLng * 0.18, lng: midLng + dLat * 0.16 };
  const a3: GeoPoint = { lat: o.lat + dLat * 0.82, lng: o.lng + dLng * 0.65 };

  return {
    primary: [o, p1, p2, p3, c],
    alt: [o, a1, a2, a3, c],
  };
}

function addMinutesToTime(hhmm: string, minsToAdd: number): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number.isFinite(Number(hStr)) ? Number(hStr) : 9;
  const m = Number.isFinite(Number(mStr)) ? Number(mStr) : 0;
  const total = ((h * 60 + m + minsToAdd) % 1440 + 1440) % 1440;
  const outH = Math.floor(total / 60);
  const outM = total % 60;
  return `${String(outH).padStart(2, '0')}:${String(outM).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr12 = h % 12 === 0 ? 12 : h % 12;
  return `${hr12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function computeHotspotStatesForHour(
  scenario: DemoScenario,
  hourRainfallMm: number,
  primaryRoute: GeoPoint[],
  altRoute: GeoPoint[]
): ComputedHotspotState[] {
  // Intensity normalized against 52 mm/hr severe benchmark
  const rainFactor = Math.min(1.15, Math.max(0.08, hourRainfallMm / 44));

  return WATERLOGGING_HOTSPOTS.map((h) => {
    const rawDepth = h.baseVulnerability * rainFactor * 38;
    const depthCm = Math.round(rawDepth);
    const severity: HotspotSeverity =
      depthCm >= 20 ? 'high' : depthCm >= 10 ? 'moderate' : 'low';
    const onPrimaryRoute = minDistToRouteKm(h, primaryRoute) <= 1.25;
    const onAltRoute = minDistToRouteKm(h, altRoute) <= 1.15;
    const estimatedDelayMin =
      severity === 'high'
        ? Math.round(12 + h.baseVulnerability * 14)
        : severity === 'moderate'
        ? Math.round(5 + h.baseVulnerability * 7)
        : 0;

    const statusNote =
      severity === 'high'
        ? `Estimated ${depthCm} cm pooling · slow two-wheelers & buses`
        : severity === 'moderate'
        ? `Estimated ${depthCm} cm shallow pooling · expect lane slowdown`
        : depthCm > 2
        ? `Damp surface (${depthCm} cm puddles) · normal clearance`
        : 'Surface clear · normal drainage';

    return {
      ...h,
      depthCm,
      severity,
      onPrimaryRoute,
      onAltRoute,
      estimatedDelayMin,
      statusNote,
    };
  });
}

export function analyseJourney(request: JourneyRequest): RouteAnalysis {
  const origin =
    ORIGIN_LOCATIONS.find((l) => l.id === request.originId) ?? ORIGIN_LOCATIONS[2];
  const college =
    COLLEGE_DESTINATIONS.find((c) => c.id === request.collegeId) ?? COLLEGE_DESTINATIONS[2];
  const scenario = DEMO_SCENARIOS[request.scenarioId];
  const modeMeta = MODE_META[request.mode];

  const { primary, alt } = buildRoutes(origin, college);

  // Calculate route length
  let dist = 0;
  for (let i = 0; i < primary.length - 1; i++) {
    dist += haversineKm(primary[i], primary[i + 1]);
  }
  const distanceKm = Math.max(1.8, Math.round(dist * 1.22 * 10) / 10);
  const baseDurationMin = Math.max(11, Math.round((distanceKm / modeMeta.speedKmh) * 60 + 5));

  // Build hourly labels anchored around requested departure time
  const hourlyForecast: HourlyForecastPoint[] = scenario.hourlyPattern.map((p) => {
    const timeStr = addMinutesToTime(request.time, p.hourOffset * 60);
    return {
      ...p,
      label: timeStr,
    };
  });

  const activeHourIndex = 2; // hourOffset === 0
  const departureRainfallMm = hourlyForecast[activeHourIndex].rainfallMm;
  const peakRainfallMm = Math.max(...hourlyForecast.map((h) => h.rainfallMm));

  const allHotspots = computeHotspotStatesForHour(
    scenario,
    departureRainfallMm,
    primary,
    alt
  );
  const intersectedHotspots = allHotspots
    .filter((h) => h.onPrimaryRoute)
    .sort((a, b) => b.depthCm - a.depthCm);

  // Compute route risk score combining scenario rain, hotspots on route, and mode exposure
  const avgHotspotVuln =
    intersectedHotspots.length > 0
      ? intersectedHotspots.reduce((acc, h) => acc + h.baseVulnerability, 0) /
        intersectedHotspots.length
      : 0.48;

  const baselineScore = scenario.hourlyPattern[activeHourIndex].riskScore;
  const hotspotBoost = intersectedHotspots.filter((h) => h.severity === 'high').length * 5;
  const rawScore =
    baselineScore * 0.72 +
    avgHotspotVuln * 22 * scenario.rainMultiplier +
    hotspotBoost;
  const modeAdjusted = rawScore * (0.76 + (modeMeta.vulnerabilityFactor - 0.58) * 0.48);

  // Keep scenario verdict clear and deterministic for faculty demo while staying sensitive to inputs
  let riskScore = Math.max(10, Math.min(96, Math.round(modeAdjusted)));
  if (scenario.id === 'GO') {
    riskScore = Math.min(34, Math.max(12, riskScore));
  } else if (scenario.id === 'WAIT') {
    riskScore = Math.min(72, Math.max(46, riskScore));
  } else {
    riskScore = Math.min(96, Math.max(76, riskScore));
  }

  const recommendation: RecommendationType =
    riskScore >= 74 ? 'RESCHEDULE' : riskScore >= 42 ? 'WAIT' : 'GO';

  const riskLabel: RouteAnalysis['riskLabel'] =
    riskScore >= 74
      ? 'High'
      : riskScore >= 56
      ? 'Elevated'
      : riskScore >= 38
      ? 'Moderate'
      : 'Low';

  const rainDelayMin =
    recommendation === 'RESCHEDULE'
      ? Math.round(24 + intersectedHotspots.length * 7)
      : recommendation === 'WAIT'
      ? Math.round(11 + intersectedHotspots.length * 4)
      : Math.round(2 + intersectedHotspots.length * 1);

  const totalDurationMin = baseDurationMin + rainDelayMin;
  const altRouteDurationMin = Math.max(
    baseDurationMin + 3,
    totalDurationMin - (recommendation === 'GO' ? 0 : 8)
  );
  const altRouteRiskScore = Math.max(
    8,
    riskScore - (request.mode === 'metro' ? 8 : 16)
  );

  // Suggested departure window logic
  let suggestedDepartureTime = request.time;
  let suggestedDeltaLabel = 'Leave as planned';
  let suggestedReason = `Forecast remains light (${departureRainfallMm} mm/hr) across your ${baseDurationMin} min commute.`;
  let verdictTitle = 'Clear to go now';
  let verdictBody = `Light rainfall keeps major stretches between ${origin.shortName} and ${college.shortName} well drained. Normal travel buffer is sufficient.`;
  let altRouteTip = `Direct ${modeMeta.shortLabel} corridor is optimal. Keep an umbrella ready near station exits.`;

  if (recommendation === 'WAIT') {
    suggestedDepartureTime = addMinutesToTime(request.time, 90);
    suggestedDeltaLabel = 'Wait 1 hr 30 min';
    const laterRain = hourlyForecast[4]?.rainfallMm ?? 6;
    suggestedReason = `Short convective cell eases from ${departureRainfallMm} mm/hr to ${laterRain} mm/hr by ${formatTime12h(
      suggestedDepartureTime
    )}.`;
    verdictTitle = 'Wait for the rain cell to pass';
    verdictBody = `A heavy 60–90 minute burst increases waterlogging risk near ${
      intersectedHotspots[0]?.name ?? 'low-lying crossings'
    }. Delaying departure cuts estimated risk substantially.`;
    altRouteTip = `If attendance is mandatory, shift to ${college.nearestMetro ?? 'Metro Blue Line'} to bypass surface pooling.`;
  } else if (recommendation === 'RESCHEDULE') {
    suggestedDepartureTime = addMinutesToTime(request.time, 300);
    suggestedDeltaLabel = 'Shift +5 hrs (or next AM)';
    const eveningRain = hourlyForecast[7]?.rainfallMm ?? 11;
    suggestedReason = `Monsoon trough persists for 3–4 hours before dropping to ${eveningRain} mm/hr after ${formatTime12h(
      suggestedDepartureTime
    )}.`;
    verdictTitle = 'Reschedule non-essential travel';
    verdictBody = `Sustained downpour (${departureRainfallMm} mm/hr) and slow drainage put ${
      intersectedHotspots[0]?.name ?? 'key arterial stretches'
    } at high waterlogging risk. Avoid two-wheeler travel and consider attending remotely or shifting to the evening window.`;
    altRouteTip = `Metro-assisted alternative reduces exposure to ~${altRouteRiskScore}/100 compared to surface roads.`;
  }

  const factors: RouteAnalysis['factors'] = [
    {
      label: 'Departure rainfall',
      value: `${departureRainfallMm} mm/hr`,
      detail: `${scenario.weatherTag} · Peak ${peakRainfallMm} mm/hr in window`,
      tone:
        departureRainfallMm >= 35
          ? 'danger'
          : departureRainfallMm >= 18
          ? 'warn'
          : 'good',
    },
    {
      label: 'Hotspots on route',
      value: `${intersectedHotspots.length} flagged`,
      detail:
        intersectedHotspots.length > 0
          ? intersectedHotspots
              .slice(0, 2)
              .map((h) => h.name)
              .join(', ')
          : 'No major low-lying junctions intersected',
      tone:
        intersectedHotspots.some((h) => h.severity === 'high')
          ? 'danger'
          : intersectedHotspots.some((h) => h.severity === 'moderate')
          ? 'warn'
          : 'good',
    },
    {
      label: 'Drainage context',
      value: `${scenario.humidityPct}% RH`,
      detail: scenario.tideNote,
      tone:
        recommendation === 'RESCHEDULE'
          ? 'danger'
          : recommendation === 'WAIT'
          ? 'warn'
          : 'neutral',
    },
    {
      label: 'Commute mode exposure',
      value: modeMeta.label,
      detail: modeMeta.note,
      tone: request.mode === 'bike' && recommendation !== 'GO' ? 'danger' : request.mode === 'metro' ? 'good' : 'neutral',
    },
  ];

  return {
    recommendation,
    riskScore,
    riskLabel,
    baseDurationMin,
    rainDelayMin,
    totalDurationMin,
    distanceKm,
    suggestedDepartureTime,
    suggestedDeltaLabel,
    suggestedReason,
    verdictTitle,
    verdictBody,
    altRouteTip,
    altRouteDurationMin,
    altRouteRiskScore,
    primaryRoute: primary,
    altRoute: alt,
    peakRainfallMm,
    departureRainfallMm,
    intersectedHotspots,
    allHotspots,
    hourlyForecast,
    factors,
    activeHourIndex,
  };
}
