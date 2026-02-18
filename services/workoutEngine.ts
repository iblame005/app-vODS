
import { WorkoutSet, WorkoutExerciseInstance } from '../types';

export const WorkoutEngine = {
  // Regra 9: Progressão/Deload transparente
  calculateNextSession: (exercise: WorkoutExerciseInstance): { loadMod: number; repMod: number; reason: string } => {
    const workingSets = exercise.sets.filter(s => s.setType === 'working');
    const allCompleted = workingSets.every(s => s.completed);
    
    // Simulação de percepção de esforço (no app real viria de um input do usuário)
    const feedback = exercise.feedback || 'normal';

    if (allCompleted) {
      if (feedback === 'easy') {
        return { loadMod: 2, repMod: 0, reason: "Progressão: Carga +2kg por facilidade detectada." };
      }
      return { loadMod: 0, repMod: 1, reason: "Evolução: +1 repetição para consolidar volume." };
    }

    if (!allCompleted) {
      return { loadMod: -0.1, repMod: 0, reason: "Deload: Redução de 10% para garantir técnica e recuperação." };
    }

    return { loadMod: 0, repMod: 0, reason: "Manutenção: Mantenha as cargas atuais." };
  },

  // Fixed: Added missing shouldAutoAdvance method used in WorkoutModule
  shouldAutoAdvance: (exercise: WorkoutExerciseInstance): boolean => {
    const workingSets = exercise.sets.filter(s => s.setType === 'working');
    return workingSets.length > 0 && workingSets.every(s => s.completed);
  },

  suggestRestSeconds: (exercise: WorkoutExerciseInstance, lastSet: WorkoutSet): 90 | 120 | 150 => {
    let base = exercise.movementType === 'composto' ? 120 : 90;
    const isHeavy = lastSet.reps <= 6;
    if (isHeavy) base += 30;
    return base as any;
  }
};
