import { useState, useEffect } from 'react';
import { Home, Dumbbell, Scale, Settings } from 'lucide-react';
import SetupWizard from './components/SetupWizard';
import HomePage from './pages/HomePage';
import WeightPage from './pages/WeightPage';
import TrainingPage from './pages/TrainingPage';
import SettingsPage from './pages/SettingsPage';
import { getSettings } from './db';
import type { UserSettings, TabType } from './types';

function App() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabType>('home');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('diet-api-key') || '');

  useEffect(() => {
    getSettings().then((s) => {
      if (s) setSettings(s);
      setLoading(false);
    });
  }, []);

  function handleApiKeyChange(key: string) {
    setApiKey(key);
    localStorage.setItem('diet-api-key', key);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-200 border-t-emerald-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-sm">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!settings) {
    return <SetupWizard onComplete={setSettings} />;
  }

  const tabs: { key: TabType; icon: typeof Home; label: string }[] = [
    { key: 'home', icon: Home, label: 'ホーム' },
    { key: 'weight', icon: Scale, label: '体重' },
    { key: 'training', icon: Dumbbell, label: '筋トレ' },
    { key: 'settings', icon: Settings, label: '設定' },
  ];

  return (
    <div className="min-h-screen bg-[#f8faf9] pb-20">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">🥗</span>
            RecDiet
          </h1>
          <div className="text-right">
            <p className="text-xs text-gray-400">目標カロリー</p>
            <p className="text-sm font-bold text-emerald-600">{settings.targetCalories} kcal</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-4">
        {tab === 'home' && <HomePage settings={settings} apiKey={apiKey} />}
        {tab === 'weight' && <WeightPage settings={settings} />}
        {tab === 'training' && <TrainingPage settings={settings} />}
        {tab === 'settings' && (
          <SettingsPage
            settings={settings}
            apiKey={apiKey}
            onApiKeyChange={handleApiKeyChange}
            onSettingsChange={setSettings}
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 z-50">
        <div className="max-w-lg mx-auto flex" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {tabs.map(({ key, icon: Icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 flex flex-col items-center gap-0.5 py-2 pt-2.5 transition-colors ${
                tab === key ? 'text-emerald-500' : 'text-gray-400'
              }`}
            >
              <Icon size={22} strokeWidth={tab === key ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default App;
