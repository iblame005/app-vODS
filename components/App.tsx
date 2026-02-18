
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import WorkoutModule from './components/WorkoutModule';
import DietModule from './components/DietModule';
import WaterModule from './components/WaterModule';
import CardioModule from './components/CardioModule';
import GalleryModule from './components/GalleryModule';
import FAB from './components/FAB';
import ThemeCustomizer from './components/ThemeCustomizer';
import { AppSection, User, Workout, FoodEntry, WaterLog, AppTheme } from '../types';
import { StorageService, DEFAULT_THEME } from '../services/storage';
import { PRESET_COLORS } from '../constants';
import { Save, User as UserIcon, Target, Flame, Check, Palette, Droplets } from 'lucide-react';

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<AppSection>(AppSection.DASHBOARD);
  const [user, setUser] = useState<User | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [foodEntries, setFoodEntries] = useState<FoodEntry[]>([]);
  const [waterLogs, setWaterLogs] = useState<WaterLog[]>([]);
  
  const [editUser, setEditUser] = useState<User | null>(null);
  const [saveStatus, setSaveStatus] = useState(false);

  const adjustBrightness = (hex: string, percent: number) => {
    const num = parseInt(hex.replace("#",""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
  };

  const applyThemeToCSS = useCallback((theme: AppTheme) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-secondary', theme.secondary);
    root.style.setProperty('--color-bg', theme.background);
    root.style.setProperty('--color-text', theme.text);
    root.style.setProperty('--brand-color', theme.primary);
    root.style.setProperty('--brand-gradient', `linear-gradient(135deg, ${theme.primary}, ${adjustBrightness(theme.primary, -20)})`);
  }, []);

  const refreshData = useCallback((userId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setWorkouts(StorageService.getWorkouts());
    setFoodEntries(StorageService.getFoodEntries(today));
    setWaterLogs(StorageService.getWaterLogs(userId));
  }, []);

  useEffect(() => {
    const currentUser = StorageService.getUser();
    setUser(currentUser);
    setEditUser(currentUser);
    if (currentUser.customTheme) {
      applyThemeToCSS(currentUser.customTheme);
    } else {
      applyThemeToCSS(DEFAULT_THEME);
    }
    refreshData(currentUser.id);
  }, [refreshData, applyThemeToCSS]);

  const handleThemeChange = (newTheme: AppTheme) => {
    if (editUser) {
      const updated = { ...editUser, customTheme: newTheme };
      setEditUser(updated);
      setUser(updated);
      StorageService.updateUser(updated);
    }
  };

  const saveSettings = useCallback(() => {
    if (editUser) {
      StorageService.updateUser(editUser);
      setUser(editUser);
      setSaveStatus(true);
      setTimeout(() => setSaveStatus(false), 2000);
    }
  }, [editUser]);

  const updateGoal = useCallback((field: keyof User['goals'], value: any) => {
    if (!editUser) return;
    const updated = {
      ...editUser,
      goals: { ...editUser.goals, [field]: value }
    };
    setEditUser(updated);
    StorageService.updateUser(updated);
    setUser(updated);
  }, [editUser]);

  const handleAddFood = useCallback((f: FoodEntry) => {
    StorageService.saveFoodEntry(f);
    const today = new Date().toISOString().split('T')[0];
    setFoodEntries(StorageService.getFoodEntries(today));
  }, []);

  const handleDeleteFood = useCallback((id: string) => {
    StorageService.deleteFoodEntry(id);
    const today = new Date().toISOString().split('T')[0];
    setFoodEntries(StorageService.getFoodEntries(today));
  }, []);

  const handleAction = useCallback((type: string) => {
    if (!user) return;
    
    switch(type) {
      case 'water': 
        setActiveSection(AppSection.WATER); 
        break;
      case 'add_water':
        StorageService.addWater(user.id, new Date().toISOString().split('T')[0], 250);
        setWaterLogs(StorageService.getWaterLogs(user.id));
        break;
      case 'food': 
      case 'log_food': 
        setActiveSection(AppSection.DIET); 
        break;
      case 'workout':
      case 'start_workout': 
        setActiveSection(AppSection.WORKOUTS); 
        break;
      case 'cardio': 
        setActiveSection(AppSection.CARDIO); 
        break;
      default: 
        setActiveSection(AppSection.DASHBOARD);
    }
  }, [user]);

  if (!user || !editUser) return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-zinc-800 border-t-[var(--brand-color,#7B2FF7)] rounded-full animate-spin" />
    </div>
  );

  return (
    <Layout 
      activeSection={activeSection} 
      onSectionChange={setActiveSection} 
      userName={user.name}
      themeColor={user.customTheme?.primary || user.themeColor}
    >
      <div className="max-w-7xl mx-auto w-full px-2">
        {activeSection === AppSection.DASHBOARD && (
          <Dashboard 
            user={user} 
            workouts={workouts} 
            foodEntries={foodEntries} 
            waterLogs={waterLogs} 
            onAction={handleAction} 
          />
        )}

        {activeSection === AppSection.WORKOUTS && (
          <WorkoutModule 
            workouts={workouts} 
            onSaveWorkout={(w) => { StorageService.saveWorkout(w); setWorkouts(StorageService.getWorkouts()); }} 
            onDeleteWorkout={(id) => { StorageService.deleteWorkout(id); setWorkouts(StorageService.getWorkouts()); }} 
            onDeleteTemplate={(id) => { StorageService.deleteTemplate(id); }}
            themeColor={user.customTheme?.primary || user.themeColor} 
          />
        )}

        {activeSection === AppSection.DIET && (
          <DietModule user={user} foodEntries={foodEntries} onAddFood={handleAddFood} onDeleteFood={handleDeleteFood} />
        )}

        {activeSection === AppSection.WATER && (
          <WaterModule user={user} waterLogs={waterLogs} onAddWater={(a) => { StorageService.addWater(user.id, new Date().toISOString().split('T')[0], a); setWaterLogs(StorageService.getWaterLogs(user.id)); }} />
        )}

        {activeSection === AppSection.CARDIO && (
          <CardioModule 
            user={user} 
            themeColor={user.customTheme?.primary || user.themeColor} 
            onUpdateGoal={(val) => updateGoal('weeklyCardioMinutes', val)} 
          />
        )}
        {activeSection === AppSection.GALLERY && <GalleryModule themeColor={user.customTheme?.primary || user.themeColor} />}

        {activeSection === AppSection.PROFILE && (
          <div className="max-w-5xl mx-auto space-y-10 pb-32 animate-in fade-in duration-700">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-4xl font-black tracking-tighter italic">Ajustes</h2>
                <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.4em] mt-2">Personalize seu Protocolo vODS</p>
              </div>
              <button 
                onClick={saveSettings}
                className={`flex items-center gap-3 px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-widest transition-all active:scale-95 shadow-2xl ${saveStatus ? 'bg-emerald-500 text-black' : 'bg-white text-black hover:bg-zinc-200'}`}
              >
                {saveStatus ? <Check size={18} /> : <Save size={18} />}
                {saveStatus ? 'Salvo!' : 'Salvar Protocolo'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Tema Rápido & Customizer */}
              <div className="space-y-8">
                <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
                      <Palette style={{ color: editUser.customTheme?.primary || editUser.themeColor }} size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-widest">Tema Rápido</h3>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Selecione uma cor de destaque</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-3">
                    {PRESET_COLORS.map(color => (
                      <button
                        key={color}
                        onClick={() => handleThemeChange({ ...DEFAULT_THEME, primary: color })}
                        className={`aspect-square rounded-xl border-2 transition-all active:scale-90 ${editUser.customTheme?.primary === color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-50 hover:opacity-100'}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <ThemeCustomizer 
                  currentTheme={user.customTheme || DEFAULT_THEME} 
                  onThemeChange={handleThemeChange} 
                />
              </div>

              {/* Informações de Perfil & Metas */}
              <div className="space-y-8">
                <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
                      <UserIcon className="text-zinc-500" size={20} />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-widest">Perfil do Atleta</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Nome Completo</label>
                      <input 
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-sm focus:outline-none focus:border-zinc-500 transition-all"
                        value={editUser.name}
                        onChange={e => setEditUser({...editUser, name: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                {/* META NUTRICIONAL */}
                <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
                      <Flame className="text-zinc-500" size={20} />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-widest">Meta Nutricional</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2 col-span-2">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Kcal Diárias</label>
                      <input 
                        type="number"
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-lg focus:outline-none focus:border-zinc-500 transition-all tabular-nums"
                        value={editUser.goals.calories}
                        onChange={e => updateGoal('calories', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Proteína (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-lg focus:outline-none focus:border-zinc-500 transition-all tabular-nums"
                        value={editUser.goals.protein}
                        onChange={e => updateGoal('protein', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Gordura (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-lg focus:outline-none focus:border-zinc-500 transition-all tabular-nums"
                        value={editUser.goals.fat}
                        onChange={e => updateGoal('fat', Number(e.target.value))}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Carboidratos (g)</label>
                      <input 
                        type="number"
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-lg focus:outline-none focus:border-zinc-500 transition-all tabular-nums"
                        value={editUser.goals.carbs}
                        onChange={e => updateGoal('carbs', Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                {/* OBJETIVO & HÁBITOS */}
                <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl space-y-8">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
                      <Target className="text-zinc-500" size={20} />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-widest">Objetivo & Hábitos</h3>
                  </div>
                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Objetivo de Peso</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['lose', 'maintain', 'gain'].map(t => (
                          <button 
                            key={t}
                            onClick={() => updateGoal('weightTarget', t as any)}
                            className={`py-4 rounded-xl text-[10px] font-black uppercase border-2 transition-all shadow-lg ${editUser.goals.weightTarget === t ? 'bg-white text-black border-white scale-105' : 'bg-zinc-950 border-zinc-900 text-zinc-600 hover:border-zinc-800'}`}
                          >
                            {t === 'lose' ? 'Perder' : t === 'gain' ? 'Ganhar' : 'Manter'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 ml-1">
                        <Droplets size={12} className="text-blue-500" />
                        <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest">Meta de Água (ml)</label>
                      </div>
                      <input 
                        type="number"
                        className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl p-5 font-black text-lg focus:outline-none focus:border-zinc-500 transition-all tabular-nums"
                        value={editUser.goals.water}
                        onChange={e => updateGoal('water', Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <FAB themeColor={user.customTheme?.primary || user.themeColor} onAction={handleAction} />
    </Layout>
  );
};

export default App;
