import React, { useState, useEffect } from 'react';
import { Wardrobe } from './components/Wardrobe';
import { TryOnStudio } from './components/TryOnStudio';
import { Button } from './components/ui/Button';
import { BaseModel, ClothingItem, ClothingType } from './types';
import { Plus, X, Upload, Shirt, User, Camera, Image as ImageIcon, ChevronLeft, LogIn } from 'lucide-react';

type Screen = 'home' | 'add-clothing' | 'add-model' | 'studio';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [models, setModels] = useState<BaseModel[]>([]);
  const [fabOpen, setFabOpen] = useState(false);

  // Form States
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [tempType, setTempType] = useState<ClothingType>(ClothingType.SHIRT);

  // Initial Auth Check
  useEffect(() => {
    const checkAuth = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsAuthenticated(hasKey);
      } else {
        // Fallback for dev without AI Studio wrapper (assumes key in env or strictly strictly strictly requires wrapper in prod)
        // For this demo, we assume the environment might have it or we simulate success if wrapper missing but key present
        if(process.env.API_KEY) setIsAuthenticated(true);
      }
    };
    checkAuth();
  }, []);

  // Login handler
  const handleLogin = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsAuthenticated(hasKey);
    }
  };

  // Load local data
  useEffect(() => {
    const storedClothes = localStorage.getItem('pruebatelo_clothes');
    const storedModels = localStorage.getItem('pruebatelo_models');
    if (storedClothes) setClothes(JSON.parse(storedClothes));
    if (storedModels) setModels(JSON.parse(storedModels));
  }, []);

  useEffect(() => {
    localStorage.setItem('pruebatelo_clothes', JSON.stringify(clothes));
    localStorage.setItem('pruebatelo_models', JSON.stringify(models));
  }, [clothes, models]);

  // File Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setTempImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Save Handlers
  const saveClothing = () => {
    if (!tempImage || !tempName) return;
    setClothes(prev => [...prev, {
      id: Date.now().toString(),
      name: tempName,
      type: tempType,
      imageBase64: tempImage
    }]);
    resetForm();
    setCurrentScreen('home');
  };

  const saveModel = () => {
    if (!tempImage || !tempName) return;
    setModels(prev => [...prev, {
      id: Date.now().toString(),
      name: tempName,
      imageBase64: tempImage
    }]);
    resetForm();
    setCurrentScreen('home');
  };

  const resetForm = () => {
    setTempImage(null);
    setTempName('');
    setTempType(ClothingType.SHIRT);
    setFabOpen(false);
  };

  // --- Screens ---

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-teal-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-teal-900/50">
          <Shirt className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Pruebatelo</h1>
        <p className="text-gray-400 mb-12 max-w-xs">Virtual try-on powered by Gemini. Connect your account to get started.</p>
        
        <Button onClick={handleLogin} className="w-full max-w-sm flex items-center justify-center gap-3 py-4 text-lg">
           <LogIn className="w-5 h-5" /> Connect Google Account
        </Button>
      </div>
    );
  }

  // Add Clothing Screen
  if (currentScreen === 'add-clothing') {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <button onClick={() => setCurrentScreen('home')} className="text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-semibold text-white">Add New Clothing</h2>
        </div>
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div className="flex flex-col items-center gap-4">
            <div className={`w-full aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden ${tempImage ? 'border-teal-500 bg-black' : 'border-gray-700 bg-gray-900'}`}>
              {tempImage ? (
                <img src={tempImage} className="w-full h-full object-contain" alt="Preview" />
              ) : (
                <>
                  <ImageIcon className="w-12 h-12 text-gray-600 mb-2" />
                  <span className="text-gray-500 text-sm">Tap to select image</span>
                </>
              )}
              <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 z-10 cursor-pointer" />
            </div>
            
            <div className="w-full space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Clothing Name</label>
                <input 
                  type="text" 
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="e.g. Vintage Denim Jacket"
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-3">Category</label>
                <div className="grid grid-cols-2 gap-3">
                  {[ClothingType.SHIRT, ClothingType.PANTS, ClothingType.DRESS, ClothingType.SHOES].map(type => (
                    <button
                      key={type}
                      onClick={() => setTempType(type)}
                      className={`py-3 px-4 rounded-lg text-sm font-medium border transition-all ${
                        tempType === type 
                          ? 'bg-teal-600 border-teal-500 text-white' 
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:bg-gray-800'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-gray-800 bg-gray-900/50 backdrop-blur-md safe-area-bottom">
          <Button onClick={saveClothing} disabled={!tempImage || !tempName} className="w-full">
            Save Clothing
          </Button>
        </div>
      </div>
    );
  }

  // Add Model Screen
  if (currentScreen === 'add-model') {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <button onClick={() => setCurrentScreen('home')} className="text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-semibold text-white">Add Base Model</h2>
        </div>
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div className="flex flex-col items-center gap-4">
             <div className={`w-full aspect-[3/4] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden ${tempImage ? 'border-teal-500 bg-black' : 'border-gray-700 bg-gray-900'}`}>
              {tempImage ? (
                <img src={tempImage} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <>
                  <User className="w-16 h-16 text-gray-600 mb-2" />
                  <span className="text-gray-500 text-sm">Tap to select photo</span>
                </>
              )}
              <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 z-10 cursor-pointer" />
            </div>

            <div className="w-full">
               <label className="block text-sm font-medium text-gray-400 mb-1.5">Model Name</label>
                <input 
                  type="text" 
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="e.g. My Avatar"
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-teal-500 outline-none transition-all"
                />
            </div>
          </div>
        </div>
         <div className="p-4 border-t border-gray-800 bg-gray-900/50 backdrop-blur-md safe-area-bottom">
          <Button onClick={saveModel} disabled={!tempImage || !tempName} className="w-full">
            Save Model
          </Button>
        </div>
      </div>
    );
  }

  // Studio Flow
  if (currentScreen === 'studio') {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <TryOnStudio 
          clothes={clothes} 
          models={models} 
          onBack={() => setCurrentScreen('home')} 
        />
      </div>
    );
  }

  // Home Screen (Wardrobe)
  return (
    <div className="min-h-screen bg-[#020617] flex flex-col relative overflow-hidden">
      {/* Header */}
      <header className="px-6 py-5 flex justify-between items-center bg-[#020617] sticky top-0 z-20">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Home Screen</h1>
        </div>
        <div className="w-8 h-8 bg-teal-900/30 rounded-full flex items-center justify-center text-teal-500 font-bold border border-teal-500/30">
          P
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 overflow-y-auto">
        <Wardrobe 
          clothes={clothes}
          models={models}
          onDeleteClothing={(id) => setClothes(c => c.filter(i => i.id !== id))}
          onDeleteModel={(id) => setModels(m => m.filter(i => i.id !== id))}
        />
      </main>

      {/* FAB Overlay */}
      {fabOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 animate-fade-in flex flex-col justify-end p-6 pb-24" onClick={() => setFabOpen(false)}>
           <div className="space-y-4 flex flex-col items-end">
             <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '0ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Create outfit preview</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); setCurrentScreen('studio'); setFabOpen(false); }}
                  className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-500/30"
                >
                  <Shirt className="w-6 h-6" />
                </button>
             </div>
             <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '50ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Add new clothing</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); resetForm(); setCurrentScreen('add-clothing'); }}
                  className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-teal-500/30"
                >
                  <Upload className="w-6 h-6" />
                </button>
             </div>
              <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Add new base model</span>
                <button 
                   onClick={(e) => { e.stopPropagation(); resetForm(); setCurrentScreen('add-model'); }}
                   className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-pink-500/30"
                >
                  <User className="w-6 h-6" />
                </button>
             </div>
           </div>
        </div>
      )}

      {/* FAB Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => setFabOpen(!fabOpen)}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-300 ${fabOpen ? 'bg-gray-700 rotate-45' : 'bg-teal-600 hover:bg-teal-500 shadow-teal-600/30'}`}
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};

export default App;