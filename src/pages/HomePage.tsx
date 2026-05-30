import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PFCBar from '../components/PFCBar';
import MealForm from '../components/MealForm';
import MealList from '../components/MealList';
import { getMealsByDate, getWeightByDate } from '../db';
import { formatDate } from '../utils/calc';
import type { UserSettings, Meal } from '../types';

interface Props {
  settings: UserSettings;
  apiKey: string;
}

export default function HomePage({ settings, apiKey }: Props) {
  const [date, setDate] = useState(formatDate(new Date()));
  const [meals, setMeals] = useState<Meal[]>([]);
  const [todayWeight, setTodayWeight] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    const [m, w] = await Promise.all([
      getMealsByDate(date),
      getWeightByDate(date),
    ]);
    setMeals(m);
    setTodayWeight(w?.weight ?? null);
  }, [date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      fat: acc.fat + m.fat,
      carb: acc.carb + m.carb,
    }),
    { calories: 0, protein: 0, fat: 0, carb: 0 }
  );

  function changeDate(delta: number) {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(formatDate(d));
  }

  const isToday = date === formatDate(new Date());
  const dateObj = new Date(date);
  const dateLabel = isToday
    ? '今日'
    : `${dateObj.getMonth() + 1}/${dateObj.getDate()}(${['日','月','火','水','木','金','土'][dateObj.getDay()]})`;

  return (
    <div className="pb-4 space-y-4">
      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-3 shadow-sm border border-gray-50">
        <button onClick={() => changeDate(-1)} className="p-2 text-gray-400">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-lg font-bold text-gray-800">{dateLabel}</p>
          <p className="text-xs text-gray-400">{date}</p>
        </div>
        <button
          onClick={() => changeDate(1)}
          className="p-2 text-gray-400"
          disabled={isToday}
        >
          <ChevronRight size={20} className={isToday ? 'opacity-30' : ''} />
        </button>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">今日のバランス</h2>
          {todayWeight !== null && (
            <span className="text-sm bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-medium">
              {todayWeight} kg
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: 'Cal', value: totals.calories, target: settings.targetCalories, unit: 'kcal', color: '#ef4444' },
            { label: 'P', value: totals.protein, target: settings.targetProtein, unit: 'g', color: '#3b82f6' },
            { label: 'F', value: totals.fat, target: settings.targetFat, unit: 'g', color: '#f59e0b' },
            { label: 'C', value: totals.carb, target: settings.targetCarb, unit: 'g', color: '#10b981' },
          ].map(({ label, value, target, color }) => (
            <div key={label} className="text-center">
              <div className="relative w-14 h-14 mx-auto mb-1">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#f3f4f6"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={value > target ? '#ef4444' : color}
                    strokeWidth="3"
                    strokeDasharray={`${Math.min((value / target) * 100, 100)}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {Math.round((value / target) * 100)}%
                  </span>
                </div>
              </div>
              <p className="text-xs font-medium" style={{ color }}>{label}</p>
            </div>
          ))}
        </div>

        <PFCBar label="カロリー" current={totals.calories} target={settings.targetCalories} color="#ef4444" unit="kcal" />
        <PFCBar label="タンパク質" current={totals.protein} target={settings.targetProtein} color="#3b82f6" />
        <PFCBar label="脂質" current={totals.fat} target={settings.targetFat} color="#f59e0b" />
        <PFCBar label="炭水化物" current={totals.carb} target={settings.targetCarb} color="#10b981" />
      </div>

      {/* Meal Form */}
      <MealForm date={date} onAdded={loadData} apiKey={apiKey} />

      {/* Meal List */}
      <MealList meals={meals} onDeleted={loadData} />
    </div>
  );
}
