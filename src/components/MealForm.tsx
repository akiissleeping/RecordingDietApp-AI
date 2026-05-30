import { useState, useRef } from 'react';
import { Camera, Plus, Sparkles, X } from 'lucide-react';
import { addMeal } from '../db';
import { estimateFromText, analyzeImageWithAI, type FoodEstimate } from '../utils/ai';

interface Props {
  date: string;
  onAdded: () => void;
  apiKey: string;
}

export default function MealForm({ date, onAdded, apiKey }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carb, setCarb] = useState('');
  const [suggestions, setSuggestions] = useState<FoodEstimate[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function reset() {
    setName('');
    setCalories('');
    setProtein('');
    setFat('');
    setCarb('');
    setSuggestions([]);
    setImagePreview(null);
    setAnalyzing(false);
  }

  function handleTextInput(text: string) {
    setName(text);
    if (text.length >= 2) {
      const estimates = estimateFromText(text);
      setSuggestions(estimates);
    } else {
      setSuggestions([]);
    }
  }

  function applySuggestion(s: FoodEstimate) {
    setName(s.name);
    setCalories(String(s.calories));
    setProtein(String(s.protein));
    setFat(String(s.fat));
    setCarb(String(s.carb));
    setSuggestions([]);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setImagePreview(dataUrl);

      if (!apiKey) {
        setSuggestions([]);
        return;
      }

      setAnalyzing(true);
      try {
        const base64 = dataUrl.split(',')[1];
        const results = await analyzeImageWithAI(base64, apiKey);
        setSuggestions(results);
      } catch (err) {
        console.error('AI analysis failed:', err);
      }
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit() {
    if (!name) return;

    await addMeal({
      date,
      mealType,
      name,
      calories: parseFloat(calories) || 0,
      protein: parseFloat(protein) || 0,
      fat: parseFloat(fat) || 0,
      carb: parseFloat(carb) || 0,
      imageUrl: imagePreview || undefined,
      createdAt: new Date(),
    });

    reset();
    setIsOpen(false);
    onAdded();
  }

  const mealTypes = [
    { key: 'breakfast' as const, label: '朝食' },
    { key: 'lunch' as const, label: '昼食' },
    { key: 'dinner' as const, label: '夕食' },
    { key: 'snack' as const, label: '間食' },
  ];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-medium text-base flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-98 transition-transform"
      >
        <Plus size={20} />
        食事を記録する
      </button>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="flex justify-between items-center p-4 border-b border-gray-50">
        <h3 className="font-bold text-gray-800">食事を記録</h3>
        <button onClick={() => { setIsOpen(false); reset(); }} className="text-gray-400">
          <X size={20} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex gap-2">
          {mealTypes.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setMealType(key)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                mealType === key
                  ? 'bg-emerald-500 text-white'
                  : 'bg-gray-50 text-gray-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            value={name}
            onChange={(e) => handleTextInput(e.target.value)}
            placeholder="例: サラダチキンとおにぎり"
            className="w-full p-3 pr-12 rounded-xl border border-gray-200 text-base bg-gray-50 box-border"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors"
          >
            <Camera size={20} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageUpload}
            className="hidden"
          />
        </div>

        {imagePreview && (
          <div className="relative">
            <img
              src={imagePreview}
              alt="食事"
              className="w-full h-48 object-cover rounded-xl"
            />
            <button
              onClick={() => setImagePreview(null)}
              className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {analyzing && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl text-emerald-700 text-sm">
            <Sparkles size={16} className="animate-pulse" />
            AIが食事を分析中...
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-gray-400 font-medium">
              <Sparkles size={12} className="inline mr-1" />
              候補をタップして選択
            </p>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => applySuggestion(s)}
                className="w-full p-3 bg-emerald-50 rounded-xl text-left hover:bg-emerald-100 transition-colors"
              >
                <div className="font-medium text-gray-800 text-sm">{s.name}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {s.calories}kcal / P:{s.protein}g F:{s.fat}g C:{s.carb}g
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-red-400 font-medium">カロリー (kcal)</span>
            <input
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="p-2.5 rounded-xl border border-gray-200 text-base bg-gray-50"
              placeholder="0"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-blue-400 font-medium">タンパク質 (g)</span>
            <input
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className="p-2.5 rounded-xl border border-gray-200 text-base bg-gray-50"
              placeholder="0"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-amber-400 font-medium">脂質 (g)</span>
            <input
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              className="p-2.5 rounded-xl border border-gray-200 text-base bg-gray-50"
              placeholder="0"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-emerald-400 font-medium">炭水化物 (g)</span>
            <input
              type="number"
              value={carb}
              onChange={(e) => setCarb(e.target.value)}
              className="p-2.5 rounded-xl border border-gray-200 text-base bg-gray-50"
              placeholder="0"
            />
          </label>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!name}
          className="w-full py-3 rounded-xl bg-emerald-500 text-white font-medium disabled:opacity-40 active:scale-98 transition-transform"
        >
          記録する
        </button>
      </div>
    </div>
  );
}
