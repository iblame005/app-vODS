
import React, { useMemo } from 'react';
import { Workout, FoodEntry, WaterLog, User, DailyScore } from '../types';
import { StorageService } from '../services/storage';
import { Zap, Flame, Trophy } from 'lucide-react';
import MacroCircle from './MacroCircle';

interface DashboardProps {
  user: User;
  workouts: Workout[];
  foodEntries: FoodEntry[];
  waterLogs: WaterLog[];
  onAction: (action: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, workouts, foodEntries, waterLogs, onAction }) => {
  const today = new Date().toISOString().split('T')[0];
  
  const totals = useMemo(() => foodEntries.reduce((acc, curr) => ({
    calories: acc.calories + curr.calories,
    protein: acc.protein + curr.protein,
    carbs: acc.carbs + curr.carbs,
    fat: acc.fat + curr.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [foodEntries]);

  const waterToday = useMemo(() => {
    return waterLogs.find(l => l.date === today)?.amount || 0;
  }, [waterLogs, today]);

  const dailyScore: DailyScore = useMemo(() => {
    return StorageService.calculateDailyScore(user, {
      workouts: workouts.filter(w => w.date === today),
      food: foodEntries,
      water: waterToday,
      sleepHours: 8
    });
  }, [user, workouts, foodEntries, waterToday, today]);

  const remaining = useMemo(() => ({
    calories: Math.max(0, user.goals.calories - totals.calories),
    protein: Math.max(0, user.goals.protein - totals.protein),
    isOver: totals.calories > user.goals.calories
  }), [user.goals, totals]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-32">
      <div className="flex items-center justify-between px-2">
        <h1 className="text-3xl font-black tracking-tighter italic">Resumo <span className="text-zinc-500">Hoje</span></h1>
        <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-2xl border border-zinc-800 shadow-lg">
          <Trophy className="w-4 h-4 text-yellow-500 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]" />
          <span className="text-sm font-black tracking-tighter">{dailyScore.total}% Performance</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-[#141414] border border-zinc-800 p-10 rounded-[2.5rem] shadow-xl relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gradient opacity-[0.03] blur-[100px] -mr-32 -mt-32"></div>
          
          <div className="flex flex-col items-center justify-center py-4 relative z-10">
            <div className="text-center mb-10">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">{remaining.isOver ? 'Excesso' : 'Restante'}</span>
              <h2 className="text-8xl font-black tracking-tighter mt-1 drop-shadow-2xl">
                {remaining.calories} 
                <span className="text-lg text-zinc-600 ml-2 font-bold">kcal</span>
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-8 w-full">
              <MacroCircle label="Proteína" current={totals.protein} goal={user.goals.protein} unit="g" color={user.themeColor} />
              <MacroCircle label="Carbos" current={totals.carbs} goal={user.goals.carbs} unit="g" color={user.themeColor} opacity={0.6} />
              <MacroCircle label="Gorduras" current={totals.fat} goal={user.goals.fat} unit="g" color={user.themeColor} opacity={0.3} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <button 
            onClick={() => onAction('start_workout')}
            className="flex-1 rounded-[2.5rem] p-8 flex flex-col justify-between group transition-all active:scale-95 shadow-xl bg-brand-gradient"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20">
              <Zap className="w-6 h-6 text-white fill-current" />
            </div>
            <div className="text-left text-white">
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Próxima Sessão</p>
              <h3 className="text-2xl font-black tracking-tighter mt-1">Treinar Agora</h3>
            </div>
          </button>
          
          <button 
            onClick={() => onAction('log_food')}
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 flex flex-col justify-between group hover:bg-zinc-800/80 transition-all active:scale-95 shadow-lg overflow-hidden relative"
          >
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-orange-500/5 blur-[50px] -mb-16 -mr-16"></div>
            <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center border border-zinc-700">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-left relative z-10">
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Nutrição</p>
              <h3 className="text-2xl font-black tracking-tighter mt-1">Add Refeição</h3>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
