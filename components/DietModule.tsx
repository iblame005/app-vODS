
import React, { useState, useMemo, useCallback } from 'react';
import { Loader2, Sparkles, Utensils, Zap, Trash2, X, Scale, PieChart } from 'lucide-react';
import { FoodEntry, User } from '../types';
import { GeminiService } from '../services/gemini';

const QUICK_FOODS = [
  { name: 'Arroz Branco', p: 0.02, c: 0.28, f: 0, cal: 1.3, unit: 'g' },
  { name: 'Frango Grelhado', p: 0.31, c: 0, f: 0.03, cal: 1.65, unit: 'g' },
  { name: 'Ovo Cozido', p: 6, c: 1, f: 5, cal: 70, unit: 'un' },
  { name: 'Feijão Carioca', p: 0.05, c: 0.14, f: 0.01, cal: 0.76, unit: 'g' },
  { name: 'Whey Protein', p: 24, c: 3, f: 2, cal: 120, unit: 'dose' },
  { name: 'Banana', p: 1, c: 23, f: 0, cal: 90, unit: 'un' },
];

interface DietModuleProps {
  user: User;
  foodEntries: FoodEntry[];
  onAddFood: (food: FoodEntry) => void;
  onDeleteFood: (id: string) => void;
}

const DietModule: React.FC<DietModuleProps> = React.memo(({ user, foodEntries, onAddFood, onDeleteFood }) => {
  const [query, setQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [quantityPicker, setQuantityPicker] = useState<{ active: boolean; food: typeof QUICK_FOODS[0] | null }>({ active: false, food: null });
  const [amount, setAmount] = useState('100');

  const totals = useMemo(() => foodEntries.reduce((acc, curr) => ({
    cal: acc.cal + curr.calories,
    pro: acc.pro + curr.protein,
    cho: acc.cho + curr.carbs,
    fat: acc.fat + curr.fat
  }), { cal: 0, pro: 0, cho: 0, fat: 0 }), [foodEntries]);

  const handleRegisterIA = async () => {
    if (!query) return;
    setIsAnalyzing(true);
    try {
      const result = await GeminiService.analyzeFood(query);
      onAddFood({
        id: crypto.randomUUID(),
        userId: user.id,
        name: result.name,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
        calories: result.calories,
        date: new Date().toISOString().split('T')[0],
        mealType: 'snack'
      });
      setQuery('');
    } catch (err) {
      alert("Erro ao analisar com IA.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleQuickAdd = () => {
    if (!quantityPicker.food) return;
    const qty = Number(amount);
    const f = quantityPicker.food;

    onAddFood({
      id: crypto.randomUUID(),
      userId: user.id,
      name: f.unit === 'g' ? `${qty}g ${f.name}` : `${qty}x ${f.name}`,
      protein: Math.round((f.p || 0) * (f.unit === 'g' ? qty : 1) * (f.unit !== 'g' ? qty : 1)),
      carbs: Math.round((f.c || 0) * (f.unit === 'g' ? qty : 1) * (f.unit !== 'g' ? qty : 1)),
      fat: Math.round((f.f || 0) * (f.unit === 'g' ? qty : 1) * (f.unit !== 'g' ? qty : 1)),
      calories: Math.round((f.cal || 0) * (f.unit === 'g' ? qty : 1) * (f.unit !== 'g' ? qty : 1)),
      date: new Date().toISOString().split('T')[0],
      mealType: 'snack'
    });
    setQuantityPicker({ active: false, food: null });
    setAmount('100');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32 animate-in fade-in duration-500">
      
      {/* MACRO SUMMARY COMPACT */}
      <div className="grid grid-cols-4 gap-4 bg-[#141414] border border-zinc-800 p-6 rounded-[2rem] shadow-xl">
         <div className="text-center">
            <p className="text-lg font-black text-white">{totals.cal}</p>
            <p className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Kcal</p>
         </div>
         <div className="text-center border-l border-zinc-800">
            <p className="text-lg font-black text-blue-400">{totals.pro}g</p>
            <p className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Prot</p>
         </div>
         <div className="text-center border-l border-zinc-800">
            <p className="text-lg font-black text-purple-400">{totals.cho}g</p>
            <p className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Carb</p>
         </div>
         <div className="text-center border-l border-zinc-800">
            <p className="text-lg font-black text-orange-400">{totals.fat}g</p>
            <p className="text-[8px] font-black uppercase text-zinc-600 tracking-widest">Gord</p>
         </div>
      </div>

      {/* IA BOX - SIMPLIFIED */}
      <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl">
         <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800">
               <Sparkles className="text-yellow-500" size={20} />
            </div>
            <div>
               <h3 className="font-black text-lg">Registro via IA</h3>
               <p className="text-[9px] text-zinc-600 font-black uppercase tracking-widest">Descreva sua refeição livremente</p>
            </div>
         </div>

         <div className="space-y-4">
            <textarea 
              value={query} 
              onChange={e => setQuery(e.target.value)} 
              placeholder="Ex: 2 ovos mexidos, uma fatia de pão integral..." 
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-sm font-bold text-white focus:outline-none focus:border-zinc-500 min-h-[120px] transition-all placeholder-zinc-800 resize-none" 
            />

            <button 
              onClick={handleRegisterIA} 
              disabled={isAnalyzing || !query} 
              className={`w-full py-4 rounded-xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-3 transition-all ${isAnalyzing ? 'bg-zinc-800 text-zinc-500' : 'bg-white text-black active:scale-[0.98]'}`}
            >
              {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} fill="black" />}
              {isAnalyzing ? 'Analisando...' : 'REGISTRAR REFEIÇÃO'}
            </button>
         </div>
      </div>

      {/* QUICK ADD GRID */}
      <div className="space-y-4 px-2">
        <h3 className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">Atalhos</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {QUICK_FOODS.map(f => (
            <button 
              key={f.name} 
              onClick={() => setQuantityPicker({ active: true, food: f })} 
              className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl hover:bg-zinc-800 transition-all text-left group"
            >
              <p className="text-sm font-black text-zinc-200">{f.name}</p>
              <p className="text-[8px] text-zinc-600 font-bold uppercase mt-1">Add rápido</p>
            </button>
          ))}
        </div>
      </div>

      {/* MEALS LIST */}
      <div className="space-y-4">
        <h3 className="text-[9px] font-black text-zinc-600 uppercase tracking-widest px-2">Registros de Hoje</h3>
        <div className="bg-[#141414] border border-zinc-800 rounded-[2.5rem] overflow-hidden">
          {foodEntries.length === 0 ? (
            <div className="p-16 text-center opacity-20">
              <Utensils className="mx-auto mb-2" size={32} />
              <p className="text-[9px] font-black uppercase tracking-widest">Nenhuma refeição registrada</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800">
              {foodEntries.slice().reverse().map(entry => (
                <div key={entry.id} className="p-6 flex items-center justify-between hover:bg-zinc-900/50 transition-all group">
                  <div className="flex-1">
                    <p className="font-black text-base text-white">{entry.name}</p>
                    <div className="flex gap-4 mt-1">
                      <span className="text-[8px] text-zinc-500 font-black uppercase">P: <span className="text-blue-400">{entry.protein}g</span></span>
                      <span className="text-[8px] text-zinc-500 font-black uppercase">C: <span className="text-purple-400">{entry.carbs}g</span></span>
                      <span className="text-[8px] text-zinc-500 font-black uppercase">G: <span className="text-orange-400">{entry.fat}g</span></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-black text-xl text-white">{entry.calories}</p>
                      <p className="text-[8px] font-black text-zinc-700 uppercase">kcal</p>
                    </div>
                    <button 
                      onClick={() => onDeleteFood(entry.id)}
                      className="p-2 text-zinc-800 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QUANTITY PICKER MODAL */}
      {quantityPicker.active && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm">
          <div className="bg-[#141414] border border-zinc-800 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl text-center space-y-6">
            <h4 className="text-2xl font-black text-white">{quantityPicker.food?.name}</h4>
            
            <div className="flex items-center gap-3 bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
              <input 
                type="number" 
                autoFocus 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                className="bg-transparent text-4xl font-black text-white w-full text-center focus:outline-none" 
              />
              <span className="text-lg font-black text-zinc-700 uppercase">{quantityPicker.food?.unit}</span>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setQuantityPicker({ active: false, food: null })} className="flex-1 bg-zinc-900 py-4 rounded-xl font-black uppercase text-[10px] text-zinc-500">Sair</button>
              <button onClick={handleQuickAdd} className="flex-1 bg-white py-4 rounded-xl font-black uppercase text-[10px] text-black">Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default DietModule;
