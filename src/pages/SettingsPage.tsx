import { useState } from 'react';
import { Download, Upload, Key, Trash2 } from 'lucide-react';
import { exportAllData, importAllData, saveSettings } from '../db';
import { buildSettings } from '../utils/calc';
import type { UserSettings } from '../types';

interface Props {
  settings: UserSettings;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  onSettingsChange: (settings: UserSettings) => void;
}

export default function SettingsPage({ settings, apiKey, onApiKeyChange, onSettingsChange }: Props) {
  const [showApiInput, setShowApiInput] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(apiKey);
  const [importing, setImporting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [gender, setGender] = useState(settings.gender);
  const [height, setHeight] = useState(String(settings.height));
  const [age, setAge] = useState(String(settings.age));
  const [currentWeight, setCurrentWeight] = useState(String(settings.currentWeight));
  const [targetWeight, setTargetWeight] = useState(String(settings.targetWeight));
  const [targetDate, setTargetDate] = useState(settings.targetDate);
  const [dietPlan, setDietPlan] = useState(settings.dietPlan);
  const [exerciseEnv, setExerciseEnv] = useState(settings.exerciseEnv);

  async function handleExport() {
    const json = await exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      await importAllData(text);
      window.location.reload();
    } catch (err) {
      alert('インポートに失敗しました。ファイルを確認してください。');
    }
    setImporting(false);
  }

  async function handleSaveSettings() {
    const newSettings = buildSettings(
      gender,
      parseFloat(height),
      parseInt(age),
      parseFloat(currentWeight),
      parseFloat(targetWeight),
      targetDate,
      dietPlan,
      exerciseEnv
    );
    await saveSettings(newSettings);
    onSettingsChange(newSettings);
    setEditing(false);
  }

  function handleClearData() {
    if (window.confirm('すべてのデータを削除しますか？この操作は取り消せません。')) {
      if (window.confirm('本当に削除しますか？')) {
        indexedDB.deleteDatabase('RecordingDietDB');
        localStorage.clear();
        window.location.reload();
      }
    }
  }

  return (
    <div className="pb-4 space-y-4">
      {/* Current Settings */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-800">プロフィール設定</h2>
          <button
            onClick={() => setEditing(!editing)}
            className="text-sm text-emerald-600 font-medium"
          >
            {editing ? 'キャンセル' : '編集'}
          </button>
        </div>

        {editing ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              {(['male', 'female', 'other'] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                    gender === g ? 'bg-emerald-500 text-white' : 'bg-gray-50 text-gray-500'
                  }`}
                >
                  {g === 'male' ? '男性' : g === 'female' ? '女性' : 'その他'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">身長(cm)</span>
                <input type="number" value={height} onChange={e => setHeight(e.target.value)} className="p-2 rounded-lg border border-gray-200 text-sm bg-gray-50" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">年齢</span>
                <input type="number" value={age} onChange={e => setAge(e.target.value)} className="p-2 rounded-lg border border-gray-200 text-sm bg-gray-50" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">現在体重(kg)</span>
                <input type="number" step="0.1" value={currentWeight} onChange={e => setCurrentWeight(e.target.value)} className="p-2 rounded-lg border border-gray-200 text-sm bg-gray-50" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs text-gray-400">目標体重(kg)</span>
                <input type="number" step="0.1" value={targetWeight} onChange={e => setTargetWeight(e.target.value)} className="p-2 rounded-lg border border-gray-200 text-sm bg-gray-50" />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-gray-400">目標期限</span>
              <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)} className="p-2 rounded-lg border border-gray-200 text-sm bg-gray-50" />
            </label>
            <div className="flex gap-2">
              <button onClick={() => setDietPlan('high-protein')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${dietPlan === 'high-protein' ? 'bg-emerald-500 text-white' : 'bg-gray-50 text-gray-500'}`}>高タンパク</button>
              <button onClick={() => setDietPlan('balanced')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${dietPlan === 'balanced' ? 'bg-emerald-500 text-white' : 'bg-gray-50 text-gray-500'}`}>バランス</button>
            </div>
            <div className="flex gap-2">
              {(['gym', 'home', 'none'] as const).map(e => (
                <button key={e} onClick={() => setExerciseEnv(e)} className={`flex-1 py-2 rounded-lg text-sm font-medium ${exerciseEnv === e ? 'bg-emerald-500 text-white' : 'bg-gray-50 text-gray-500'}`}>
                  {e === 'gym' ? 'ジム' : e === 'home' ? '自宅' : 'なし'}
                </button>
              ))}
            </div>
            <button onClick={handleSaveSettings} className="w-full py-3 rounded-xl bg-emerald-500 text-white font-medium active:scale-98 transition-transform">
              保存する
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {[
              ['性別', settings.gender === 'male' ? '男性' : settings.gender === 'female' ? '女性' : 'その他'],
              ['身長', `${settings.height} cm`],
              ['年齢', `${settings.age} 歳`],
              ['目標体重', `${settings.targetWeight} kg`],
              ['方針', settings.dietPlan === 'high-protein' ? '高タンパク型' : 'バランス型'],
              ['運動', settings.exerciseEnv === 'gym' ? 'ジム' : settings.exerciseEnv === 'home' ? '自宅' : 'なし'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm font-medium text-gray-800">{value}</span>
              </div>
            ))}
            <div className="pt-2 mt-2 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-1">1日の目標</p>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div><p className="text-sm font-bold text-red-400">{settings.targetCalories}</p><p className="text-xs text-gray-400">kcal</p></div>
                <div><p className="text-sm font-bold text-blue-400">{settings.targetProtein}g</p><p className="text-xs text-gray-400">P</p></div>
                <div><p className="text-sm font-bold text-amber-400">{settings.targetFat}g</p><p className="text-xs text-gray-400">F</p></div>
                <div><p className="text-sm font-bold text-emerald-500">{settings.targetCarb}g</p><p className="text-xs text-gray-400">C</p></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* API Key */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <button
          onClick={() => setShowApiInput(!showApiInput)}
          className="flex items-center gap-2 w-full"
        >
          <Key size={18} className="text-emerald-500" />
          <span className="font-bold text-gray-800 flex-1 text-left">AI食事分析</span>
          <span className="text-xs text-gray-400">
            {apiKey ? '設定済み' : '未設定'}
          </span>
        </button>
        {showApiInput && (
          <div className="mt-3 space-y-2">
            <p className="text-xs text-gray-400">
              Anthropic APIキーを設定すると、食事の写真からAIがカロリーを推定します
            </p>
            <input
              type="password"
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              placeholder="sk-ant-..."
              className="w-full p-2.5 rounded-lg border border-gray-200 text-sm bg-gray-50 font-mono"
            />
            <button
              onClick={() => {
                onApiKeyChange(tempApiKey);
                setShowApiInput(false);
              }}
              className="w-full py-2.5 rounded-lg bg-emerald-500 text-white text-sm font-medium"
            >
              保存
            </button>
          </div>
        )}
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50 space-y-3">
        <h2 className="font-bold text-gray-800">データ管理</h2>
        <button
          onClick={handleExport}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-50 text-gray-700 active:bg-gray-100 transition-colors"
        >
          <Download size={18} className="text-emerald-500" />
          <span className="font-medium text-sm">バックアップをダウンロード</span>
        </button>
        <label className="w-full flex items-center gap-3 p-3 rounded-xl bg-gray-50 text-gray-700 cursor-pointer active:bg-gray-100 transition-colors">
          <Upload size={18} className="text-blue-500" />
          <span className="font-medium text-sm">
            {importing ? 'インポート中...' : 'バックアップを復元'}
          </span>
          <input type="file" accept=".json" onChange={handleImport} className="hidden" />
        </label>
        <button
          onClick={handleClearData}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-red-50 text-red-600 active:bg-red-100 transition-colors"
        >
          <Trash2 size={18} />
          <span className="font-medium text-sm">すべてのデータを削除</span>
        </button>
      </div>
    </div>
  );
}
