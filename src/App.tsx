import { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { HotspotsExplorer } from './components/HotspotsExplorer';
import { JourneyPlanner } from './components/JourneyPlanner';
import { LandingPage } from './components/LandingPage';
import { AppView, Navbar } from './components/Navbar';
import {
  DEMO_SCENARIOS,
  JourneyRequest,
  RecommendationType,
} from './data/kolkataData';

function getDefaultDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('landing');
  const [focusHotspotId, setFocusHotspotId] = useState<string | null>(null);

  const [journey, setJourney] = useState<JourneyRequest>(() => {
    const initialScenario = DEMO_SCENARIOS.WAIT;
    return {
      originId: initialScenario.defaultOriginId,
      collegeId: initialScenario.defaultCollegeId,
      date: getDefaultDate(),
      time: initialScenario.defaultTime,
      mode: initialScenario.defaultMode,
      scenarioId: initialScenario.id,
    };
  });

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScenario = (scenarioId: RecommendationType) => {
    const sc = DEMO_SCENARIOS[scenarioId];
    setJourney((prev) => ({
      ...prev,
      scenarioId,
      originId: sc.defaultOriginId,
      collegeId: sc.defaultCollegeId,
      time: sc.defaultTime,
      mode: sc.defaultMode,
    }));
    setFocusHotspotId(null);
    navigateTo('dashboard');
  };

  const handleDashboardScenarioSwitch = (scenarioId: RecommendationType) => {
    const sc = DEMO_SCENARIOS[scenarioId];
    setJourney((prev) => ({
      ...prev,
      scenarioId,
      originId: sc.defaultOriginId,
      collegeId: sc.defaultCollegeId,
      time: sc.defaultTime,
      mode: sc.defaultMode,
    }));
  };

  const handleApplySuggestedTime = (newTime: string) => {
    setJourney((prev) => ({
      ...prev,
      time: newTime,
      // Applying the suggested safer window transitions the simulated outlook to GO
      scenarioId: 'GO',
    }));
  };

  const handleInspectHotspot = (hotspotId: string) => {
    setFocusHotspotId(hotspotId);
    navigateTo('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5]">
      <Navbar
        activeView={activeView}
        onNavigate={navigateTo}
        onPlanClick={() => navigateTo('planner')}
      />

      <main>
        {activeView === 'landing' && (
          <LandingPage
            onPlanJourney={() => navigateTo('planner')}
            onOpenScenario={handleOpenScenario}
            onOpenHotspots={() => navigateTo('hotspots')}
          />
        )}

        {activeView === 'planner' && (
          <JourneyPlanner
            journey={journey}
            onChange={setJourney}
            onAnalyse={(next) => {
              setJourney(next);
              setFocusHotspotId(null);
              navigateTo('dashboard');
            }}
          />
        )}

        {activeView === 'dashboard' && (
          <Dashboard
            journey={journey}
            initialHotspotId={focusHotspotId}
            onScenarioChange={handleDashboardScenarioSwitch}
            onApplySuggestedTime={handleApplySuggestedTime}
            onEditJourney={() => navigateTo('planner')}
            onViewAllHotspots={() => navigateTo('hotspots')}
          />
        )}

        {activeView === 'hotspots' && (
          <HotspotsExplorer
            journey={journey}
            onScenarioChange={handleDashboardScenarioSwitch}
            onInspectOnMap={handleInspectHotspot}
          />
        )}
      </main>
    </div>
  );
}
