
import { User, Workout, WorkoutTemplate, FoodEntry, WaterLog, DailyScore, CardioSession, SleepEntry, AppTheme, ExercisePR, WorkoutSet } from '../types';

const KEYS = {
  USER: 'vods_user',
  WORKOUTS: 'vods_workouts',
  TEMPLATES: 'vods_templates',
  FOOD: 'vods_food',
  WATER: 'vods_water',
  WEIGHT: 'vods_weight',
  SLEEP: 'vods_sleep',
  CARDIO: 'vods_cardio',
  THEME: 'vods_custom_theme',
  PRS: 'vods_exercise_prs'
};

export const DEFAULT_THEME: AppTheme = {
  primary: '#7B2FF7',
  secondary: '#141414',
  background: '#0A0A0A',
  text: '#FFFFFF'
};

const DEFAULT_USER: User = {
  id: 'user-001',
  name: 'Atleta Prometheus',
  email: 'atleta@prometheus.app',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Prometheus',
  themeColor: '#7B2FF7',
  customTheme: DEFAULT_THEME,
  goals: {
    calories: 2500,
    protein: 180,
    carbs: 300,
    fat: 70,
    water: 3500,
    weightTarget: 'gain',
    weeklyCardioMinutes: 150,
    sleepHours: 8,
    calorieBankEnabled: false,
    calorieBankAmount: 0
  },
  pantry: [],
  settings: {
    autoProgress: true,
    barWeight: 20,
    availablePlates: [1.25, 2.5, 5, 10, 15, 20, 25],
    workoutFlow: {
      autoOpenNextExercise: true,
      autoAdvanceOnlyWhenAllValidSetsDone: true,
      autoStartRestTimer: true
    },
    restTimer: {
      mode: 'smart',
      fixedPresetSeconds: 90,
      customSeconds: 60,
      soundEnabled: true,
      vibrationEnabled: true
    }
  }
};

