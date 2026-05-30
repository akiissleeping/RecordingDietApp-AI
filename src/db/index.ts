import Dexie, { type Table } from 'dexie';
import type {
  UserSettings,
  Meal,
  BodyWeight,
  WaistMeasurement,
  CardioExercise,
  ExerciseMaster,
  StrengthSet,
  TrainingSession,
} from '../types';

class DietDatabase extends Dexie {
  settings!: Table<UserSettings>;
  meals!: Table<Meal>;
  bodyWeights!: Table<BodyWeight>;
  waistMeasurements!: Table<WaistMeasurement>;
  cardio!: Table<CardioExercise>;
  exerciseMaster!: Table<ExerciseMaster>;
  strengthSets!: Table<StrengthSet>;
  trainingSessions!: Table<TrainingSession>;

  constructor() {
    super('RecordingDietDB');
    this.version(1).stores({
      settings: '++id',
      meals: '++id, date, mealType',
      bodyWeights: '++id, date',
      waistMeasurements: '++id, date',
      cardio: '++id, date',
      exerciseMaster: '++id, name, category',
      strengthSets: '++id, date, exerciseName, rotation',
      trainingSessions: '++id, date, rotation',
    });
  }
}

export const db = new DietDatabase();

export async function getSettings(): Promise<UserSettings | undefined> {
  return db.settings.toCollection().last();
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  const existing = await db.settings.toCollection().last();
  if (existing?.id) {
    await db.settings.update(existing.id, settings);
  } else {
    await db.settings.add(settings);
  }
}

export async function getMealsByDate(date: string): Promise<Meal[]> {
  return db.meals.where('date').equals(date).toArray();
}

export async function addMeal(meal: Meal): Promise<number> {
  return db.meals.add(meal) as Promise<number>;
}

export async function deleteMeal(id: number): Promise<void> {
  await db.meals.delete(id);
}

export async function getWeightByDate(date: string): Promise<BodyWeight | undefined> {
  return db.bodyWeights.where('date').equals(date).first();
}

export async function addWeight(entry: BodyWeight): Promise<void> {
  const existing = await db.bodyWeights.where('date').equals(entry.date).first();
  if (existing?.id) {
    await db.bodyWeights.update(existing.id, entry);
  } else {
    await db.bodyWeights.add(entry);
  }
}

export async function getWeightHistory(days: number = 30): Promise<BodyWeight[]> {
  const all = await db.bodyWeights.orderBy('date').reverse().limit(days).toArray();
  return all.reverse();
}

export async function addCardio(entry: CardioExercise): Promise<void> {
  await db.cardio.add(entry);
}

export async function getCardioByDate(date: string): Promise<CardioExercise[]> {
  return db.cardio.where('date').equals(date).toArray();
}

export async function addStrengthSet(entry: StrengthSet): Promise<void> {
  await db.strengthSets.add(entry);
}

export async function getStrengthSetsByDate(date: string): Promise<StrengthSet[]> {
  return db.strengthSets.where('date').equals(date).toArray();
}

export async function addTrainingSession(session: TrainingSession): Promise<void> {
  await db.trainingSessions.add(session);
}

export async function getLastTrainingSession(): Promise<TrainingSession | undefined> {
  return db.trainingSessions.orderBy('date').last();
}

export async function getLastRotationSets(rotation: 'A' | 'B' | 'C'): Promise<StrengthSet[]> {
  const lastSession = await db.trainingSessions
    .where('rotation')
    .equals(rotation)
    .last();
  if (!lastSession) return [];
  return db.strengthSets
    .where('date')
    .equals(lastSession.date)
    .and((s) => s.rotation === rotation)
    .toArray();
}

export async function exportAllData(): Promise<string> {
  const data = {
    settings: await db.settings.toArray(),
    meals: await db.meals.toArray(),
    bodyWeights: await db.bodyWeights.toArray(),
    waistMeasurements: await db.waistMeasurements.toArray(),
    cardio: await db.cardio.toArray(),
    exerciseMaster: await db.exerciseMaster.toArray(),
    strengthSets: await db.strengthSets.toArray(),
    trainingSessions: await db.trainingSessions.toArray(),
  };
  return JSON.stringify(data, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  await db.transaction('rw',
    [db.settings, db.meals, db.bodyWeights, db.waistMeasurements,
     db.cardio, db.exerciseMaster, db.strengthSets, db.trainingSessions],
    async () => {
      await db.settings.clear();
      await db.meals.clear();
      await db.bodyWeights.clear();
      await db.waistMeasurements.clear();
      await db.cardio.clear();
      await db.exerciseMaster.clear();
      await db.strengthSets.clear();
      await db.trainingSessions.clear();

      if (data.settings?.length) await db.settings.bulkAdd(data.settings);
      if (data.meals?.length) await db.meals.bulkAdd(data.meals);
      if (data.bodyWeights?.length) await db.bodyWeights.bulkAdd(data.bodyWeights);
      if (data.waistMeasurements?.length) await db.waistMeasurements.bulkAdd(data.waistMeasurements);
      if (data.cardio?.length) await db.cardio.bulkAdd(data.cardio);
      if (data.exerciseMaster?.length) await db.exerciseMaster.bulkAdd(data.exerciseMaster);
      if (data.strengthSets?.length) await db.strengthSets.bulkAdd(data.strengthSets);
      if (data.trainingSessions?.length) await db.trainingSessions.bulkAdd(data.trainingSessions);
    }
  );
}
