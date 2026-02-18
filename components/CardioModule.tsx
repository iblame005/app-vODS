
import React, { useState, useEffect, useMemo } from 'react';
import { Bike, Sparkles, History, Clock, Flame, CheckCircle2, Zap, Timer, Trash2, Mountain, ChevronRight, ChevronLeft, Edit2, Target, Check } from 'lucide-react';
import { User, CardioSession, CardioSuggestion, CardioType } from '../types';
import { StorageService } from '../services/storage';
import { CardioEngine } from '../services/cardioEngine';

interface CardioModuleProps {
  user: User;
  themeColor: string;
  onUpdateGoal?: (minutes: number) => void;
}

const CARDIO_TYPE_LABELS: Record<CardioType, string> = {
  treadmill: 'Esteira',
  bike: 'Bike Ergométrica',
  stairmaster: 'Escada',
  running: 'Corrida'
};

const CardioModule: React.FC<CardioModuleProps> = ({ user, themeColor, onUpdateGoal }) => {
  const [history, setHistory] = useState<CardioSession[]>([]);
  const [suggestion, setSuggestion] = useState<CardioSuggestion | null>(null);
  const [selectedType, setSelectedType] = useState<CardioType>('treadmill');
  const [customDuration, setCustomDuration] = useState<number>(30);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [newGoal, setNewGoal] = useState(user.goals.weeklyCardioMinutes);
  
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setHistory(StorageService.getCardioHistory());
    
    const weightHistory = StorageService.getWeightHistory();
    const lastWeight = weightHistory[weightHistory.length - 1]?.weight || 75;
    const sleepHistory = StorageService.getSleepHistory();
    const lastSleep = sleepHistory[sleepHistory.length - 1] || null;
    
    const workouts = StorageService.getWorkouts();
    const todayWorkout = workouts.find(w => w.date === today) || null;

    const sugg = CardioEngine.suggestCardio(todayWorkout, user, lastWeight, lastSleep);
    setSuggestion(sugg);
    if (sugg) {
      setSelectedType(sugg.type);
      setCustomDuration(sugg.duration);
    }
    setNewGoal(user.goals.weeklyCardioMinutes);
  }, [user]);

  const handleLogCardio = () => {
    if (!suggestion) return;
    
    const weightHistory = StorageService.getWeightHistory();
    const lastWeight = weightHistory[weightHistory.length - 1]?.weight || 75;
    const calories = CardioEngine.estimateCalories(lastWeight, suggestion.mode, customDuration);

    const session: CardioSession = {
      id: crypto.randomUUID(),
      date: today,
      type: selectedType,
      mode: suggestion.mode,
      duration: customDuration,
      calories: calories,
      notes: suggestion.notes
    };
    StorageService.saveCardio(session);
    setHistory(StorageService.getCardioHistory());
  };

  const deleteSession = (id: string) => {
    StorageService.deleteCardioSession(id);
    setHistory(StorageService.getCardioHistory());
  };

  const handleSaveGoal = () => {
    if (onUpdateGoal) {
      onUpdateGoal(newGoal);
    }
    setIsEditingGoal(false);
  };

  const weeklyMinutes = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Monday
    startOfWeek.setHours(0,0,0,0);

    return history
      .filter(s => new Date(s.date) >= startOfWeek)
      .reduce((acc, curr) => acc + curr.duration, 0);
  }, [history]);

  const weeklyPercentage = Math.min((weeklyMinutes / user.goals.weeklyCardioMinutes) * 100, 100);

  return (
    <div className="space-y-10 pb-32 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tighter">Arena Cardio</h2>
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Personalização & Metas Semanais</p>
        </div>
      </div>

      {/* Meta Semanal Personalizável */}
      <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[3rem] shadow-xl relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <Mountain className="text-zinc-500" size={20} />
            <h3 className="font-black uppercase text-xs tracking-widest">Meta Semanal de Cardio</h3>
          </div>
          <div className="flex items-center gap-3">
            {isEditingGoal ? (
              <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                <input 
                  type="number"
                  className="w-16 bg-transparent text-center font-black text-sm focus:outline-none"
                  value={newGoal}
                  onChange={(e) => setNewGoal(Number(e.target.value))}
                  autoFocus
                />
                <button onClick={handleSaveGoal} className="p-1 bg-emerald-500 text-black rounded-lg">
                  <Check size={14} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsEditingGoal(true)}
                className="flex items-center gap-2 text-[10px] font-black bg-zinc-800 px-3 py-1 rounded-full text-zinc-400 uppercase tracking-widest hover:text-white transition-colors"
              >
                {weeklyMinutes} / {user.goals.weeklyCardioMinutes} min <Edit2 size={10} />
              </button>
            )}
          </div>
        </div>
        <div className="w-full h-3 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden p-0.5">
          <div 
            style={{ width: `${weeklyPercentage}%`, backgroundColor: themeColor }}
            className="h-full rounded-full transition-all duration-1000 shadow-lg"
          ></div>
        </div>
        <div className="flex justify-between mt-4">
          <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest">
            {weeklyPercentage === 100 ? 'Meta Semanal Atingida! 🔥' : `Faltam ${Math.max(0, user.goals.weeklyCardioMinutes - weeklyMinutes)} min`}
          </p>
          <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest">
            {Math.round(weeklyPercentage)}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Painel de Registro / Sugestão */}
        <div className="bg-[#141414] border-2 border-zinc-800 rounded-[3rem] p-10 relative overflow-hidden group shadow-2xl flex flex-col">
           <div className="relative z-10 space-y-8 flex-1">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                    <Sparkles className="text-emerald-500" size={24} />
                 </div>
                 <div>
                    <h3 className="font-black text-xl">Registrar Atividade</h3>
                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">IA Recomendação Integrada</p>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Equipamento</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(CARDIO_TYPE_LABELS) as CardioType[]).map(type => (
                      <button 
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`py-3 px-2 rounded-xl text-[9px] font-black uppercase tracking-tighter border transition-all ${selectedType === type ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-600'}`}
                      >
                        {CARDIO_TYPE_LABELS[type]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Duração (Minutos)</label>
                  <div className="bg-zinc-900 p-2 rounded-2xl border border-zinc-800 flex items-center justify-between">
                    <button onClick={() => setCustomDuration(prev => Math.max(5, prev - 5))} className="p-3 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition-all text-zinc-400">
                      <ChevronLeft size={16} />
                    </button>
                    <div className="flex flex-col items-center">
                      <span className="text-3xl font-black tracking-tighter">{customDuration}</span>
                      <span className="text-[8px] font-black uppercase text-zinc-600">Min</span>
                    </div>
                    <button onClick={() => setCustomDuration(prev => prev + 5)} className="p-3 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition-all text-zinc-400">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {suggestion && (
                <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 border-dashed">
                  <p className="text-[9px] font-black uppercase text-zinc-600 mb-2 tracking-widest">Dica do Coach AI</p>
                  <p className="text-xs text-zinc-400 font-medium leading-relaxed italic">"{suggestion.notes}"</p>
                </div>
              )}

              <button 
                onClick={handleLogCardio}
                style={{ backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000' : '#FFF' }}
                className="w-full py-6 rounded-2xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3"
              >
                <Zap size={18} /> Registrar Sessão
              </button>
           </div>
        </div>

        {/* Histórico Recente */}
        <div className="bg-[#141414] border border-zinc-800 rounded-[3rem] overflow-hidden flex flex-col shadow-xl">
           <div className="p-8 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/10">
              <div className="flex items-center gap-4">
                 <History className="text-zinc-500" size={20} />
                 <h3 className="font-black uppercase text-xs tracking-widest">Histórico de Sessões</h3>
              </div>
           </div>
           
           <div className="flex-1 overflow-y-auto max-h-[500px] divide-y divide-zinc-800/50">
              {history.length === 0 ? (
                <div className="p-20 text-center space-y-4">
                   <Bike className="mx-auto text-zinc-800" size={48} />
                   <p className="text-zinc-600 font-black uppercase text-[10px] tracking-widest">Nenhuma sessão registrada</p>
                </div>
              ) : (
                history.sort((a,b) => b.date.localeCompare(a.date)).map(session => (
                  <div key={session.id} className="p-6 md:p-8 hover:bg-zinc-800/20 transition-all flex items-center justify-between group">
                     <div className="flex items-center gap-4 md:gap-6">
                        <div className="p-3 md:p-4 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-inner">
                           <Bike className="text-zinc-400" size={18}/>
                        </div>
                        <div>
                           <p className="text-sm md:text-lg font-black capitalize">{CARDIO_TYPE_LABELS[session.type]} · {session.mode}</p>
                           <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest mt-1">{new Date(session.date).toLocaleDateString('pt-BR')}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        <div className="text-right">
                           <p className="text-lg md:text-xl font-black text-zinc-300">{session.duration}min</p>
                           <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">{session.calories} kcal</p>
                        </div>
                        <button onClick={() => deleteSession(session.id)} className="p-2 text-zinc-700 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={16} />
                        </button>
                     </div>
                  </div>
                ))
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default CardioModule;
