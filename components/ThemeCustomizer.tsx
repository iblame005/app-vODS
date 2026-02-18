
import React, { useState, useEffect } from 'react';
import { RotateCcw, Palette, Hash } from 'lucide-react';
import { AppTheme } from '../types';
import { StorageService, DEFAULT_THEME } from '../services/storage';

interface ThemeCustomizerProps {
  currentTheme: AppTheme;
  onThemeChange: (theme: AppTheme) => void;
}

const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ currentTheme, onThemeChange }) => {
  const [tempTheme, setTempTheme] = useState<AppTheme>(currentTheme);

  useEffect(() => {
    setTempTheme(currentTheme);
  }, [currentTheme]);

  const applyThemeToCSS = (theme: AppTheme) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', theme.primary);
    root.style.setProperty('--color-secondary', theme.secondary);
    root.style.setProperty('--color-bg', theme.background);
    root.style.setProperty('--color-text', theme.text);
    root.style.setProperty('--brand-color', theme.primary);
    
    // Gera um gradiente vibrante baseado na cor primária
    root.style.setProperty('--brand-gradient', `linear-gradient(135deg, ${theme.primary}, ${adjustBrightness(theme.primary, -20)})`);
  };

  // Função auxiliar para criar variações de cor para o gradiente
  const adjustBrightness = (hex: string, percent: number) => {
    const num = parseInt(hex.replace("#",""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) + amt,
      G = (num >> 8 & 0x00FF) + amt,
      B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R<255?R<0?0:R:255)*0x10000 + (G<255?G<0?0:G:255)*0x100 + (B<255?B<0?0:B:255)).toString(16).slice(1);
  };

  const handleColorChange = (key: keyof AppTheme, value: string) => {
    const updated = { ...tempTheme, [key]: value };
    setTempTheme(updated);
    applyThemeToCSS(updated);
    onThemeChange(updated);
  };

  const resetToDefault = () => {
    setTempTheme(DEFAULT_THEME);
    applyThemeToCSS(DEFAULT_THEME);
    onThemeChange(DEFAULT_THEME);
  };

  return (
    <div className="bg-[#141414] border border-zinc-800 p-8 rounded-[2.5rem] shadow-xl space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
          <Palette style={{ color: tempTheme.primary }} size={20} />
        </div>
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest">Personalizar Cores</h3>
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Estilo Moderno & Vibrante</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Layout corrigido: Labels acima e inputs bem espaçados */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Cor Primária</label>
            <div className="flex items-center gap-3 bg-zinc-900 p-3 rounded-2xl border border-zinc-800 focus-within:border-zinc-500 transition-all">
              <input
                type="color"
                value={tempTheme.primary}
                onChange={(e) => handleColorChange('primary', e.target.value)}
                className="w-10 h-10 bg-transparent cursor-pointer shrink-0"
              />
              <div className="flex items-center gap-2 flex-1 px-2 border-l border-zinc-800">
                <Hash size={12} className="text-zinc-600" />
                <input 
                  type="text" 
                  value={tempTheme.primary.replace('#','').toUpperCase()}
                  onChange={(e) => handleColorChange('primary', `#${e.target.value}`)}
                  className="bg-transparent w-full text-xs font-black focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Cor Secundária</label>
            <div className="flex items-center gap-3 bg-zinc-900 p-3 rounded-2xl border border-zinc-800 focus-within:border-zinc-500 transition-all">
              <input
                type="color"
                value={tempTheme.secondary}
                onChange={(e) => handleColorChange('secondary', e.target.value)}
                className="w-10 h-10 bg-transparent cursor-pointer shrink-0"
              />
              <div className="flex items-center gap-2 flex-1 px-2 border-l border-zinc-800">
                <Hash size={12} className="text-zinc-600" />
                <input 
                  type="text" 
                  value={tempTheme.secondary.replace('#','').toUpperCase()}
                  onChange={(e) => handleColorChange('secondary', `#${e.target.value}`)}
                  className="bg-transparent w-full text-xs font-black focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Fundo Geral</label>
            <div className="flex items-center gap-3 bg-zinc-900 p-3 rounded-2xl border border-zinc-800 focus-within:border-zinc-500 transition-all">
              <input
                type="color"
                value={tempTheme.background}
                onChange={(e) => handleColorChange('background', e.target.value)}
                className="w-10 h-10 bg-transparent cursor-pointer shrink-0"
              />
              <div className="flex items-center gap-2 flex-1 px-2 border-l border-zinc-800">
                <Hash size={12} className="text-zinc-600" />
                <input 
                  type="text" 
                  value={tempTheme.background.replace('#','').toUpperCase()}
                  onChange={(e) => handleColorChange('background', `#${e.target.value}`)}
                  className="bg-transparent w-full text-xs font-black focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-zinc-600 tracking-widest ml-1">Texto Principal</label>
            <div className="flex items-center gap-3 bg-zinc-900 p-3 rounded-2xl border border-zinc-800 focus-within:border-zinc-500 transition-all">
              <input
                type="color"
                value={tempTheme.text}
                onChange={(e) => handleColorChange('text', e.target.value)}
                className="w-10 h-10 bg-transparent cursor-pointer shrink-0"
              />
              <div className="flex items-center gap-2 flex-1 px-2 border-l border-zinc-800">
                <Hash size={12} className="text-zinc-600" />
                <input 
                  type="text" 
                  value={tempTheme.text.replace('#','').toUpperCase()}
                  onChange={(e) => handleColorChange('text', `#${e.target.value}`)}
                  className="bg-transparent w-full text-xs font-black focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="flex pt-4">
        <button
          onClick={resetToDefault}
          className="flex-1 py-4 bg-zinc-900 border border-zinc-800 rounded-2xl font-black uppercase text-[10px] tracking-widest text-zinc-600 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95"
        >
          <RotateCcw size={14} /> Restaurar Padrão
        </button>
      </div>
    </div>
  );
};

export default ThemeCustomizer;
