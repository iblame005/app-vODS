
import React, { useState } from 'react';
import { Search, UserPlus, Trophy, LineChart as ChartIcon } from 'lucide-react';
import { User, Workout } from '../types';
import { StorageService } from '../services/storage';

interface SocialModuleProps {
  currentUser: User;
  onAddFriend: (userId: string) => void;
}

const SocialModule: React.FC<SocialModuleProps> = ({ currentUser, onAddFriend }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    if (q.length > 2) {
      setSearchResults(StorageService.searchUsers(q));
    } else {
      setSearchResults([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Search Header */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Encontre seus Parceiros de Treino</h2>
        <p className="text-zinc-500">Acompanhe o progresso dos seus amigos e motivem-se juntos.</p>
        <div className="relative max-w-lg mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou email..."
            className="w-full bg-[#141414] border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-[#7B2FF7] transition-all"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {searchResults.map(user => (
            <div key={user.id} className="bg-[#141414] border border-[#7B2FF7]/30 p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src={user.avatar} className="w-12 h-12 rounded-full border-2 border-zinc-800" alt={user.name} />
                <div>
                  <p className="font-bold">{user.name}</p>
                  <p className="text-xs text-zinc-500">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={() => onAddFriend(user.id)}
                className="p-3 bg-[#7B2FF7] rounded-xl hover:bg-[#6D28D9] transition-colors"
              >
                <UserPlus className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Friends Feed / Progress */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest">Seu Feed Social</h3>
        
        <div className="space-y-4">
           {/* Mock activity cards */}
           <div className="bg-[#141414] border border-zinc-800 p-6 rounded-3xl">
              <div className="flex gap-4 items-start mb-6">
                <img src="https://picsum.photos/seed/ronnie/100" className="w-12 h-12 rounded-full" alt="" />
                <div className="flex-1">
                   <p className="font-bold">Ronnie C. <span className="font-normal text-zinc-500">acabou de completar o treino</span> Power Legs</p>
                   <p className="text-xs text-zinc-600">Há 2 horas</p>
                </div>
                <div className="bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800 flex items-center gap-2">
                  <Trophy className="w-3 h-3 text-yellow-500" />
                  <span className="text-[10px] font-bold">PR!</span>
                </div>
              </div>
              
              <div className="bg-zinc-900/50 rounded-2xl p-4 border border-zinc-800/50">
                 <div className="flex items-center gap-2 mb-4 text-xs font-bold text-zinc-400">
                    <ChartIcon className="w-4 h-4" /> EVOLUÇÃO PÚBLICA (CARGA)
                 </div>
                 {/* Mini progress bars showing consistency */}
                 <div className="flex gap-1 h-8">
                    {[1,1,0,1,1,1,0].map((v, i) => (
                      <div key={i} className={`flex-1 rounded-sm ${v ? 'bg-[#7B2FF7]' : 'bg-zinc-800'}`}></div>
                    ))}
                 </div>
                 <p className="text-[10px] mt-2 text-zinc-600">Consistência de Ronnie: 5 treinos nos últimos 7 dias</p>
              </div>
           </div>

           <div className="bg-[#141414] border border-zinc-800 p-6 rounded-3xl">
              <div className="flex gap-4 items-start mb-6">
                <img src="https://picsum.photos/seed/jay/100" className="w-12 h-12 rounded-full" alt="" />
                <div className="flex-1">
                   <p className="font-bold">Jay C. <span className="font-normal text-zinc-500">bateu a meta de água por 15 dias seguidos!</span></p>
                   <p className="text-xs text-zinc-600">Há 5 horas</p>
                </div>
              </div>
              <div className="flex gap-2">
                 <button className="flex-1 bg-zinc-900 hover:bg-zinc-800 py-3 rounded-xl border border-zinc-800 text-sm font-bold transition-all">👏 Parabéns</button>
                 <button className="flex-1 bg-zinc-900 hover:bg-zinc-800 py-3 rounded-xl border border-zinc-800 text-sm font-bold transition-all">🔥 Inspirador</button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SocialModule;
