
import React, { useState, useMemo } from 'react';
import { X, Calculator, Dumbbell, Hash, ArrowRight } from 'lucide-react';
import { User } from '../types';

interface CalculatorToolsProps {
  user: User;
  onClose: () => void;
  themeColor: string;
}

const CalculatorTools: React.FC<CalculatorToolsProps> = ({ user, onClose, themeColor }) => {
  const [activeTab, setActiveTab] = useState<'1rm' | 'plates'>('1rm');
  
  // 1RM State
  const [weight, setWeight] = useState<string>('80');
  const [reps, setReps] = useState<string>('5');
  
  // Plates State
  const [targetWeight, setTargetWeight] = useState<string>('100');
  const [barWeight, setBarWeight] = useState<number>(user.settings.barWeight || 20);

  const epley1RM = useMemo(() => {
    const w = parseFloat(weight);
    const r = parseInt(reps);
    if (!w || !r) return 0;
    if (r <= 1) return w;
    return Math.round(w * (1 + Math.min(r, 15) / 30));
  }, [weight, reps]);

  const percentages = useMemo(() => {
    if (!epley1RM) return [];
    return [0.6, 0.7, 0.8, 0.85, 0.9, 0.95].map(p => ({
      pct: Math.round(p * 100),
      val: Math.round((epley1RM * p) * 2) / 2 // Arredondar para 0.5kg mais próximo
    }));
  }, [epley1RM]);

  const plateDistribution = useMemo(() => {
    const target = parseFloat(targetWeight);
    if (!target || target <= barWeight) return null;
    
    let remaining = (target - barWeight) / 2;
    const available = [...(user.settings.availablePlates || [25, 20, 15, 10, 5, 2.5, 1.25])].sort((a,b) => b-a);
    const result: number[] = [];

    available.forEach(plate => {
      while (remaining >= plate) {
        result.push(plate);
        remaining -= plate;
      }
    });

    return {
      plates: result,
      actualWeight: (result.reduce((a,b) => a+b, 0) * 2) + barWeight,
      error: remaining > 0
    };
  }, [targetWeight, barWeight, user.settings.availablePlates]);

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl animate-in fade-in">
      <div className="bg-[#111] border-2 border-zinc-800 w-full max-w-lg rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] flex flex-col max-h-[90vh]">
        
        <div className="p-8 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calculator className="text-theme-primary" size={24} />
            <h4 className="text-2xl font-black tracking-tighter uppercase">vODS Tools</h4>
          </div>
          <button onClick={onClose} className="p-3 text-zinc-600 hover:text-white transition-all"><X size={28} /></button>
        </div>

        <div className="flex p-2 bg-zinc-900/50 m-6 rounded-2xl border border-zinc-800">
          <button 
            onClick={() => setActiveTab('1rm')}
            className={`flex-1 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${activeTab === '1rm' ? 'bg-white text-black shadow-lg' : 'text-zinc-600'}`}
          >
            1RM Epley
          </button>
          <button 
            onClick={() => setActiveTab('plates')}
            className={`flex-1 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest transition-all ${activeTab === 'plates' ? 'bg-white text-black shadow-lg' : 'text-zinc-600'}`}
          >
            Anilhas / Barra
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 pt-0 space-y-10 no-scrollbar">
          {activeTab === '1rm' ? (
            <div className="space-y-10 animate-in slide-in-from-right-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Carga (kg)</label>
                  <input 
                    type="number" 
                    value={weight} 
                    onChange={e => setWeight(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-center focus:outline-none focus:border-theme-primary transition-all"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Repetições</label>
                  <input 
                    type="number" 
                    value={reps} 
                    onChange={e => setReps(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-2xl font-black text-center focus:outline-none focus:border-theme-primary transition-all"
                  />
                </div>
              </div>

              <div className="bg-brand-gradient p-1 rounded-[2.5rem] shadow-2xl">
                <div className="bg-[#0e0e0e] rounded-[2.3rem] p-8 text-center">
                   <p className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.3em] mb-1">1RM Estimado</p>
                   <h2 className="text-6xl font-black tracking-tighter text-glow" style={{'--color-primary': themeColor} as any}>{epley1RM}<span className="text-lg ml-2 text-zinc-600">kg</span></h2>
                </div>
              </div>

              <div className="space-y-4">
                 <h5 className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1 text-center">Percentuais de Força</h5>
                 <div className="grid grid-cols-2 gap-3">
                    {percentages.map(p => (
                      <div key={p.pct} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl flex justify-between items-center group hover:border-zinc-700 transition-all">
                        <span className="text-[10px] font-black text-zinc-600 group-hover:text-zinc-400">{p.pct}%</span>
                        <span className="text-lg font-black">{p.val}kg</span>
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          ) : (
            <div className="space-y-10 animate-in slide-in-from-left-4">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Peso Alvo Total (kg)</label>
                  <input 
                    type="number" 
                    value={targetWeight} 
                    onChange={e => setTargetWeight(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-4xl font-black text-center focus:outline-none focus:border-theme-primary transition-all"
                  />
                </div>
                <div className="flex items-center justify-center gap-4">
                  <button onClick={() => setBarWeight(20)} className={`flex-1 py-3 rounded-xl font-black uppercase text-[9px] border-2 transition-all ${barWeight === 20 ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-transparent border-zinc-900 text-zinc-600'}`}>Barra 20kg</button>
                  <button onClick={() => setBarWeight(15)} className={`flex-1 py-3 rounded-xl font-black uppercase text-[9px] border-2 transition-all ${barWeight === 15 ? 'bg-zinc-800 border-zinc-600 text-white' : 'bg-transparent border-zinc-900 text-zinc-600'}`}>Barra 15kg</button>
                </div>
              </div>

              {plateDistribution ? (
                <div className="space-y-8">
                  <div className="flex flex-col items-center gap-6">
                    <div className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">Distribuição por lado</div>
                    <div className="flex items-center gap-3 flex-wrap justify-center">
                       {plateDistribution.plates.length > 0 ? plateDistribution.plates.map((p, i) => (
                         <div key={i} className="w-16 h-16 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center shadow-xl group hover:border-theme-primary transition-all">
                            <span className="text-xs font-black">{p}</span>
                         </div>
                       )) : <p className="text-zinc-700 font-bold">Sem anilhas necessárias</p>}
                    </div>
                  </div>
                  
                  <div className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 text-center">
                    <p className="text-[9px] font-black uppercase text-zinc-600 tracking-widest">Peso Final Alcançável</p>
                    <p className="text-3xl font-black mt-1">{plateDistribution.actualWeight}kg</p>
                    {plateDistribution.error && (
                      <p className="text-[9px] text-orange-500 font-black uppercase mt-2">Diferença residual detectada</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-20 text-center opacity-30">
                  <Dumbbell className="mx-auto mb-4" size={48} />
                  <p className="text-xs font-black uppercase tracking-widest">Insira o peso para calcular</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalculatorTools;
