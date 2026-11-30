import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { LandingPage } from './views/LandingPage';
import { OverviewView } from './views/OverviewView';
import { DatasetsView } from './views/DatasetsView';
import { ExplorerView } from './views/ExplorerView';
import { CleaningView } from './views/CleaningView';
import { ModelStudioView } from './views/ModelStudioView';
import { PredictionView } from './views/PredictionView';
import { BatchPredictionView } from './views/BatchPredictionView';
import { AgriMallView } from './views/AgriMallView';
import { ForecastView } from './views/ForecastView';
import { HistoryView } from './views/HistoryView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';
import { Dataset, OverviewKPIs } from './types';
import { api } from './services/api';

export function App() {
  const [currentView, setCurrentView] = useState<string>(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('view');
      if (p) return p;
    } catch {}
    return 'landing';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [overviewData, setOverviewData] = useState<OverviewKPIs | null>(null);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [activeDataset, setActiveDataset] = useState<Dataset | undefined>(undefined);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [overviewRes, datasetsRes] = await Promise.all([
        api.getOverview().catch(() => null),
        api.getDatasets().catch(() => [])
      ]);

      if (overviewRes) {
        setOverviewData(overviewRes);
        setActiveDataset(overviewRes.active_dataset);
      }

      if (datasetsRes) {
        setDatasets(datasetsRes);
        if (!overviewRes?.active_dataset && datasetsRes.length > 0) {
          const active = datasetsRes.find((d) => d.is_active) || datasetsRes[0];
          setActiveDataset(active);
        }
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleSelectDataset = async (datasetId: string) => {
    try {
      const activated = await api.activateDataset(datasetId);
      setActiveDataset(activated);
      setDatasets((prev) => prev.map((d) => ({ ...d, is_active: d.id === datasetId })));
      // Refresh overview
      const ov = await api.getOverview();
      setOverviewData(ov);
    } catch (err: any) {
      alert(`Activation failed: ${err.message}`);
    }
  };

  // If on Landing Page, render Landing Page directly
  if (currentView === 'landing') {
    return (
      <LandingPage
        onEnterDashboard={(view = 'overview') => setCurrentView(view)}
        kpis={overviewData?.kpis}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#060b08] text-white flex">
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        onSelectView={(view) => setCurrentView(view)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        bestModelName={overviewData?.kpis?.best_model_name}
      />

      {/* Top Navigation */}
      <Navbar
        datasets={datasets}
        activeDataset={activeDataset}
        onSelectDataset={handleSelectDataset}
        onNavigateHome={() => setCurrentView('landing')}
        bestModelName={overviewData?.kpis?.best_model_name}
        bestModelR2={overviewData?.kpis?.best_model_r2}
        sidebarCollapsed={sidebarCollapsed}
      />

      {/* Main Content Area */}
      <main
        className={`flex-1 transition-all duration-300 pt-20 px-6 sm:px-8 max-w-[1600px] mx-auto min-h-screen ${
          sidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {currentView === 'overview' && <OverviewView onNavigate={(v) => setCurrentView(v)} />}
        {currentView === 'datasets' && (
          <DatasetsView
            onDatasetActivated={(d) => {
              setActiveDataset(d);
              loadInitialData();
            }}
          />
        )}
        {currentView === 'explorer' && <ExplorerView activeDataset={activeDataset} />}
        {currentView === 'cleaning' && (
          <CleaningView
            activeDataset={activeDataset}
            onDatasetCleaned={() => loadInitialData()}
          />
        )}
        {currentView === 'models' && <ModelStudioView activeDataset={activeDataset} />}
        {currentView === 'prediction' && (
          <PredictionView onSavedToHistory={() => loadInitialData()} />
        )}
        {currentView === 'batch' && <BatchPredictionView />}
        {currentView === 'agrimall' && <AgriMallView />}
        {currentView === 'forecast' && <ForecastView />}
        {currentView === 'history' && <HistoryView />}
        {currentView === 'reports' && <ReportsView activeDataset={activeDataset} />}
        {currentView === 'settings' && <SettingsView />}
      </main>
    </div>
  );
}

export default App;