export const StorageService = {
  calculateDailyScore: (user: User, data: { workouts: Workout[], food: FoodEntry[], water: number, sleepHours: number }): DailyScore => {
    const pillars = { sleep: 0, water: 0, workout: 0, diet: 0 };
    pillars.sleep = Math.min(25, Math.round((data.sleepHours / (user.goals.sleepHours || 8)) * 25));
    pillars.water = Math.min(25, Math.round((data.water / (user.goals.water || 3000)) * 25));
    const hasLifted = data.workouts.some(w => w.exercises.length > 0);
    pillars.workout = (hasLifted ? 25 : 0);
    const totalProtein = data.food.reduce((acc, f) => acc + f.protein, 0);
    const totalCals = data.food.reduce((acc, f) => acc + f.calories, 0);
    pillars.diet += Math.min(15, Math.round((totalProtein / (user.goals.protein || 150)) * 15));
    if (totalCals > 0 && Math.abs(totalCals - user.goals.calories) < user.goals.calories * 0.2) {
      pillars.diet += 10;
    }
    return { total: pillars.sleep + pillars.water + pillars.workout + pillars.diet, pillars };
  },

  getUser: (): User => {
    const data = localStorage.getItem(KEYS.USER);
    const savedTheme = localStorage.getItem(KEYS.THEME);
    if (!data) {
      localStorage.setItem(KEYS.USER, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    const user = JSON.parse(data);
    if (savedTheme) { user.customTheme = JSON.parse(savedTheme); }
    return user;
  },

  updateUser: (user: User) => {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
    if (user.customTheme) { localStorage.setItem(KEYS.THEME, JSON.stringify(user.customTheme)); }
  },

  getExercisePRs: (): ExercisePR[] => {
    const data = localStorage.getItem(KEYS.PRS);
    return data ? JSON.parse(data) : [];
  },

  updatePRsForWorkout: (workout: Workout) => {
    const currentPRs = StorageService.getExercisePRs();
    let sessionHasPR = false;

    workout.exercises.forEach(ex => {
      let exHasPR = false;
      const validSets = ex.sets.filter(s => s.completed && s.setType !== 'warmup' && (s.performedReps || 0) > 0);
      if (validSets.length === 0) return;

      let pr = currentPRs.find(p => p.exerciseId === ex.exerciseId);
      if (!pr) {
        pr = {
          exerciseId: ex.exerciseId,
          topWeight: { value: 0, reps: 0, date: '', sessionId: '' },
          topReps: { value: 0, weight: 0, date: '', sessionId: '' },
          topVolume: { value: 0, date: '', sessionId: '' },
          top1RM: { value: 0, date: '', sessionId: '' },
          updatedAt: new Date().toISOString()
        };
        currentPRs.push(pr);
      }

      // 1. Top Weight
      const heaviestSet = [...validSets].sort((a,b) => b.weight - a.weight || (b.performedReps || 0) - (a.performedReps || 0))[0];
      if (heaviestSet.weight > pr.topWeight.value) {
        pr.topWeight = { value: heaviestSet.weight, reps: heaviestSet.performedReps || 0, date: workout.date, sessionId: workout.id };
        exHasPR = true;
      }

      // 2. Top Reps (considerando mesma carga ou maior)
      const mostRepsSet = [...validSets].sort((a,b) => (b.performedReps || 0) - (a.performedReps || 0))[0];
      if ((mostRepsSet.performedReps || 0) > pr.topReps.value) {
        pr.topReps = { value: mostRepsSet.performedReps || 0, weight: mostRepsSet.weight, date: workout.date, sessionId: workout.id };
        exHasPR = true;
      }

      // 3. Top Volume (Carga * Reps)
      const sessionVolume = validSets.reduce((acc, s) => acc + (s.weight * (s.performedReps || 0)), 0);
      if (sessionVolume > pr.topVolume.value) {
        pr.topVolume = { value: sessionVolume, date: workout.date, sessionId: workout.id };
        exHasPR = true;
      }

      // 4. Top 1RM (Epley)
      const best1RMSet = [...validSets].sort((a,b) => {
        const r1 = a.weight * (1 + (a.performedReps || 0) / 30);
        const r2 = b.weight * (1 + (b.performedReps || 0) / 30);
        return r2 - r1;
      })[0];
      const currentBest1RM = best1RMSet.weight * (1 + (best1RMSet.performedReps || 0) / 30);
      if (currentBest1RM > pr.top1RM.value) {
        pr.top1RM = { value: Math.round(currentBest1RM), date: workout.date, sessionId: workout.id };
        exHasPR = true;
      }

      if (exHasPR) {
        ex.hasNewPR = true;
        sessionHasPR = true;
        pr.updatedAt = new Date().toISOString();
      }
    });

    if (sessionHasPR) {
      workout.isPRSession = true;
      localStorage.setItem(KEYS.PRS, JSON.stringify(currentPRs));
    }
  },

  saveWorkout: (workout: Workout) => {
    StorageService.updatePRsForWorkout(workout);
    const workouts = StorageService.getWorkouts();
    const idx = workouts.findIndex(w => w.id === workout.id);
    if (idx > -1) workouts[idx] = workout;
    else workouts.push(workout);
    localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
  },

  getWorkouts: (): Workout[] => {
    const data = localStorage.getItem(KEYS.WORKOUTS);
    return data ? JSON.parse(data) : [];
  },

  getTemplates: (): WorkoutTemplate[] => {
    const data = localStorage.getItem(KEYS.TEMPLATES);
    return data ? JSON.parse(data) : [];
  },

  saveTemplate: (template: WorkoutTemplate) => {
    const templates = StorageService.getTemplates();
    const idx = templates.findIndex(t => t.id === template.id);
    if (idx > -1) templates[idx] = template;
    else templates.push(template);
    localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
  },

  getFoodEntries: (date: string): FoodEntry[] => {
    const data = localStorage.getItem(KEYS.FOOD);
    const all: FoodEntry[] = data ? JSON.parse(data) : [];
    return all.filter(f => f.date === date);
  },

  saveFoodEntry: (entry: FoodEntry) => {
    const data = localStorage.getItem(KEYS.FOOD);
    const all: FoodEntry[] = data ? JSON.parse(data) : [];
    all.push(entry);
    localStorage.setItem(KEYS.FOOD, JSON.stringify(all));
  },

  getWaterLogs: (userId: string): WaterLog[] => {
    const data = localStorage.getItem(KEYS.WATER);
    return data ? JSON.parse(data) : [];
  },

  addWater: (userId: string, date: string, amount: number) => {
    const logs = StorageService.getWaterLogs(userId);
    const idx = logs.findIndex(l => l.date === date);
    if (idx > -1) logs[idx].amount += amount;
    else logs.push({ userId, date, amount });
    localStorage.setItem(KEYS.WATER, JSON.stringify(logs));
  },

  getWeightHistory: () => JSON.parse(localStorage.getItem(KEYS.WEIGHT) || '[]'),
  getSleepHistory: (): SleepEntry[] => JSON.parse(localStorage.getItem(KEYS.SLEEP) || '[]'),
  getCardioHistory: (): CardioSession[] => JSON.parse(localStorage.getItem(KEYS.CARDIO) || '[]'),

  saveCardio: (session: CardioSession) => {
    const history = StorageService.getCardioHistory();
    history.push(session);
    localStorage.setItem(KEYS.CARDIO, JSON.stringify(history));
  },

  deleteWorkout: (id: string) => {
    const workouts = StorageService.getWorkouts().filter(w => w.id !== id);
    localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
  },

  deleteTemplate: (id: string) => {
    const templates = StorageService.getTemplates().filter(t => t.id !== id);
    localStorage.setItem(KEYS.TEMPLATES, JSON.stringify(templates));
  },

  deleteFoodEntry: (id: string) => {
    const data = localStorage.getItem(KEYS.FOOD);
    const all: FoodEntry[] = data ? JSON.parse(data) : [];
    const updated = all.filter(f => f.id !== id);
    localStorage.setItem(KEYS.FOOD, JSON.stringify(updated));
  },

  deleteCardioSession: (id: string) => {
    const history = StorageService.getCardioHistory();
    const updated = history.filter(s => s.id !== id);
    localStorage.setItem(KEYS.CARDIO, JSON.stringify(updated));
  },

  searchUsers: (query: string): User[] => {
    const user = StorageService.getUser();
    if (user && user.name.toLowerCase().includes(query.toLowerCase())) {
      return [user];
    }
    return [];
  }
};
