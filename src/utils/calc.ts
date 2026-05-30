import type { UserSettings } from '../types';

export function calcBMR(gender: string, weight: number, height: number, age: number): number {
  if (gender === 'female') {
    return Math.round(10 * weight + 6.25 * height - 5 * age - 161);
  }
  return Math.round(10 * weight + 6.25 * height - 5 * age + 5);
}

export function calcTargets(
  bmr: number,
  weight: number,
  dietPlan: 'high-protein' | 'balanced'
): { calories: number; protein: number; fat: number; carb: number } {
  const calories = Math.round(bmr * 0.8);
  const protein = Math.round(weight * (dietPlan === 'high-protein' ? 1.5 : 1.0));
  const fat = Math.round(weight * 0.6);
  const carb = Math.round((calories - protein * 4 - fat * 9) / 4);
  return { calories, protein, fat, carb: Math.max(carb, 0) };
}

export function buildSettings(
  gender: 'male' | 'female' | 'other',
  height: number,
  age: number,
  currentWeight: number,
  targetWeight: number,
  targetDate: string,
  dietPlan: 'high-protein' | 'balanced',
  exerciseEnv: 'gym' | 'home' | 'none'
): UserSettings {
  const bmr = calcBMR(gender, currentWeight, height, age);
  const targets = calcTargets(bmr, currentWeight, dietPlan);
  return {
    gender,
    height,
    age,
    currentWeight,
    targetWeight,
    targetDate,
    dietPlan,
    exerciseEnv,
    bmr,
    targetCalories: targets.calories,
    targetProtein: targets.protein,
    targetFat: targets.fat,
    targetCarb: targets.carb,
    createdAt: new Date(),
  };
}

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
