
import { Workout, User, SleepEntry, CardioSuggestion, CardioType } from '../types';

const METS = {
  LISS: 3.5,
  Moderado: 6.5,
  HIIT: 9.0
};

export const CardioEngine = {
  estimateCalories: (weightKg: number, mode: 'LISS' | 'Moderado' | 'HIIT', duration: number): number => {
    const met = METS[mode];
    return Math.round(weightKg * (met / 60) * duration);
  },

  detectHeavyLegs: (workout: Workout): boolean => {
    const legKeywords = ['agachamento', 'leg press', 'stiff', 'terra', 'afundo', 'extensora', 'flexora'];
    const legExercises = workout.exercises.filter(ex => 
      ex.muscleGroup === 'pernas' || 
      ex.muscleGroup === 'glúteos' ||
      legKeywords.some(kw => ex.name.toLowerCase().includes(kw))
    );

    const totalLegSets = legExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
    return totalLegSets >= 6;
  },

  suggestCardio: (workout: Workout | null, user: User, lastWeight: number, lastSleep: SleepEntry | null): CardioSuggestion => {
    let mode: 'LISS' | 'Moderado' | 'HIIT' = 'Moderado';
    let duration = 25;
    let type: CardioType = 'treadmill';
    let notes = "Cardio padrão para manutenção metabólica.";
    const reasonCodes: string[] = [];

    const isHeavyLegs = workout ? CardioEngine.detectHeavyLegs(workout) : false;
    const isHighFatigue = workout?.perceivedFatigue ? workout.perceivedFatigue >= 4 : false;
    const isPoorSleep = lastSleep ? lastSleep.hours < 6 : false;

    if (isHeavyLegs || isHighFatigue || isPoorSleep) {
      mode = 'LISS';
      duration = 30;
      type = 'bike'; 
      notes = isHeavyLegs 
        ? "Treino de pernas detectado. Bike ergométrica recomendada para recuperação ativa sem impacto excessivo."
        : "Recuperação comprometida detectada. Bike leve para manter o fluxo sem estresse sistêmico.";
      reasonCodes.push(isHeavyLegs ? 'HEAVY_LEGS' : 'HIGH_FATIGUE');
    } else {
      mode = user.goals.weightTarget === 'lose' ? 'HIIT' : 'Moderado';
      duration = mode === 'HIIT' ? 15 : 20;
      // Shuffle some variety
      const options: CardioType[] = ['treadmill', 'running', 'stairmaster'];
      type = options[Math.floor(Math.random() * options.length)];
      
      notes = user.goals.weightTarget === 'lose' 
        ? "Recuperação OK. Foco em queima calórica com intensidade."
        : "Estado de prontidão excelente. Cardio moderado para suporte cardiovascular.";
      reasonCodes.push('GOOD_RECOVERY');
    }

    if (user.goals.weightTarget === 'lose' && !isHeavyLegs && !isHighFatigue) {
      duration += 5;
      notes += " Ajuste de +5min por meta de queima.";
    }

    const calories = CardioEngine.estimateCalories(lastWeight || 75, mode, duration);

    return {
      type,
      mode,
      duration,
      calories,
      notes,
      reasonCodes
    };
  }
};
