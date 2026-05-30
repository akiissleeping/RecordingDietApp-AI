import { useState, useEffect } from 'react';
import { Scale, TrendingDown, Target } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import { addWeight, getWeightHistory } from '../db';
import { formatDate } from '../utils/calc';
import type { UserSettings } from '../types';

interface Props {
  settings: UserSettings;
}

export default function WeightPage({ settings }: Props) {
  const [weight, setWeight] = useState('');
  const [history, setHistory] = useState<{ date: string; weight: number }[]>([]);

  async function loadHistory() {
    const data = await getWeightHistory(30);
    setHistory(data.map((d) => ({
      date: d.date.slice(5),
      weight: d.weight,
    })));
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleRecord() {
    if (!weight) return;
    await addWeight({
      date: formatDate(new Date()),
      weight: parseFloat(weight),
      createdAt: new Date(),
    });
    setWeight('');
    loadHistory();
  }

  const latestWeight = history.length > 0 ? history[history.length - 1].weight : settings.currentWeight;
  const startWeight = history.length > 0 ? history[0].weight : settings.currentWeight;
  const diff = latestWeight - startWeight;
  const toGoal = latestWeight - settings.targetWeight;

  const chartMin = Math.floor(Math.min(settings.targetWeight, ...history.map(h => h.weight)) - 1);
  const chartMax = Math.ceil(Math.max(settings.currentWeight, ...history.map(h => h.weight)) + 1);

  return (
    <div className="pb-4 space-y-4">
      {/* Weight Input */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <h2 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <Scale size={18} className="text-emerald-500" />
          体重を記録
        </h2>
        <div className="flex gap-3">
          <input
            type="number"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder={String(latestWeight)}
            className="flex-1 p-3 rounded-xl border border-gray-200 text-lg bg-gray-50"
          />
          <span className="self-center text-gray-400 font-medium">kg</span>
          <button
            onClick={handleRecord}
            disabled={!weight}
            className="px-6 py-3 rounded-xl bg-emerald-500 text-white font-medium disabled:opacity-40 active:scale-98 transition-transform"
          >
            記録
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-3 text-center shadow-sm border border-gray-50">
          <Scale size={16} className="mx-auto text-emerald-500 mb-1" />
          <p className="text-lg font-bold text-gray-800">{latestWeight}</p>
          <p className="text-xs text-gray-400">現在</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center shadow-sm border border-gray-50">
          <TrendingDown size={16} className={`mx-auto mb-1 ${diff <= 0 ? 'text-emerald-500' : 'text-red-400'}`} />
          <p className={`text-lg font-bold ${diff <= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {diff > 0 ? '+' : ''}{diff.toFixed(1)}
          </p>
          <p className="text-xs text-gray-400">変化</p>
        </div>
        <div className="bg-white rounded-2xl p-3 text-center shadow-sm border border-gray-50">
          <Target size={16} className="mx-auto text-blue-500 mb-1" />
          <p className="text-lg font-bold text-gray-800">{settings.targetWeight}</p>
          <p className="text-xs text-gray-400">
            あと {toGoal > 0 ? toGoal.toFixed(1) : '0'} kg
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <h2 className="font-bold text-gray-800 mb-4">体重推移</h2>
        {history.length > 1 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#9ca3af" />
              <YAxis domain={[chartMin, chartMax]} tick={{ fontSize: 11 }} stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(val) => [`${val} kg`, '体重']}
              />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ fill: '#10b981', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <p className="text-sm">2日以上記録するとグラフが表示されます</p>
          </div>
        )}
      </div>
    </div>
  );
}
