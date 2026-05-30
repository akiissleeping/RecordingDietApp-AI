import { Trash2 } from 'lucide-react';
import { deleteMeal } from '../db';
import type { Meal } from '../types';

interface Props {
  meals: Meal[];
  onDeleted: () => void;
}

const MEAL_TYPE_LABELS: Record<string, string> = {
  breakfast: '🌅 朝食',
  lunch: '☀️ 昼食',
  dinner: '🌙 夕食',
  snack: '🍪 間食',
};

const MEAL_TYPE_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function MealList({ meals, onDeleted }: Props) {
  if (meals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p className="text-4xl mb-2">🍽️</p>
        <p className="text-sm">まだ食事の記録がありません</p>
      </div>
    );
  }

  const grouped = MEAL_TYPE_ORDER.reduce((acc, type) => {
    const typeMeals = meals.filter((m) => m.mealType === type);
    if (typeMeals.length > 0) acc[type] = typeMeals;
    return acc;
  }, {} as Record<string, Meal[]>);

  async function handleDelete(id: number | undefined) {
    if (!id) return;
    await deleteMeal(id);
    onDeleted();
  }

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([type, typeMeals]) => (
        <div key={type}>
          <h4 className="text-xs font-medium text-gray-400 mb-2 px-1">
            {MEAL_TYPE_LABELS[type]}
          </h4>
          <div className="space-y-2">
            {typeMeals.map((meal) => (
              <div
                key={meal.id}
                className="bg-white rounded-xl p-3 flex items-center gap-3 border border-gray-50 shadow-sm"
              >
                {meal.imageUrl && (
                  <img
                    src={meal.imageUrl}
                    alt={meal.name}
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm truncate">{meal.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    <span className="text-red-400">{meal.calories}kcal</span>
                    {' '}
                    <span className="text-blue-400">P:{meal.protein}g</span>
                    {' '}
                    <span className="text-amber-400">F:{meal.fat}g</span>
                    {' '}
                    <span className="text-emerald-500">C:{meal.carb}g</span>
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(meal.id)}
                  className="p-2 text-gray-300 hover:text-red-400 transition-colors flex-shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
