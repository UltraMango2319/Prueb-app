
import React, { useState, useEffect } from 'react';
import { Wardrobe } from './components/Wardrobe';
import { TryOnStudio } from './components/TryOnStudio';
import { EditItemModal } from './components/EditItemModal';
import { Profile } from './components/Profile';
import { Button } from './components/ui/Button';
import { ViewOutfitModal } from './components/ViewOutfitModal';
import { UserGuide } from './components/UserGuide';
import { BaseModel, ClothingItem, ClothingType, Outfit, UserProfile } from './types';
import { compressImage } from './utils/imageUtils';
import { storage } from './utils/storage';
import { initGoogleAuth, signInWithGoogle, syncDataToDrive, downloadDataFromDrive } from './services/googleDriveService';
import { Plus, Upload, Shirt, User, ChevronLeft, LogIn, Home, Grid, UserCircle, Image as ImageIcon, HelpCircle } from 'lucide-react';

type Screen = 'home' | 'wardrobe' | 'profile';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentTab, setCurrentTab] = useState<Screen>('home');
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [addingMode, setAddingMode] = useState<'clothing' | 'model' | null>(null);
  const [editingItem, setEditingItem] = useState<{ item: ClothingItem | BaseModel, type: 'clothing' | 'model' } | null>(null);
  const [viewingOutfit, setViewingOutfit] = useState<Outfit | null>(null);
  const [showUserGuide, setShowUserGuide] = useState(false);
  
  const [fabOpen, setFabOpen] = useState(false);

  // Data State
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [models, setModels] = useState<BaseModel[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({});

  // Form States
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');
  const [tempType, setTempType] = useState<ClothingType>(ClothingType.SHIRT);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  // Back navigation handling
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state) {
        const { tab, studio, adding, viewing } = event.state;
        if (tab !== undefined) setCurrentTab(tab);
        if (studio !== undefined) setIsStudioOpen(studio);
        if (adding !== undefined) setAddingMode(adding);
        if (viewing !== undefined) setViewingOutfit(viewing);
      }
    };

    window.addEventListener('popstate', handlePopState);
    
    // Initial state
    if (!window.history.state) {
      window.history.replaceState({ tab: 'home', studio: false, adding: null, viewing: null }, '');
    }

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Helper to update state and push history
  const navigateTo = (updates: { tab?: Screen, studio?: boolean, adding?: 'clothing' | 'model' | null, viewing?: Outfit | null }) => {
    const currentState = window.history.state || { tab: 'home', studio: false, adding: null, viewing: null };
    const newState = {
      tab: updates.tab !== undefined ? updates.tab : currentTab,
      studio: updates.studio !== undefined ? updates.studio : isStudioOpen,
      adding: updates.adding !== undefined ? updates.adding : addingMode,
      viewing: updates.viewing !== undefined ? updates.viewing : viewingOutfit
    };
    
    if (JSON.stringify(newState) !== JSON.stringify(currentState)) {
      window.history.pushState(newState, '');
    }
    
    if (updates.tab !== undefined) setCurrentTab(updates.tab);
    if (updates.studio !== undefined) setIsStudioOpen(updates.studio);
    if (updates.adding !== undefined) setAddingMode(updates.adding);
    if (updates.viewing !== undefined) setViewingOutfit(updates.viewing);
  };

  // Initial Auth Check
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mock') === 'true') {
      localStorage.setItem('mock', 'true');
    } else if (params.get('mock') === 'false') {
      localStorage.removeItem('mock');
    }

    initGoogleAuth();
    const checkAuth = async () => {
      if (localStorage.getItem('mock') === 'true') {
        setIsAuthenticated(true);
        return;
      }
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsAuthenticated(hasKey);
      } else {
        // NVIDIA key is now server-only (Vercel env var flux_3_image_klein),
        // so the client cannot self-authenticate via env var. Sign in via Google
        // or use ?mock=true for local testing instead.
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  // Check User Guide Status
  useEffect(() => {
    const hasSeenGuide = localStorage.getItem('has_seen_guide');
    if (!hasSeenGuide) {
      setShowUserGuide(true);
    }
  }, []);

  const handleCloseGuide = () => {
    localStorage.setItem('has_seen_guide', 'true');
    setShowUserGuide(false);
  };

  // Login handler
  const handleLogin = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      const hasKey = await window.aistudio.hasSelectedApiKey();
      setIsAuthenticated(hasKey);
    }
  };

  const loadData = async () => {
    try {
      const [loadedClothes, loadedModels, loadedOutfits, loadedProfile] = await Promise.all([
        storage.getClothes(),
        storage.getModels(),
        storage.getOutfits(),
        storage.getProfile()
      ]);

      if (loadedClothes) setClothes(loadedClothes);
      if (loadedModels) setModels(loadedModels);
      if (loadedOutfits) setOutfits(loadedOutfits.sort((a, b) => b.timestamp - a.timestamp));
      if (loadedProfile) setUserProfile(loadedProfile);
    } catch (e) {
      console.error("Failed to load data from storage", e);
    }
  };

  // Load local data from IndexedDB
  useEffect(() => {
    loadData();
  }, []);

  // File Handler - direct processing
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsProcessingImage(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      const compressed = await compressImage(base64);
      setTempImage(compressed);
      setIsProcessingImage(false);
    };
    reader.readAsDataURL(file);
    // Reset file input
    e.target.value = '';
  };

  // For Edit Modal (direct update for now)
  const handleUpdateImageForEdit = async (file: File): Promise<string> => {
    const reader = new FileReader();
    return new Promise((resolve) => {
      reader.onloadend = async () => {
        const rawBase64 = reader.result as string;
        const compressed = await compressImage(rawBase64);
        resolve(compressed);
      };
      reader.readAsDataURL(file);
    });
  };

  // Save Handlers
  const saveClothing = async () => {
    if (!tempImage || !tempName) return;
    const newItem = {
      id: Date.now().toString(),
      name: tempName,
      type: tempType,
      imageBase64: tempImage
    };
    
    await storage.saveClothing(newItem);
    setClothes(prev => [...prev, newItem]);
    
    resetForm();
    navigateTo({ adding: null, tab: 'wardrobe' });
  };

  const saveModel = async () => {
    if (!tempImage || !tempName) return;
    const newItem = {
      id: Date.now().toString(),
      name: tempName,
      imageBase64: tempImage
    };

    await storage.saveModel(newItem);
    setModels(prev => [...prev, newItem]);

    resetForm();
    navigateTo({ adding: null, tab: 'wardrobe' });
  };

  const saveOutfit = async (
    imageBase64: string, 
    modelId: string, 
    clothingIds: string[],
    devPrompt?: string,
    devInputImages?: string[]
  ) => {
    const newOutfit: Outfit = {
      id: Date.now().toString(),
      imageBase64,
      timestamp: Date.now(),
      modelId,
      clothingIds,
      devPrompt,
      devInputImages
    };
    
    await storage.saveOutfit(newOutfit);
    setOutfits(prev => [newOutfit, ...prev]);
  };

  // Google Drive Sync
  const handleSyncToDrive = async () => {
    try {
      const user = await signInWithGoogle();
      if (!user.authentication.accessToken) throw new Error("No access token.");
      
      const data = { clothes, models, outfits };
      await syncDataToDrive(user.authentication.accessToken, data);
      alert('Successfully uploaded backup to Google Drive!');
    } catch (e) {
      console.error(e);
      alert('Failed to sync to Google Drive. Ensure you have configured a valid Web Client ID in googleDriveService.ts');
    }
  };

  const handleRestoreFromDrive = async () => {
    try {
      const user = await signInWithGoogle();
      if (!user.authentication.accessToken) throw new Error("No access token.");
      
      const data = await downloadDataFromDrive(user.authentication.accessToken);
      if (data && Array.isArray(data.clothes)) {
        await storage.importData(data);
        await loadData();
        alert('Data restored successfully from Google Drive!');
      } else {
        alert('No backup found on Google Drive.');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to restore from Google Drive. Ensure you have configured a valid Web Client ID in googleDriveService.ts');
    }
  };

  // Export Data to JSON
  const handleExportData = () => {
    const data = {
      clothes,
      models,
      outfits
    };
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pruebatelo_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import Data from JSON
  const handleImportData = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const json = e.target?.result as string;
        const data = JSON.parse(json);
        
        // Basic validation
        if (Array.isArray(data.clothes) && Array.isArray(data.models) && Array.isArray(data.outfits)) {
          await storage.importData(data);
          // Reload state
          await loadData();
          alert('Data restored successfully!');
        } else {
          alert('Invalid backup file format.');
        }
      } catch (err) {
        console.error(err);
        alert('Failed to parse backup file.');
      }
    };
    reader.readAsText(file);
  };

  // Clear All Data
  const handleClearData = async () => {
    if (confirm("Are you sure you want to delete all app data? This cannot be undone.")) {
      await storage.clearAllData();
      setClothes([]);
      setModels([]);
      setOutfits([]);
      alert("All data erased.");
    }
  };


  const handleEditSave = async (id: string, updates: any) => {
    if (editingItem?.type === 'clothing') {
      const updatedClothes = clothes.map(c => c.id === id ? { ...c, ...updates } : c);
      setClothes(updatedClothes);
      const item = updatedClothes.find(c => c.id === id);
      if (item) await storage.saveClothing(item);
    } else {
      const updatedModels = models.map(m => m.id === id ? { ...m, ...updates } : m);
      setModels(updatedModels);
      const item = updatedModels.find(m => m.id === id);
      if (item) await storage.saveModel(item);
    }
    setEditingItem(null);
  };

  const handleDelete = async (id: string) => {
    if (editingItem?.type === 'clothing') {
      await storage.deleteClothing(id);
      setClothes(prev => prev.filter(c => c.id !== id));
    } else {
      await storage.deleteModel(id);
      setModels(prev => prev.filter(m => m.id !== id));
    }
    setEditingItem(null);
  };

  const handleDeleteOutfit = async (id: string) => {
    await storage.deleteOutfit(id);
    setOutfits(prev => prev.filter(o => o.id !== id));
    navigateTo({ viewing: null });
  }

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
        <p className="text-gray-400 mb-12 max-w-xs">Virtual try-on powered by NVIDIA Flux. Connect your account to get started.</p>
        
        <Button onClick={handleLogin} className="w-full max-w-sm flex items-center justify-center gap-3 py-4 text-lg">
           <LogIn className="w-5 h-5" /> Connect Google Account
        </Button>
      </div>
    );
  }

  // --- Full Screen Overlays ---
  
  if (isStudioOpen) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <TryOnStudio 
          clothes={clothes} 
          models={models} 
          onBack={() => navigateTo({ studio: false })} 
          onSaveToWardrobe={saveOutfit}
        />
      </div>
    );
  }

  if (addingMode === 'clothing') {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <button onClick={() => navigateTo({ adding: null })} className="text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-semibold text-white">Add New Clothing</h2>
        </div>
        <div className="p-6 space-y-6 flex-1 overflow-y-auto pb-32">
          <div className="flex flex-col items-center gap-4">
            <div className={`w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden min-h-[300px] ${tempImage ? 'border-teal-500 bg-black' : 'border-gray-700 bg-gray-900'}`}>
              {tempImage ? (
                <img src={tempImage} className="w-full h-full object-contain" alt="Preview" />
              ) : (
                <>
                   {isProcessingImage ? (
                     <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-teal-500"></div>
                   ) : (
                     <>
                        <ImageIcon className="w-12 h-12 text-gray-600 mb-2" />
                        <span className="text-gray-500 text-sm">Tap to select image</span>
                     </>
                   )}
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
                  {Object.values(ClothingType).filter(t => t !== ClothingType.OTHER).map(type => (
                    <button
                      key={type}
                      onClick={() => setTempType(type)}
                      className={`py-3 px-2 rounded-lg text-xs font-medium border transition-all truncate ${
                        tempType === type 
                          ? 'bg-teal-600 border-teal-500 text-white' 
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:bg-gray-800'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                  <button
                      onClick={() => setTempType(ClothingType.OTHER)}
                      className={`py-3 px-2 rounded-lg text-xs font-medium border transition-all truncate ${
                        tempType === ClothingType.OTHER
                          ? 'bg-teal-600 border-teal-500 text-white' 
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:bg-gray-800'
                      }`}
                    >
                      Other
                    </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-gray-800 bg-gray-900/50 backdrop-blur-md safe-area-bottom sticky bottom-0 z-10">
          <Button onClick={saveClothing} disabled={!tempImage || !tempName || isProcessingImage} className="w-full">
            Save Clothing
          </Button>
        </div>
      </div>
    );
  }

  if (addingMode === 'model') {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
          <button onClick={() => navigateTo({ adding: null })} className="text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-semibold text-white">Add Base Model</h2>
        </div>
        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div className="flex flex-col items-center gap-4">
             <div className={`w-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden min-h-[400px] ${tempImage ? 'border-teal-500 bg-black' : 'border-gray-700 bg-gray-900'}`}>
              {tempImage ? (
                <img src={tempImage} className="w-full h-full object-cover" alt="Preview" />
              ) : (
                <>
                  {isProcessingImage ? (
                     <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-teal-500"></div>
                   ) : (
                     <>
                       <User className="w-16 h-16 text-gray-600 mb-2" />
                       <span className="text-gray-500 text-sm">Tap to select photo</span>
                     </>
                   )}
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
          <Button onClick={saveModel} disabled={!tempImage || !tempName || isProcessingImage} className="w-full">
            Save Model
          </Button>
        </div>
      </div>
    );
  }

  // --- Main Tabs ---

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col relative overflow-hidden">
      {/* Top Header */}
      <header className="px-6 py-5 flex justify-between items-center bg-[#020617] sticky top-0 z-20 border-b border-gray-900/50">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-white tracking-tight">
            {currentTab === 'home' && 'Pruebatelo Feed'}
            {currentTab === 'wardrobe' && 'My Wardrobe'}
            {currentTab === 'profile' && 'My Profile'}
          </h1>
          {currentTab === 'home' && (
             <button onClick={() => setShowUserGuide(true)} className="text-gray-500 hover:text-teal-400 transition-colors">
               <HelpCircle className="w-5 h-5" />
             </button>
          )}
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto bg-[#020617]">
        
        {currentTab === 'home' && (
           <div className="p-4 pb-24 space-y-6">
              
              {outfits.length === 0 && (
                <div className="bg-gradient-to-r from-teal-900/40 to-indigo-900/40 rounded-2xl p-6 border border-teal-500/20">
                   <h2 className="text-white text-lg font-bold mb-2">Create your new look</h2>
                   <p className="text-gray-400 text-sm mb-4">Combine your clothes with AI models to see how they fit.</p>
                   <Button onClick={() => navigateTo({ studio: true })} className="w-full">
                     Start Studio
                   </Button>
                </div>
              )}

              {/* Feed of recent outfits */}
              <div>
                <h3 className="text-white font-semibold mb-4">Recent Creations</h3>
                {outfits.length === 0 ? (
                  <div className="text-center py-10 text-gray-600">
                    No outfits yet. Tap the button above!
                  </div>
                ) : (
                  <div className="space-y-6">
                    {outfits.slice(0, 5).map(outfit => (
                      <div key={outfit.id} className="bg-gray-900 rounded-2xl overflow-hidden shadow-lg border border-gray-800" onClick={() => navigateTo({ viewing: outfit })}>
                        <img src={outfit.imageBase64} className="w-full h-auto" />
                        <div className="p-3">
                           <div className="text-xs text-gray-500">Generated on {new Date(outfit.timestamp).toLocaleDateString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
           </div>
        )}

        {currentTab === 'wardrobe' && (
          <Wardrobe 
            clothes={clothes}
            models={models}
            outfits={outfits}
            onSelectItem={(item, type) => setEditingItem({ item, type })}
            onSelectOutfit={(outfit) => navigateTo({ viewing: outfit })} 
          />
        )}

        {currentTab === 'profile' && (
          <Profile 
            profile={userProfile} 
            onExport={handleExportData}
            onImport={handleImportData}
            onClearData={handleClearData}
            onSyncToDrive={handleSyncToDrive}
            onRestoreFromDrive={handleRestoreFromDrive}
          />
        )}
      </main>

      {/* User Guide Modal */}
      {showUserGuide && (
        <UserGuide onClose={handleCloseGuide} />
      )}

      {/* Editing Modal */}
      {editingItem && (
        <EditItemModal 
          item={editingItem.item}
          type={editingItem.type}
          onSave={handleEditSave}
          onDelete={handleDelete}
          onClose={() => setEditingItem(null)}
          onUpdateImage={handleUpdateImageForEdit}
        />
      )}

      {/* Outfit View Modal */}
      {viewingOutfit && (
        <ViewOutfitModal 
          outfit={viewingOutfit}
          onClose={() => navigateTo({ viewing: null })}
          onDelete={handleDeleteOutfit}
        />
      )}

      {/* FAB Overlay (Only on Home/Wardrobe) */}
      {fabOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 animate-fade-in flex flex-col justify-end p-6 pb-40" onClick={() => setFabOpen(false)}>
           <div className="space-y-4 flex flex-col items-end">
              <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '0ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Create outfit preview</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); navigateTo({ studio: true }); setFabOpen(false); }}
                  className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-500/30"
                >
                  <Shirt className="w-6 h-6" />
                </button>
             </div>
             <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '50ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Add new clothing</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); resetForm(); navigateTo({ adding: 'clothing' }); }}
                  className="w-12 h-12 bg-teal-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-teal-500/30"
                >
                  <Upload className="w-6 h-6" />
                </button>
             </div>
              <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
                <span className="bg-white text-gray-900 text-sm font-semibold px-3 py-1 rounded-md shadow-lg">Add new base model</span>
                <button 
                   onClick={(e) => { e.stopPropagation(); resetForm(); navigateTo({ adding: 'model' }); }}
                   className="w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-pink-500/30"
                >
                  <User className="w-6 h-6" />
                </button>
             </div>
           </div>
        </div>
      )}

      {/* FAB Button */}
      {!isStudioOpen && addingMode === null && (
        <div className="fixed bottom-24 right-6 z-30">
          <button 
            onClick={() => setFabOpen(!fabOpen)}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-300 ${fabOpen ? 'bg-gray-700 rotate-45' : 'bg-teal-600 hover:bg-teal-500 shadow-teal-600/30'}`}
          >
            <Plus className="w-8 h-8" />
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 flex justify-around items-center p-2 safe-area-bottom z-20">
        <button 
          onClick={() => navigateTo({ tab: 'home' })}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl w-20 transition-colors ${currentTab === 'home' ? 'text-teal-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Home className={`w-6 h-6 ${currentTab === 'home' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium">Home</span>
        </button>
        <button 
           onClick={() => navigateTo({ tab: 'wardrobe' })}
           className={`flex flex-col items-center gap-1 p-2 rounded-xl w-20 transition-colors ${currentTab === 'wardrobe' ? 'text-teal-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <Grid className={`w-6 h-6 ${currentTab === 'wardrobe' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium">Wardrobe</span>
        </button>
        <button 
           onClick={() => navigateTo({ tab: 'profile' })}
           className={`flex flex-col items-center gap-1 p-2 rounded-xl w-20 transition-colors ${currentTab === 'profile' ? 'text-teal-400' : 'text-gray-500 hover:text-gray-300'}`}
        >
          <UserCircle className={`w-6 h-6 ${currentTab === 'profile' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium">Profile</span>
        </button>
      </div>

    </div>
  );
};

export default App;
