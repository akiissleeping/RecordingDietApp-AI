import { useState, useEffect, useCallback } from 'react';
import { Dumbbell, ChevronRight, Plus, X } from 'lucide-react';
import {
  addStrengthSet,
  addTrainingSession,
  getLastTrainingSession,
  getLastRotationSets,
  getStrengthSetsByDate,
} from '../db';
import { formatDate } from '../utils/calc';
import type { UserSettings, StrengthSet } from '../types';

interface Props {
  settings: UserSettings;
}

const GYM_ROTATIONS = {
  A: { label: 'A日：足+腰', exercises: ['デッドリフト', 'レッグプレス', 'レッグカール', 'カーフレイズ'] },
  B: { label: 'B日：胸+肩+腕', exercises: ['ベンチプレス', 'ショルダープレス', 'サイドレイズ', 'アームカール', 'トライセプス'] },
  C: { label: 'C日：足+背中', exercises: ['スクワット', 'ラットプルダウン', 'シーテッドロウ', 'レッグエクステンション'] },
};

const HOME_ROTATIONS = {
  A: { label: 'A日：下半身', exercises: ['スクワット', 'ブルガリアンスクワット', 'カーフレイズ', 'ヒップリフト'] },
  B: { label: 'B日：上半身', exercises: ['腕立て伏せ', 'ダンベルロウ', 'ダンベルプレス', 'サイドレイズ'] },
  C: { label: 'C日：全身+体幹', exercises: ['デッドリフト', 'プランク', 'バーピー', 'マウンテンクライマー'] },
};

export default function TrainingPage({ settings }: Props) {
  const [nextRotation, setNextRotation] = useState<'A' | 'B' | 'C'>('A');
  const [lastSets, setLastSets] = useState<StrengthSet[]>([]);
  const [todaySets, setTodaySets] = useState<StrengthSet[]>([]);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [addingExercise, setAddingExercise] = useState<string | null>(null);
  const [newWeight, setNewWeight] = useState('');
  const [newReps, setNewReps] = useState('10');

  const rotations = settings.exerciseEnv === 'gym' ? GYM_ROTATIONS : HOME_ROTATIONS;
  const today = formatDate(new Date());

  const loadData = useCallback(async () => {
    const last = await getLastTrainingSession();
    let next: 'A' | 'B' | 'C' = 'A';
    if (last) {
      if (last.rotation === 'A') next = 'B';
      else if (last.rotation === 'B') next = 'C';
      else next = 'A';
    }
    setNextRotation(next);

    const prev = await getLastRotationSets(next);
    setLastSets(prev);

    const todayData = await getStrengthSetsByDate(today);
    setTodaySets(todayData);
    if (todayData.length > 0) setSessionStarted(true);
  }, [today]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function startSession() {
    await addTrainingSession({
      date: today,
      rotation: nextRotation,
      createdAt: new Date(),
    });
    setSessionStarted(true);
  }

  async function handleAddSet(exerciseName: string) {
    if (!newWeight && !newReps) return;
    const existingSets = todaySets.filter((s) => s.exerciseName === exerciseName);
    await addStrengthSet({
      date: today,
      exerciseName,
      setNumber: existingSets.length + 1,
      weight: parseFloat(newWeight) || 0,
      reps: parseInt(newReps) || 0,
      rotation: nextRotation,
      createdAt: new Date(),
    });
    setNewWeight('');
    setNewReps('10');
    setAddingExercise(null);
    loadData();
  }

  if (settings.exerciseEnv === 'none') {
    return (
      <div className="text-center py-16 text-gray-400">
        <Dumbbell size={48} className="mx-auto mb-4 opacity-30" />
        <p>運動記録は無効になっています</p>
        <p className="text-sm mt-1">設定から運動環境を変更できます</p>
      </div>
    );
  }

  return (
    <div className="pb-4 space-y-4">
      {/* Next Session */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <Dumbbell size={18} className="text-emerald-500" />
            次のトレーニング
          </h2>
          <span className="text-sm bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold">
            {nextRotation}
          </span>
        </div>
        <p className="text-gray-600 font-medium mb-3">
          {rotations[nextRotation].label}
        </p>

        {!sessionStarted ? (
          <button
            onClick={startSession}
            className="w-full py-3 rounded-xl bg-emerald-500 text-white font-medium flex items-center justify-center gap-2 active:scale-98 transition-transform"
          >
            <Dumbbell size={18} />
            トレーニングを開始
          </button>
        ) : (
          <p className="text-sm text-emerald-600 font-medium text-center py-2 bg-emerald-50 rounded-xl">
            トレーニング実施中
          </p>
        )}
      </div>

      {/* Exercise List */}
      {sessionStarted && (
        <div className="space-y-3">
          {rotations[nextRotation].exercises.map((exercise) => {
            const exerciseSets = todaySets.filter((s) => s.exerciseName === exercise);
            const lastExSets = lastSets.filter((s) => s.exerciseName === exercise);

            return (
              <div key={exercise} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-gray-800">{exercise}</h3>
                  <button
                    onClick={() => setAddingExercise(addingExercise === exercise ? null : exercise)}
                    className="p-1.5 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    {addingExercise === exercise ? <X size={18} /> : <Plus size={18} />}
                  </button>
                </div>

                {lastExSets.length > 0 && (
                  <div className="mb-2 p-2 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-400 mb-1">前回の記録</p>
                    <div className="flex flex-wrap gap-2">
                      {lastExSets.map((s, i) => (
                        <span key={i} className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                          {s.weight}kg × {s.reps}回
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {exerciseSets.length > 0 && (
                  <div className="space-y-1 mb-2">
                    {exerciseSets.map((s, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span className="text-xs text-gray-400 w-8">#{s.setNumber}</span>
                        <span className="font-medium text-gray-700">
                          {s.weight}kg × {s.reps}回
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {addingExercise === exercise && (
                  <div className="flex gap-2 items-end mt-3 pt-3 border-t border-gray-100">
                    <label className="flex-1">
                      <span className="text-xs text-gray-400">重量(kg)</span>
                      <input
                        type="number"
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        placeholder={lastExSets[0]?.weight?.toString() || '0'}
                        className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-gray-50 mt-1"
                      />
                    </label>
                    <label className="flex-1">
                      <span className="text-xs text-gray-400">回数</span>
                      <input
                        type="number"
                        value={newReps}
                        onChange={(e) => setNewReps(e.target.value)}
                        className="w-full p-2 rounded-lg border border-gray-200 text-sm bg-gray-50 mt-1"
                      />
                    </label>
                    <button
                      onClick={() => handleAddSet(exercise)}
                      className="px-4 py-2 bg-emerald-500 text-white text-sm rounded-lg font-medium active:scale-95 transition-transform"
                    >
                      追加
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Rotation Info */}
      {!sessionStarted && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
          <h3 className="font-bold text-gray-800 mb-3">ローテーション一覧</h3>
          {(Object.entries(rotations) as [string, { label: string; exercises: string[] }][]).map(([key, rot]) => (
            <div key={key} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
              <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                key === nextRotation ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}>
                {key}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-700">{rot.label}</p>
                <p className="text-xs text-gray-400">{rot.exercises.join(', ')}</p>
              </div>
              {key === nextRotation && <ChevronRight size={16} className="text-emerald-500" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
