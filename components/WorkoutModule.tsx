
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Trash2, CheckCircle2, Search, X, Zap, FolderHeart, Play, Save, Loader2, ChevronRight, ChevronLeft, TrendingUp, Minus, Calculator, Trophy, Star, Info, LayoutTemplate, MoreVertical, ChevronDown } from 'lucide-react';
import { Workout, WorkoutExerciseInstance, WorkoutSet, SetType, WorkoutTemplate, ExercisePR } from '../types';
import { StorageService } from '../services/storage';
import { WorkoutEngine } from '../services/workoutEngine';
import RestTimer from './RestTimer';
import CalculatorTools from './CalculatorTools';

interface WorkoutModuleProps {
  workouts: Workout[];
  onSaveWorkout: (workout: Workout) => void;
  onDeleteWorkout: (id: string) => void;
  onDeleteTemplate: (id: string) => void;
  themeColor: string;
}

const SET_TYPE_LABELS: Record<SetType, string> = { warmup: 'AQ', prep: 'PREP', pap: 'PAP', working: 'VAL' };
const NEXT_SET_TYPE: Record<SetType, SetType> = { warmup: 'prep', prep: 'pap', pap: 'working', working: 'warmup' };

const WorkoutModule: React.FC<WorkoutModuleProps> = React.memo(({ workouts, onSaveWorkout, onDeleteWorkout, onDeleteTemplate, themeColor }) => {
  const [tab, setTab] = useState<'sessions' | 'templates'>('sessions');
  const [isAdding, setIsAdding] = useState(false);
  const [executionMode, setExecutionMode] = useState(false);
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [expandedExIdx, setExpandedExIdx] = useState<number | null>(null);
  const [showRestTimer, setShowRestTimer] = useState<{ active: boolean; seconds: number; isSmart: boolean }>({ active: false, seconds: 90, isSmart: false });
  const [showTools, setShowTools] = useState(false);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [exercisePRs, setExercisePRs] = useState<ExercisePR[]>([]);
  const [exerciseLibrary, setExerciseLibrary] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLibrary, setShowLibrary] = useState<{ active: boolean; type: 'add' | 'replace'; index: number | null }>({ active: false, type: 'add', index: null });

  const [currentWorkout, setCurrentWorkout] = useState<Partial<Workout>>({
    name: '',
    date: new Date().toISOString().split('T')[0],
    exercises: [],
    syncStatus: 'localOnly'
  });

  const refreshTemplates = useCallback(() => {
    setTemplates(StorageService.getTemplates());
  }, []);

  useEffect(() => {
    refreshTemplates();
    setExercisePRs(StorageService.getExercisePRs());
    fetch('/constants/exerciseLibrary.json')
      .then(res => res.json())
      .then(data => setExerciseLibrary(data.exercises))
      .catch(() => {});
  }, [workouts, refreshTemplates]);

  const createSet = useCallback((num: number, type: SetType): WorkoutSet => ({
    id: crypto.randomUUID(), 
    setNumber: num, 
    setType: type, 
    reps: 10, 
    weight: 0, 
    performedReps: 0,
    completed: false, 
    oneRM: 0, 
    createdAt: new Date().toISOString(), 
    updatedAt: new Date().toISOString()
  }), []);

  const addExercise = useCallback((libExercise: any) => {
    const isIsolated = libExercise.movementType === 'isolado';
    const sets: WorkoutSet[] = [];
    sets.push(createSet(1, 'warmup'));
    if (!isIsolated) sets.push(createSet(2, 'prep'));
    for(let i=0; i<3; i++) sets.push(createSet(sets.length + 1, 'working'));

    const instance: WorkoutExerciseInstance = {
      id: crypto.randomUUID(),
      exerciseId: libExercise.id,
      name: libExercise.name,
      muscleGroup: libExercise.muscleGroupPrimary,
      movementType: libExercise.movementType,
      orderIndex: currentWorkout.exercises?.length || 0,
      sets,
      progressionSettings: { loadIncrement: 2, repIncrement: 0 }
    };

    setCurrentWorkout(prev => ({ ...prev, exercises: [...(prev.exercises || []), instance] }));
    setShowLibrary({ active: false, type: 'add', index: null });
    setSearchTerm("");
  }, [currentWorkout.exercises, createSet]);

  const handleToggleSet = useCallback((exIdx: number, sIdx: number) => {
    setCurrentWorkout(prev => {
      const exs = [...(prev.exercises || [])];
      const ex = { ...exs[exIdx] };
      const sets = [...ex.sets];
      const set = { ...sets[sIdx] };
      const wasCompleted = set.completed;
      set.completed = !wasCompleted;
      set.updatedAt = new Date().toISOString();
      sets[sIdx] = set;
      ex.sets = sets;
      exs[exIdx] = ex;
      if (!wasCompleted && StorageService.getUser().settings.workoutFlow.autoStartRestTimer) {
        const seconds = WorkoutEngine.suggestRestSeconds(ex, set);
        setShowRestTimer({ active: true, seconds, isSmart: true });
      }
      return { ...prev, exercises: exs };
    });
  }, []);

  const updateSetValue = useCallback((exIdx: number, sIdx: number, field: keyof WorkoutSet, value: any) => {
    setCurrentWorkout(prev => {
      const exs = [...(prev.exercises || [])];
      const ex = { ...exs[exIdx] };
      const sets = [...ex.sets];
      const set = { ...sets[sIdx] };
      (set as any)[field] = value;
      sets[sIdx] = set;
      ex.sets = sets;
      exs[exIdx] = ex;
      return { ...prev, exercises: exs };
    });
  }, []);

  const removeSet = (exIdx: number, sIdx: number) => {
    setCurrentWorkout(prev => {
      const exs = [...(prev.exercises || [])];
      const ex = { ...exs[exIdx] };
      const sets = ex.sets.filter((_, idx) => idx !== sIdx).map((s, i) => ({ ...s, setNumber: i + 1 }));
      ex.sets = sets;
      exs[exIdx] = ex;
      return { ...prev, exercises: exs };
    });
  };

  const addSet = (exIdx: number) => {
    setCurrentWorkout(prev => {
      const exs = [...(prev.exercises || [])];
      const ex = { ...exs[exIdx] };
      const lastSetType = ex.sets.length > 0 ? ex.sets[ex.sets.length - 1].setType : 'working';
      const newSet = createSet(ex.sets.length + 1, lastSetType);
      ex.sets = [...ex.sets, newSet];
      exs[exIdx] = ex;
      return { ...prev, exercises: exs };
    });
  };

  const startNewWorkout = () => {
    setCurrentWorkout({
      name: `Treino ${new Date().toLocaleDateString('pt-BR')}`,
      date: new Date().toISOString().split('T')[0],
      exercises: [],
      syncStatus: 'localOnly'
    });
    setIsAdding(true);
    setExecutionMode(false);
  };

  const startFromTemplate = (template: WorkoutTemplate) => {
    setCurrentWorkout({
      name: template.name,
      date: new Date().toISOString().split('T')[0],
      exercises: template.exerciseStructure.map(ex => ({
        ...ex,
        id: crypto.randomUUID(),
        sets: ex.sets.map(s => ({
          ...s,
          id: crypto.randomUUID(),
          completed: false,
          performedReps: 0
        }))
      })),
      syncStatus: 'localOnly'
    });
    setIsAdding(true);
    setExecutionMode(true);
  };

  const handleDeleteTemplate = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Deseja realmente excluir este template?")) {
      onDeleteTemplate(id);
      refreshTemplates();
    }
  };

  const currentExPR = useMemo(() => {
    if (!currentWorkout.exercises?.[activeExerciseIdx]) return null;
    return exercisePRs.find(p => p.exerciseId === currentWorkout.exercises![activeExerciseIdx].exerciseId);
  }, [activeExerciseIdx, currentWorkout.exercises, exercisePRs]);

  const filteredLibrary = useMemo(() => {
    return exerciseLibrary.filter(ex => 
      ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ex.muscleGroupPrimary.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [exerciseLibrary, searchTerm]);

  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-8 pb-32 animate-in fade-in duration-500">
      
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 px-4">
        <div className="space-y-1">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">Sessão Ativa</p>
          <h3 className="text-3xl sm:text-4xl font-black tracking-tighter uppercase">Protocolos</h3>
        </div>
        {!isAdding && (
          <div className="flex bg-zinc-900/60 p-1.5 rounded-2xl border border-zinc-800 shadow-xl self-start sm:self-auto overflow-hidden">
            <button onClick={() => setTab('sessions')} className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'sessions' ? 'bg-white text-black shadow-lg scale-105' : 'text-zinc-500 hover:text-white'}`}>Histórico</button>
            <button onClick={() => setTab('templates')} className={`px-4 sm:px-6 py-2 sm:py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${tab === 'templates' ? 'bg-white text-black shadow-lg scale-105' : 'text-zinc-500 hover:text-white'}`}>Criar Novo</button>
          </div>
        )}
      </div>

      {!isAdding && tab === 'sessions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
          {workouts.length === 0 ? (
            <div className="col-span-full py-32 text-center opacity-30 border-2 border-dashed border-zinc-800 rounded-[3rem]">
              <FolderHeart className="mx-auto mb-6 w-16 h-16" />
              <p className="text-xs font-black uppercase tracking-[0.3em]">Histórico vazio</p>
            </div>
          ) : (
            workouts.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(w => (
              <div key={w.id} className="bg-[#141414] border-2 border-zinc-900 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl flex flex-col justify-between h-56 sm:h-64 hover:border-zinc-700 transition-all group relative overflow-hidden">
                {w.isPRSession && (
                  <div className="absolute top-0 right-0 p-2 bg-brand-gradient rounded-bl-3xl shadow-lg z-10 flex items-center gap-2 px-4">
                    <Trophy size={14} className="text-black fill-current" />
                    <span className="text-[10px] font-black text-black uppercase tracking-widest">Recorde Batido!</span>
                  </div>
                )}
                <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xl sm:text-2xl font-black tracking-tighter leading-none group-hover:text-theme-primary transition-colors">{w.name}</h4>
                      <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">{new Date(w.date).toLocaleDateString('pt-BR')}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                       <span className="text-[9px] sm:text-[10px] bg-zinc-900 text-zinc-500 px-3 py-1 rounded-lg font-black uppercase tracking-widest">{w.exercises.length} EXERCÍCIOS</span>
                       {w.isPRSession && <span className="text-[9px] bg-amber-500/10 text-amber-500 px-3 py-1 rounded-lg font-black uppercase tracking-widest border border-amber-500/20">PR detected</span>}
                    </div>
                </div>
                <div className="flex gap-3 mt-8">
                    <button onClick={() => { setCurrentWorkout(w); setIsAdding(true); setExecutionMode(true); }} className="flex-1 py-4 bg-zinc-900 border-2 border-zinc-800 rounded-2xl text-[10px] sm:text-xs font-black uppercase tracking-widest hover:bg-zinc-800 transition-all shadow-xl">Revisar / Repetir</button>
                    <button onClick={() => { if(confirm("Excluir este treino do histórico?")) onDeleteWorkout(w.id); }} className="p-4 text-zinc-700 hover:text-red-500 transition-colors bg-black/20 rounded-2xl"><Trash2 className="w-5 h-5 sm:w-6 sm:h-6" /></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {!isAdding && tab === 'templates' && (
        <div className="space-y-8 px-4 animate-in slide-in-from-bottom-4">
          <button 
            onClick={startNewWorkout}
            className="w-full bg-brand-gradient p-1 rounded-[2.5rem] shadow-2xl transition-all active:scale-95 group"
          >
            <div className="bg-[#111] rounded-[2.3rem] p-10 flex flex-col items-center justify-center gap-4 group-hover:bg-transparent transition-colors">
              <div className="w-16 h-16 rounded-3xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                <Plus className="text-white" size={32} />
              </div>
              <div className="text-center">
                <h4 className="text-2xl font-black tracking-tighter uppercase text-white">Criar Protocolo do Zero</h4>
                <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest mt-1">Configure exercícios, séries e metas manualmente</p>
              </div>
            </div>
          </button>

          <div className="space-y-4">
            <h5 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest ml-2">Sugestões e Templates</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {templates.length === 0 ? (
                 <div className="col-span-full py-10 text-center opacity-30 bg-zinc-900/50 rounded-[2rem] border-2 border-dashed border-zinc-800">
                    <LayoutTemplate className="mx-auto mb-3" size={32} />
                    <p className="text-[10px] font-black uppercase tracking-widest">Nenhum template salvo ainda</p>
               </div>
               ) : (
                 templates.map(t => (
                   <button 
                    key={t.id}
                    onClick={() => startFromTemplate(t)}
                    className="bg-[#141414] border-2 border-zinc-900 p-8 rounded-[2.5rem] text-left hover:border-zinc-700 transition-all shadow-xl flex items-center justify-between group"
                   >
                     <div className="flex-1">
                        <h4 className="text-xl font-black tracking-tighter uppercase group-hover:text-theme-primary">{t.name}</h4>
                        <p className="text-[10px] text-zinc-600 font-black uppercase mt-1 tracking-widest">{t.exerciseStructure.length} Exercícios</p>
                     </div>
                     <div className="flex items-center gap-3">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteTemplate(e, t.id); }}
                          className="p-3 bg-zinc-900 rounded-xl text-zinc-700 hover:text-red-500 transition-colors border border-zinc-800"
                        >
                          <Trash2 size={18} />
                        </button>
                        <Play className="text-zinc-800 group-hover:text-white transition-colors" size={24} />
                     </div>
                   </button>
                 ))
               )}
            </div>
          </div>
        </div>
      )}

      {isAdding && (
        <div className="bg-[#111] border border-zinc-800 rounded-[2rem] sm:rounded-[3.5rem] p-4 sm:p-8 md:p-12 space-y-8 sm:space-y-12 animate-in fade-in zoom-in-95 duration-500 shadow-2xl mx-1 sm:mx-2 overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between gap-6 sm:gap-8">
            <div className="flex-1 space-y-2">
               <input 
                 className="bg-transparent text-xl sm:text-4xl font-black tracking-tighter border-b-2 border-zinc-800 focus:border-[var(--brand-color)] focus:outline-none placeholder-zinc-800 w-full pb-2 sm:pb-3 transition-all"
                 placeholder="Dê um nome ao treino..."
                 value={currentWorkout.name}
                 onChange={e => setCurrentWorkout({...currentWorkout, name: e.target.value})}
               />
               <p className="text-[9px] sm:text-xs font-black text-zinc-500 uppercase tracking-widest">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
            <div className="flex gap-2 sm:gap-3 items-center">
              <button 
                onClick={() => setShowTools(true)}
                className="p-3 sm:p-4 bg-zinc-900 border-2 border-zinc-800 rounded-2xl text-zinc-600 hover:text-white transition-all shadow-xl"
              >
                <Calculator size={20} className="sm:w-6 sm:h-6" />
              </button>
              <button 
                onClick={() => { setExecutionMode(!executionMode); setExpandedExIdx(null); }}
                className={`h-10 sm:h-14 px-4 sm:px-8 rounded-2xl font-black uppercase text-[9px] sm:text-xs tracking-widest border-2 transition-all shadow-xl ${executionMode ? 'bg-[var(--brand-color)] text-black border-[var(--brand-color)]' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
              >
                {executionMode ? 'Treino' : 'Edição'}
              </button>
            </div>
          </div>

          <div className="space-y-10">
            {executionMode ? (
              <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-4 no-scrollbar -mx-2 px-2">
                {currentWorkout.exercises?.map((ex, idx) => (
                  <button 
                    key={ex.id} 
                    onClick={() => setActiveExerciseIdx(idx)} 
                    className={`whitespace-nowrap px-6 py-3.5 rounded-2xl font-black uppercase text-[10px] sm:text-xs tracking-widest transition-all border-2 shadow-lg relative ${activeExerciseIdx === idx ? 'bg-white text-black border-white scale-105' : 'bg-zinc-950 text-zinc-600 border-zinc-900 hover:border-zinc-700'}`}
                  >
                    {idx + 1}. {ex.name}
                    {ex.hasNewPR && <Star className="absolute -top-1 -right-1 text-amber-500 fill-current" size={12} />}
                  </button>
                ))}
              </div>
            ) : null}

            {executionMode ? (
              currentWorkout.exercises?.[activeExerciseIdx] ? (
                <div className="space-y-10">
                  <div className="bg-zinc-950/60 p-5 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] border border-zinc-900 space-y-10">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xl sm:text-4xl font-black tracking-tighter text-white leading-tight break-words">{currentWorkout.exercises[activeExerciseIdx].name}</h4>
                        <p className="text-[9px] sm:text-xs text-zinc-600 font-black uppercase tracking-[0.2em] mt-2 sm:mt-3">Foco: {currentWorkout.exercises[activeExerciseIdx].muscleGroup} · Cargas em KG</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setShowTools(true)} className="flex items-center gap-2 bg-zinc-900 px-3 py-1.5 rounded-xl text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-zinc-400 hover:text-white border border-zinc-800">
                          Plate Calc <Info size={10} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3 sm:space-y-5">
                      <div className="grid grid-cols-[3.5rem_1fr_1fr_1fr_3rem] sm:grid-cols-[5.5rem_1fr_1fr_1fr_5rem] gap-2 sm:gap-6 px-1 text-[7px] sm:text-xs font-black uppercase text-zinc-700 tracking-[0.1em] text-center">
                        <span>Tipo</span><span>Carga</span><span>Alvo</span><span>Realiz.</span><span>Status</span>
                      </div>

                      {currentWorkout.exercises[activeExerciseIdx].sets.map((s, sIdx) => (
                        <div key={s.id} className={`grid grid-cols-[3.5rem_1fr_1fr_1fr_3rem] sm:grid-cols-[5.5rem_1fr_1fr_1fr_5rem] gap-2 sm:gap-6 items-center transition-all ${s.completed ? 'opacity-30 scale-[0.98]' : 'opacity-100'}`}>
                          <button 
                            onClick={() => {
                              const exs = [...(currentWorkout.exercises || [])];
                              exs[activeExerciseIdx].sets[sIdx].setType = NEXT_SET_TYPE[exs[activeExerciseIdx].sets[sIdx].setType];
                              setCurrentWorkout({...currentWorkout, exercises: exs});
                            }} 
                            className="h-10 sm:h-16 rounded-xl sm:rounded-2xl text-center font-black text-[8px] sm:text-xs border-2 border-zinc-900 bg-zinc-900/50 text-zinc-500 shadow-inner hover:border-zinc-700 transition-all"
                          >
                            {SET_TYPE_LABELS[s.setType]}
                          </button>
                          <input type="number" inputMode="decimal" className="bg-zinc-900 border-2 border-zinc-800 h-10 sm:h-16 rounded-xl sm:rounded-2xl text-center text-sm sm:text-xl font-black text-white focus:outline-none focus:border-theme-primary w-full shadow-inner transition-all tabular-nums" value={s.weight || ''} placeholder="0" onChange={e => updateSetValue(activeExerciseIdx, sIdx, 'weight', Number(e.target.value))} />
                          <div className="bg-zinc-900/30 border-2 border-zinc-800/50 h-10 sm:h-16 rounded-xl sm:rounded-2xl flex items-center justify-center text-xs sm:text-lg font-black text-zinc-600 italic">{s.reps}</div>
                          <input type="number" inputMode="numeric" className="bg-zinc-900 border-2 border-zinc-800 h-10 sm:h-16 rounded-xl sm:rounded-2xl text-center text-sm sm:text-xl font-black text-white focus:outline-none focus:border-theme-primary w-full shadow-inner transition-all tabular-nums" value={s.performedReps || ''} placeholder="0" onChange={e => updateSetValue(activeExerciseIdx, sIdx, 'performedReps', Number(e.target.value))} />
                          <button onClick={() => handleToggleSet(activeExerciseIdx, sIdx)} className={`h-10 sm:h-16 w-full rounded-xl sm:rounded-2xl flex items-center justify-center transition-all shadow-xl border-2 ${s.completed ? 'bg-emerald-500 border-emerald-500 text-black' : 'bg-zinc-900 border-zinc-800 text-zinc-700 hover:bg-zinc-800'}`}>{s.completed ? <CheckCircle2 className="w-4 h-4 sm:w-7 h-7" /> : <div className="w-3 h-3 sm:w-6 sm:h-6 border-[3px] sm:border-4 border-zinc-800 rounded-lg sm:rounded-xl" />}</button>
                        </div>
                      ))}
                    </div>
                    
                    {currentExPR && (
                      <div className="mt-8 sm:mt-12 space-y-4 sm:space-y-6">
                        <div className="flex items-center gap-3">
                          <Trophy className="text-theme-primary" size={18} />
                          <h5 className="text-[9px] sm:text-[11px] font-black uppercase tracking-widest text-zinc-400">Marcos Históricos</h5>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                           <div className="bg-zinc-900/40 p-3 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border border-zinc-800 group hover:border-zinc-700 transition-all">
                              <p className="text-[7px] sm:text-[8px] font-black uppercase text-zinc-600 tracking-widest mb-1">Carga Máxima</p>
                              <p className="text-lg sm:text-xl font-black">{currentExPR.topWeight.value}kg</p>
                              <p className="text-[6px] sm:text-[7px] font-bold text-zinc-700 mt-1">{new Date(currentExPR.topWeight.date).toLocaleDateString()}</p>
                           </div>
                           <div className="bg-zinc-900/40 p-3 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border border-zinc-800 group hover:border-zinc-700 transition-all">
                              <p className="text-[7px] sm:text-[8px] font-black uppercase text-zinc-600 tracking-widest mb-1">Reps Máximas</p>
                              <p className="text-lg sm:text-xl font-black">{currentExPR.topReps.value} reps</p>
                              <p className="text-[6px] sm:text-[7px] font-bold text-zinc-700 mt-1">{currentExPR.topReps.weight}kg</p>
                           </div>
                           <div className="bg-zinc-900/40 p-3 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border border-zinc-800 group hover:border-zinc-700 transition-all">
                              <p className="text-[7px] sm:text-[8px] font-black uppercase text-zinc-600 tracking-widest mb-1">Volume</p>
                              <p className="text-lg sm:text-xl font-black">{currentExPR.topVolume.value}kg</p>
                              <p className="text-[6px] sm:text-[7px] font-bold text-zinc-700 mt-1">SESSÃO ÚNICA</p>
                           </div>
                           <div className="bg-zinc-900/40 p-3 sm:p-5 rounded-2xl sm:rounded-[1.5rem] border border-zinc-800 group hover:border-zinc-700 transition-all">
                              <p className="text-[7px] sm:text-[8px] font-black uppercase text-zinc-600 tracking-widest mb-1">1RM</p>
                              <p className="text-lg sm:text-xl font-black">{currentExPR.top1RM.value}kg</p>
                              <p className="text-[6px] sm:text-[7px] font-bold text-zinc-700 mt-1">EPLEY</p>
                           </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : null
            ) : (
              <div className="space-y-4 px-1 sm:px-0">
                {currentWorkout.exercises?.map((ex, idx) => (
                  <div key={ex.id} className="bg-zinc-900/40 border-2 border-zinc-800 rounded-[1.5rem] sm:rounded-[2rem] shadow-xl hover:border-zinc-700 transition-all overflow-hidden flex flex-col group">
                    {/* Header do Exercício - Clicável para expandir */}
                    <div 
                      className="p-4 sm:p-6 flex justify-between items-center cursor-pointer"
                      onClick={() => setExpandedExIdx(expandedExIdx === idx ? null : idx)}
                    >
                      <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
                        <span className="text-zinc-800 font-black text-2xl sm:text-5xl italic shrink-0">{idx + 1}</span>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-base sm:text-2xl font-black tracking-tight truncate pr-2">{ex.name}</h4>
                          <p className="text-[8px] sm:text-xs text-zinc-600 font-black uppercase tracking-[0.1em] mt-1">{ex.muscleGroup} · {ex.sets.length} séries</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                         <button 
                          onClick={(e) => { e.stopPropagation(); if(confirm("Remover este exercício?")) setCurrentWorkout({...currentWorkout, exercises: (currentWorkout.exercises || []).filter(e => e.id !== ex.id)}); }} 
                          className="p-2 sm:p-3 bg-zinc-950 text-zinc-800 hover:text-red-500 transition-all border border-zinc-800 rounded-lg sm:rounded-xl"
                        >
                          <Trash2 size={16} className="sm:w-5 sm:h-5" />
                        </button>
                        <ChevronDown className={`text-zinc-700 w-4 h-4 sm:w-6 sm:h-6 transition-transform duration-300 ${expandedExIdx === idx ? 'rotate-180' : ''}`} />
                      </div>
                    </div>

                    {/* Conteúdo Expandido - Gerenciamento de Séries (Grid Refatorado para Mobile) */}
                    {expandedExIdx === idx && (
                      <div className="px-3 sm:px-6 pb-6 sm:pb-8 space-y-4 sm:space-y-6 animate-in slide-in-from-top-4 duration-300 border-t border-zinc-800/50 pt-4 sm:pt-6">
                        <div className="grid grid-cols-[2.8rem_1fr_1fr_2.5rem] sm:grid-cols-[1fr_1fr_1fr_3.5rem] gap-2 sm:gap-4 px-1 text-[8px] sm:text-[9px] font-black uppercase text-zinc-700 tracking-[0.1em] text-center">
                          <span>Tipo</span><span>Carga</span><span>Alvo</span><span>Ação</span>
                        </div>
                        
                        {ex.sets.map((s, sIdx) => (
                          <div key={s.id} className="grid grid-cols-[2.8rem_1fr_1fr_2.5rem] sm:grid-cols-[1fr_1fr_1fr_3.5rem] gap-2 sm:gap-4 items-center group/row">
                             <button 
                                onClick={() => {
                                  const exs = [...(currentWorkout.exercises || [])];
                                  exs[idx].sets[sIdx].setType = NEXT_SET_TYPE[exs[idx].sets[sIdx].setType];
                                  setCurrentWorkout({...currentWorkout, exercises: exs});
                                }}
                                className="bg-zinc-950 border border-zinc-800 h-9 sm:h-12 rounded-lg sm:rounded-xl text-center text-[8px] sm:text-[10px] font-black uppercase text-zinc-500 hover:border-zinc-700 transition-all shrink-0"
                             >
                               {SET_TYPE_LABELS[s.setType]}
                             </button>
                             <input 
                               type="number" 
                               inputMode="decimal"
                               className="bg-zinc-950 border border-zinc-800 h-9 sm:h-12 rounded-lg sm:rounded-xl text-center text-sm sm:text-base font-black text-white focus:outline-none focus:border-zinc-500 transition-all tabular-nums w-full" 
                               value={s.weight || ''} 
                               placeholder="0" 
                               onChange={e => updateSetValue(idx, sIdx, 'weight', Number(e.target.value))} 
                             />
                             <input 
                               type="number" 
                               inputMode="numeric"
                               className="bg-zinc-950 border border-zinc-800 h-9 sm:h-12 rounded-lg sm:rounded-xl text-center text-sm sm:text-base font-black text-white focus:outline-none focus:border-zinc-500 transition-all tabular-nums w-full" 
                               value={s.reps || ''} 
                               placeholder="0" 
                               onChange={e => updateSetValue(idx, sIdx, 'reps', Number(e.target.value))} 
                             />
                             <button 
                               onClick={() => { if(ex.sets.length > 1) removeSet(idx, sIdx); else alert("O exercício precisa de ao menos 1 série."); }}
                               className="h-9 sm:h-12 w-full flex items-center justify-center text-zinc-800 hover:text-red-500 transition-all active:scale-90"
                             >
                               <Trash2 size={16} className="sm:w-[18px] sm:h-[18px]" />
                             </button>
                          </div>
                        ))}
                        
                        <button 
                          onClick={() => addSet(idx)}
                          className="w-full py-3 sm:py-4 bg-zinc-900/30 border-2 border-dashed border-zinc-800 rounded-xl text-[8px] sm:text-[9px] font-black uppercase text-zinc-700 hover:text-zinc-500 hover:border-zinc-700 transition-all flex items-center justify-center gap-2"
                        >
                          <Plus size={12} className="sm:w-[14px] sm:h-[14px]" /> Adicionar Nova Série
                        </button>
                      </div>
                    )}
                  </div>
                ))}
                
                <button 
                  onClick={() => setShowLibrary({ active: true, type: 'add', index: null })} 
                  className="w-full py-12 sm:py-16 border-2 border-dashed border-zinc-800 rounded-[2rem] sm:rounded-[2.5rem] bg-zinc-900/5 hover:bg-zinc-900/15 flex flex-col items-center gap-4 hover:border-zinc-600 transition-all group mt-4 sm:mt-6 px-4"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-zinc-900 rounded-xl sm:rounded-2xl flex items-center justify-center border border-zinc-800 group-hover:scale-110 transition-transform">
                    <Plus className="text-zinc-600 group-hover:text-zinc-400" size={20} />
                  </div>
                  <span className="font-black uppercase text-[9px] sm:text-[10px] tracking-[0.3em] text-zinc-700 group-hover:text-zinc-500 text-center">Inserir Exercício vODS</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-6 sm:pt-10 border-t border-zinc-800">
             <button onClick={() => setIsAdding(false)} className="px-8 sm:px-12 py-4 sm:py-5 bg-zinc-950 border-2 border-zinc-900 rounded-2xl font-black uppercase text-[9px] sm:text-xs tracking-widest text-zinc-600 hover:text-white transition-all shadow-xl active:scale-95">Descartar</button>
             <button 
               onClick={() => { 
                if (currentWorkout.exercises?.length === 0) return alert("Adicione ao menos 1 exercício."); 
                onSaveWorkout(currentWorkout as Workout); 
                setIsAdding(false); 
               }} 
               className="flex-1 py-4 sm:py-5 rounded-2xl font-black uppercase text-[9px] sm:text-xs tracking-[0.3em] bg-white text-black shadow-2xl active:scale-95 transition-all hover:bg-zinc-200"
             >
                Salvar Protocolo
             </button>
          </div>
        </div>
      )}

      {showTools && <CalculatorTools user={StorageService.getUser()} onClose={() => setShowTools(false)} themeColor={themeColor} />}
      {showRestTimer.active && <RestTimer onClose={() => setShowRestTimer({...showRestTimer, active: false})} themeColor={themeColor} initialSeconds={showRestTimer.seconds} isSmart={true} />}
      
      {showLibrary.active && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0e0e0e] border-2 border-zinc-800 w-full max-w-2xl rounded-[2.5rem] sm:rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]">
            <div className="p-6 sm:p-10 border-b border-zinc-900 flex items-center justify-between">
              <h4 className="text-xl sm:text-3xl font-black tracking-tighter uppercase italic">Catálogo de Atleta</h4>
              <button onClick={() => setShowLibrary({ active: false, type: 'add', index: null })} className="p-2 sm:p-3 text-zinc-600 hover:text-white transition-all"><X className="w-6 h-6 sm:w-8 sm:h-8" /></button>
            </div>
            <div className="px-6 sm:p-10 py-4 sm:py-5 bg-zinc-900/20 flex items-center gap-4 sm:gap-5 border-b border-zinc-900">
              <Search className="text-zinc-700 w-5 h-5 sm:w-7 sm:h-7" />
              <input autoFocus className="bg-transparent flex-1 text-sm sm:text-lg font-black focus:outline-none placeholder-zinc-800 text-white uppercase tracking-widest" placeholder="NOME OU GRUPO..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-3 no-scrollbar">
              {filteredLibrary.map(ex => (
                <button key={ex.id} onClick={() => addExercise(ex)} className="w-full text-left p-5 sm:p-8 bg-zinc-900/30 hover:bg-zinc-900 rounded-[2rem] sm:rounded-[2.5rem] flex items-center justify-between group transition-all border-2 border-transparent hover:border-zinc-800">
                  <div className="flex-1 mr-4 min-w-0">
                    <p className="font-black text-zinc-300 text-sm sm:text-2xl group-hover:text-white transition-colors tracking-tight line-clamp-1">{ex.name}</p>
                    <p className="text-[8px] sm:text-[10px] uppercase text-zinc-700 font-black tracking-[0.2em] mt-1 sm:mt-2 italic line-clamp-1">{ex.muscleGroupPrimary} · {ex.equipment}</p>
                  </div>
                  <div className="p-3 sm:p-4 bg-zinc-950 rounded-xl sm:rounded-2xl group-hover:bg-white group-hover:text-black transition-all shadow-xl flex-shrink-0"><Plus size={18} className="sm:w-6 sm:h-6" /></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default WorkoutModule;
