
import React, { useMemo, useState } from 'react';
import { Droplets, Plus } from 'lucide-react';
import { WaterLog, User } from '../types';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface WaterModuleProps {
  user: User;
  waterLogs: WaterLog[];
  onAddWater: (amount: number) => void;
}

const WaterModule: React.FC<WaterModuleProps> = ({ user, waterLogs, onAddWater }) => {
  const [customAmount, setCustomAmount] = useState('');
  const today = new Date().toISOString().split('T')[0];
  const themeColor = user.themeColor;
  
  const todayAmount = useMemo(() => {
    const log = waterLogs.find(l => l.date === today);
    return log ? log.amount : 0;
  }, [waterLogs, today]);

  const percentage = Math.min((todayAmount / user.goals.water) * 100, 100);

  const handleCustomAdd = () => {
    const amount = Number(customAmount);
    if (amount > 0) {
      onAddWater(amount);
      setCustomAmount('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500 pb-24">
      <div className="lg:col-span-1 bg-[#141414] border border-zinc-800 p-10 rounded-[3rem] flex flex-col items-center text-center relative overflow-hidden shadow-2xl min-h-[500px]">
        <div className="relative w-56 h-56 mb-12">
           <div className="absolute inset-0 rounded-full bg-zinc-900 border-4 border-zinc-800 shadow-inner overflow-hidden">
              <div 
                className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-in-out"
                style={{ height: `${percentage}%`, backgroundColor: themeColor }}
              ></div>
           </div>
           <div className="absolute inset-0 flex flex-col items-center justify-center relative z-10">
              <Droplets className={`w-10 h-10 mb-2 ${percentage > 50 ? 'text-black' : ''}`} style={percentage <= 50 ? { color: themeColor } : {}} />
              <span className={`text-4xl font-black tracking-tighter ${percentage > 50 ? 'text-black' : 'text-white'}`}>{todayAmount}ml</span>
              <span className={`text-[9px] font-black uppercase tracking-widest mt-1 ${percentage > 50 ? 'text-black/50' : 'text-zinc-600'}`}>meta: {user.goals.water}ml</span>
           </div>
        </div>

        <div className="space-y-4 w-full">
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => onAddWater(250)} style={{ backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000' : '#FFF' }} className="p-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 transition-all">+ 250ml</button>
            <button onClick={() => onAddWater(500)} className="bg-zinc-800 p-4 rounded-2xl font-black uppercase text-[10px] tracking-widest text-zinc-300 active:scale-95 transition-all shadow-inner">+ 500ml</button>
          </div>
          
          <div className="bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 flex items-center gap-2 shadow-inner">
             <input 
               type="number" 
               placeholder="Qtd custom..."
               className="bg-transparent flex-1 px-4 py-2 text-xs font-black focus:outline-none placeholder-zinc-800"
               value={customAmount}
               onChange={(e) => setCustomAmount(e.target.value)}
             />
             <button onClick={handleCustomAdd} style={{ color: themeColor }} className="p-2 bg-zinc-800 rounded-xl active:scale-90"><Plus size={18} /></button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 bg-[#141414] border border-zinc-800 p-10 rounded-[3rem] h-full shadow-xl">
         <h3 className="text-sm font-black text-zinc-400 uppercase tracking-widest mb-10">Histórico de Hidratação</h3>
         <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={waterLogs.slice(-7)}>
                <XAxis dataKey="date" hide />
                <Tooltip cursor={{ fill: '#1C1C1E' }} contentStyle={{ backgroundColor: '#18181B', border: 'none', borderRadius: '12px' }} />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {waterLogs.slice(-7).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.amount >= user.goals.water ? themeColor : '#27272A'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

export default WaterModule;
