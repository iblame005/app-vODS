
export type SetType = 'warmup' | 'prep' | 'pap' | 'working';

export interface WorkoutSet {
  id: string;
  setNumber: number;
  setType: SetType;
  reps: number; // Reps Alvo
  weight: number;
  performedReps?: number; // Reps Realizadas
  completed: boolean;
  oneRM: number;
  createdAt: string;
  updatedAt: string;
  isPR?: boolean; // Flag para UI
}

export interface ExercisePR {
  exerciseId: string;
  topWeight: { value: number; reps: number; date: string; sessionId: string };
  topReps: { value: number; weight: number; date: string; sessionId: string };
  topVolume: { value: number; date: string; sessionId: string };
  top1RM: { value: number; date: string; sessionId: string };
  updatedAt: string;
}

export interface WorkoutExerciseInstance {
  id: string;
  exerciseId: string;
  name: string;
  muscleGroup: string;
  movementType: 'composto' | 'isolado';
  orderIndex: number;
  sets: WorkoutSet[];
  feedback?: 'easy' | 'normal' | 'hard';
  progressionSettings?: {
    loadIncrement: number;
    repIncrement: number;
  };
  hasNewPR?: boolean; // Se bateu recorde nesta sessão específica
}

export interface AppTheme {
  primary: string;
  secondary: string;
  background: string;
  text: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  themeColor: string;
  customTheme?: AppTheme;
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    water: number;
    weightTarget: 'lose' | 'gain' | 'maintain';
    weeklyCardioMinutes: number;
    sleepHours: number;
    calorieBankEnabled: boolean;
    calorieBankAmount: number;
  };
  pantry: string[];
  settings: {
    autoProgress: boolean;
    barWeight: number; // 15 ou 20kg
    availablePlates: number[];
    workoutFlow: { 
      autoOpenNextExercise: boolean; 
      autoStartRestTimer: boolean; 
      autoAdvanceOnlyWhenAllValidSetsDone: boolean;
    };
    restTimer: { 
      mode: 'smart' | 'fixed'; 
      fixedPresetSeconds: number; 
      customSeconds: number;
      soundEnabled: boolean;
      vibrationEnabled: boolean;
    };
  };
}

export interface FoodEntry {
  id: string;
  userId: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  isFavorite?: boolean;
}

export enum AppSection {
  DASHBOARD = 'DASHBOARD',
  WORKOUTS = 'WORKOUTS',
  CARDIO = 'CARDIO',
  DIET = 'DIET',
  WATER = 'WATER',
  GALLERY = 'GALLERY',
  PROFILE = 'PROFILE'
}

export type CardioType = 'treadmill' | 'bike' | 'stairmaster' | 'running';

export interface CardioSession {
  id: string;
  date: string;
  type: CardioType;
  mode: string;
  duration: number;
  calories: number;
  notes?: string;
}

export interface Workout {
  id: string;
  userId: string;
  name: string;
  date: string;
  exercises: WorkoutExerciseInstance[];
  syncStatus: 'localOnly' | 'synced';
  templateId?: string;
  perceivedFatigue?: number;
  isPRSession?: boolean; // Badge para o histórico
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exerciseStructure: WorkoutExerciseInstance[];
  createdAt: string;
}

export interface WaterLog {
  userId: string;
  date: string;
  amount: number;
}

export interface DailyScore {
  total: number;
  pillars: {
    sleep: number;
    water: number;
    workout: number;
    diet: number;
  };
}

export interface SleepEntry {
  id: string;
  userId: string;
  date: string;
  hours: number;
  quality: number;
}

export interface ProgressPhoto {
  id: string;
  originalUrl: string;
  date: string;
  label: string;
}

export interface CardioSuggestion {
  type: CardioType;
  mode: 'LISS' | 'Moderado' | 'HIIT';
  duration: number;
  calories: number;
  notes: string;
  reasonCodes: string[];
}
