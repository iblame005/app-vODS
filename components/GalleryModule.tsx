
import React, { useState, useRef } from 'react';
import { Camera, Upload, Wand2, Sparkles, Trash2, ChevronLeft, ChevronRight, Loader2, Image as ImageIcon } from 'lucide-react';
import { GeminiService } from '../services/gemini';
import { ProgressPhoto } from '../types';

interface GalleryModuleProps {
  themeColor: string;
}

const GalleryModule: React.FC<GalleryModuleProps> = ({ themeColor }) => {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setCurrentImage(base64);
        setIsEditing(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAIEnhance = async () => {
    if (!currentImage || !prompt) return;
    setLoading(true);
    try {
      const edited = await GeminiService.editImage(currentImage, prompt);
      setCurrentImage(edited);
      setPrompt('');
    } catch (error) {
      alert("Erro ao editar imagem. Tente um prompt diferente.");
    } finally {
      setLoading(false);
    }
  };

  const savePhoto = () => {
    if (!currentImage) return;
    const newPhoto: ProgressPhoto = {
      id: crypto.randomUUID(),
      originalUrl: currentImage, // For simplicity in this mock, we store the result as original if saved
      date: new Date().toISOString().split('T')[0],
      label: 'Novo Progresso'
    };
    setPhotos([newPhoto, ...photos]);
    setIsEditing(false);
    setCurrentImage(null);
  };

  return (
    <div className="space-y-10 pb-32 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tighter">vODS Lens</h2>
          <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Visão Computacional & Evolução</p>
        </div>
        {!isEditing && (
          <button 
            onClick={() => fileInputRef.current?.click()}
            style={{ backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000' : '#FFF' }}
            className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 transition-all"
          >
            <Upload size={18} /> Nova Foto
          </button>
        )}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileUpload} 
      />

      {isEditing ? (
        <div className="bg-[#141414] border-2 border-zinc-800 rounded-[3rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="p-8 bg-black flex items-center justify-center min-h-[400px] relative group">
              {currentImage ? (
                <img src={currentImage} className="max-w-full max-h-[600px] rounded-2xl shadow-2xl transition-all duration-500" alt="Preview" />
              ) : (
                <div className="text-zinc-800"><ImageIcon size={64} /></div>
              )}
              {loading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-20">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-white animate-spin" />
                    <Sparkles className="absolute -top-2 -right-2 text-yellow-500 animate-pulse" size={24} />
                  </div>
                  <p className="text-white font-black uppercase text-xs tracking-widest animate-pulse">Lente IA Processando...</p>
                </div>
              )}
            </div>

            <div className="p-10 space-y-8 border-l border-zinc-800">
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-zinc-900 rounded-2xl border border-zinc-800">
                    <Wand2 className="text-zinc-400" />
                 </div>
                 <div>
                    <h3 className="font-black text-lg">Editor Inteligente</h3>
                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">Powered by vODS AI</p>
                 </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase text-zinc-500 tracking-widest ml-1">Comando de Edição</label>
                <textarea 
                  className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-[1.5rem] p-6 text-sm font-bold focus:outline-none focus:border-zinc-500 min-h-[120px] transition-all"
                  placeholder="Ex: 'Adicione um filtro P&B dramático e melhore a definição muscular' ou 'Remova os objetos do fundo'..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 text-center cursor-pointer hover:bg-zinc-800 transition-colors" onClick={() => setPrompt('Adicione um filtro retro de academia anos 90')}>
                   <span className="text-[10px] font-black uppercase text-zinc-500">Estilo Retro</span>
                </div>
                <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 text-center cursor-pointer hover:bg-zinc-800 transition-colors" onClick={() => setPrompt('Aumente o contraste e a nitidez para destacar o progresso')}>
                   <span className="text-[10px] font-black uppercase text-zinc-500">High Def</span>
                </div>
              </div>

              <div className="flex flex-col gap-4 pt-6">
                <button 
                  onClick={handleAIEnhance}
                  disabled={loading || !prompt}
                  style={{ backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000' : '#FFF' }}
                  className="w-full py-6 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />} Aplicar Magia IA
                </button>
                <div className="flex gap-4">
                  <button onClick={() => setIsEditing(false)} className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Cancelar</button>
                  <button onClick={savePhoto} className="flex-1 py-4 border border-zinc-700 hover:border-zinc-500 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">Salvar Galeria</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {photos.length === 0 ? (
            <div className="lg:col-span-3 py-40 border-2 border-dashed border-zinc-800 rounded-[3rem] bg-zinc-900/10 flex flex-col items-center justify-center group cursor-pointer hover:bg-zinc-900/20 transition-all" onClick={() => fileInputRef.current?.click()}>
               <div className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 group-hover:scale-110 transition-transform duration-500">
                  <Camera className="text-zinc-700" size={48} />
               </div>
               <p className="mt-8 text-zinc-600 font-black uppercase text-xs tracking-[0.3em]">Sua galeria está vazia</p>
               <p className="text-zinc-700 text-sm font-medium mt-2">Clique para subir sua primeira foto de progresso</p>
            </div>
          ) : (
            photos.map(photo => (
              <div key={photo.id} className="group relative bg-[#141414] border border-zinc-800 rounded-[2.5rem] overflow-hidden hover:border-zinc-600 transition-all duration-500 shadow-xl">
                 <div className="aspect-[4/5] overflow-hidden">
                    <img src={photo.originalUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Progress" />
                 </div>
                 <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black to-transparent">
                    <div className="flex justify-between items-end">
                       <div>
                          <p className="text-white font-black text-lg">{photo.label}</p>
                          <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mt-1">{new Date(photo.date).toLocaleDateString('pt-BR')}</p>
                       </div>
                       <button onClick={() => setPhotos(photos.filter(p => p.id !== photo.id))} className="p-3 bg-red-500/10 text-red-500 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white">
                          <Trash2 size={18} />
                       </button>
                    </div>
                 </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default GalleryModule;
