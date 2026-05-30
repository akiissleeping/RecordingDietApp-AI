import { useState } from 'react';
import { buildSettings } from '../utils/calc';
import { saveSettings } from '../db';
import type { UserSettings } from '../types';

interface Props {
  onComplete: (settings: UserSettings) => void;
}

export default function SetupWizard({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [height, setHeight] = useState('170');
  const [age, setAge] = useState('30');
  const [currentWeight, setCurrentWeight] = useState('70');
  const [targetWeight, setTargetWeight] = useState('65');
  const [targetDate, setTargetDate] = useState('');
  const [dietPlan, setDietPlan] = useState<'high-protein' | 'balanced'>('high-protein');
  const [exerciseEnv, setExerciseEnv] = useState<'gym' | 'home' | 'none'>('gym');

  const steps = [
    {
      title: '性別を教えてください',
      content: (
        <div className="flex flex-col gap-3">
          {([['male', '男性'], ['female', '女性'], ['other', 'その他']] as const).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setGender(val)}
              className={`p-4 rounded-xl text-lg font-medium transition-all ${
                gender === val
                  ? 'bg-emerald-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: '身体情報を入力してください',
      content: (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-500 font-medium">身長 (cm)</span>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="p-3 rounded-xl border border-gray-200 text-lg bg-white"
              placeholder="170"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-500 font-medium">年齢</span>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="p-3 rounded-xl border border-gray-200 text-lg bg-white"
              placeholder="30"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-500 font-medium">現在の体重 (kg)</span>
            <input
              type="number"
              step="0.1"
              value={currentWeight}
              onChange={(e) => setCurrentWeight(e.target.value)}
              className="p-3 rounded-xl border border-gray-200 text-lg bg-white"
              placeholder="70"
            />
          </label>
        </div>
      ),
    },
    {
      title: '目標を設定しましょう',
      content: (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-500 font-medium">目標体重 (kg)</span>
            <input
              type="number"
              step="0.1"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              className="p-3 rounded-xl border border-gray-200 text-lg bg-white"
              placeholder="65"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm text-gray-500 font-medium">目標達成期限</span>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="p-3 rounded-xl border border-gray-200 text-lg bg-white"
            />
          </label>
        </div>
      ),
    },
    {
      title: '食事方針を選んでください',
      content: (
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setDietPlan('high-protein')}
            className={`p-4 rounded-xl text-left transition-all ${
              dietPlan === 'high-protein'
                ? 'bg-emerald-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <div className="font-bold text-lg">高タンパク型</div>
            <div className={`text-sm mt-1 ${dietPlan === 'high-protein' ? 'text-emerald-100' : 'text-gray-500'}`}>
              体重×1.5g のタンパク質。筋トレ重視の方に
            </div>
          </button>
          <button
            onClick={() => setDietPlan('balanced')}
            className={`p-4 rounded-xl text-left transition-all ${
              dietPlan === 'balanced'
                ? 'bg-emerald-500 text-white shadow-lg'
                : 'bg-white text-gray-700 border border-gray-200'
            }`}
          >
            <div className="font-bold text-lg">バランス型</div>
            <div className={`text-sm mt-1 ${dietPlan === 'balanced' ? 'text-emerald-100' : 'text-gray-500'}`}>
              体重×1.0g のタンパク質。無理なく続ける方に
            </div>
          </button>
        </div>
      ),
    },
    {
      title: '運動環境を教えてください',
      content: (
        <div className="flex flex-col gap-3">
          {([
            ['gym', 'ジム', 'バーベル・マシンを使ったトレーニング'],
            ['home', '自宅', '自重・ダンベル中心のトレーニング'],
            ['none', '運動習慣なし', '食事管理のみで進めます'],
          ] as const).map(([val, label, desc]) => (
            <button
              key={val}
              onClick={() => setExerciseEnv(val)}
              className={`p-4 rounded-xl text-left transition-all ${
                exerciseEnv === val
                  ? 'bg-emerald-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-200'
              }`}
            >
              <div className="font-bold text-lg">{label}</div>
              <div className={`text-sm mt-1 ${exerciseEnv === val ? 'text-emerald-100' : 'text-gray-500'}`}>
                {desc}
              </div>
            </button>
          ))}
        </div>
      ),
    },
  ];

  async function handleComplete() {
    const settings = buildSettings(
      gender,
      parseFloat(height),
      parseInt(age),
      parseFloat(currentWeight),
      parseFloat(targetWeight),
      targetDate,
      dietPlan,
      exerciseEnv
    );
    await saveSettings(settings);
    onComplete(settings);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex flex-col">
      <div className="flex-1 flex flex-col p-5 max-w-lg mx-auto w-full">
        <div className="mb-6 mt-8">
          <div className="flex gap-1.5 mb-4">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  i <= step ? 'bg-emerald-500' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <p className="text-sm text-gray-400">
            {step + 1} / {steps.length}
          </p>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-6">{steps[step].title}</h1>
        <div className="flex-1">{steps[step].content}</div>

        <div className="flex gap-3 mt-6 pb-6">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 py-3.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-lg"
            >
              戻る
            </button>
          )}
          <button
            onClick={() => {
              if (step < steps.length - 1) {
                setStep(step + 1);
              } else {
                handleComplete();
              }
            }}
            className="flex-1 py-3.5 rounded-xl bg-emerald-500 text-white font-medium text-lg shadow-lg shadow-emerald-200 active:scale-98 transition-transform"
          >
            {step < steps.length - 1 ? '次へ' : '開始する'}
          </button>
        </div>
      </div>
    </div>
  );
}
