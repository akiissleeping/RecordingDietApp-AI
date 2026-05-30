export interface UserSettings {
  id?: number;
  gender: 'male' | 'female' | 'other';
  height: number;
  age: number;
  currentWeight: number;
  targetWeight: number;
  targetDate: string;
  dietPlan: 'high-protein' | 'balanced';
  exerciseEnv: 'gym' | 'home' | 'none';
  bmr: number;
  targetCalories: number;
  targetProtein: number;
  targetFat: number;
  targetCarb: number;
  createdAt: Date;
}

export interface Meal {
  id?: number;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carb: number;
  imageUrl?: string;
  createdAt: Date;
}

export interface BodyWeight {
  id?: number;
  date: string;
  weight: number;
  createdAt: Date;
}

export interface WaistMeasurement {
  id?: number;
  date: string;
  waist: number;
  createdAt: Date;
}

export interface CardioExercise {
  id?: number;
  date: string;
  type: string;
  durationMinutes: number;
  caloriesBurned: number;
  createdAt: Date;
}

export interface ExerciseMaster {
  id?: number;
  name: string;
  targetMuscle: string;
  category: string;
}

export interface StrengthSet {
  id?: number;
  date: string;
  exerciseName: string;
  setNumber: number;
  weight: number;
  reps: number;
  rotation: 'A' | 'B' | 'C';
  createdAt: Date;
}

export interface TrainingSession {
  id?: number;
  date: string;
  rotation: 'A' | 'B' | 'C';
  createdAt: Date;
}

export interface DailySummary {
  totalCalories: number;
  totalProtein: number;
  totalFat: number;
  totalCarb: number;
  remainingCalories: number;
  remainingProtein: number;
  remainingFat: number;
  remainingCarb: number;
  cardioCalories: number;
  strengthSets: number;
  weight: number | null;
}

export type TabType = 'home' | 'meals' | 'training' | 'weight' | 'settings';
