
import React, { useState } from 'react';
import { ClothingItem, BaseModel, Outfit } from '../types';
import { Shirt, User, Layers, Info } from 'lucide-react';

interface WardrobeProps {
  clothes: ClothingItem[];
  models: BaseModel[];
  outfits: Outfit[];
  onSelectItem: (item: ClothingItem | BaseModel, type: 'clothing' | 'model') => void;
  onSelectOutfit: (outfit: Outfit) => void;
}

export const Wardrobe: React.FC<WardrobeProps> = ({
  clothes,
  models,
  outfits,
  onSelectItem,
  onSelectOutfit
}) => {
  const [activeTab, setActiveTab] = useState<'clothes' | 'models' | 'outfits'>('clothes');

  const renderTabButton = (id: 'clothes' | 'models' | 'outfits', label: string, icon: React.ReactNode) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex-1 flex flex-col items-center justify-center py-3 border-b-2 transition-all ${
        activeTab === id 
          ? 'border-teal-500 text-teal-400' 
          : 'border-transparent text-gray-500 hover:text-gray-300'
      }`}
    >
      <div className="mb-1">{icon}</div>
      <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
    </button>
  );

  return (
    <div className="w-full flex flex-col h-full">
      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-[#020617] sticky top-0 z-10 px-4">
        {renderTabButton('clothes', 'Clothes', <Shirt className="w-5 h-5" />)}
        {renderTabButton('models', 'Models', <User className="w-5 h-5" />)}
        {renderTabButton('outfits', 'Outfits', <Layers className="w-5 h-5" />)}
      </div>

      <div className="p-4 pb-24 min-h-[50vh]">
        {/* Clothes Grid */}
        {activeTab === 'clothes' && (
          clothes.length === 0 ? (
            <EmptyState message="No clothes added yet." sub="Tap + to add some threads." />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {clothes.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => onSelectItem(item, 'clothing')}
                  className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-sm aspect-square relative group cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="w-full h-full p-4 flex items-center justify-center bg-gray-800/50">
                    <img src={item.imageBase64} alt={item.name} className="max-w-full max-h-full object-contain drop-shadow-lg" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Shirt className="w-3 h-3 text-purple-400" />
                      <span className="text-[10px] uppercase tracking-wider text-purple-400 font-bold">{item.type}</span>
                    </div>
                    <h4 className="text-white font-medium text-sm truncate">{item.name}</h4>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Models Grid */}
        {activeTab === 'models' && (
          models.length === 0 ? (
            <EmptyState message="No models added yet." sub="Tap + to add a base model." />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {models.map((model) => (
                <div 
                  key={model.id} 
                  onClick={() => onSelectItem(model, 'model')}
                  className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-sm aspect-[3/4] relative group cursor-pointer active:scale-95 transition-transform"
                >
                  <img src={model.imageBase64} alt={model.name} className="w-full h-full object-cover opacity-90" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
                  <div className="absolute bottom-0 left-0 right-0 p-3">
                    <h4 className="text-white font-medium text-sm truncate">{model.name}</h4>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {/* Outfits Grid */}
        {activeTab === 'outfits' && (
          outfits.length === 0 ? (
            <EmptyState message="No outfits generated yet." sub="Go to the studio to create one." />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {outfits.map((outfit) => (
                <div 
                  key={outfit.id} 
                  onClick={() => onSelectOutfit(outfit)}
                  className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-lg relative cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="aspect-[3/4] w-full relative">
                    <img src={outfit.imageBase64} alt="Outfit" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-6">
                    <p className="text-white text-xs font-medium">Generated Look</p>
                    <p className="text-[10px] text-gray-400">{new Date(outfit.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

const EmptyState = ({ message, sub }: { message: string, sub: string }) => (
  <div className="flex flex-col items-center justify-center h-[40vh] text-gray-500">
    <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-4 border border-gray-800">
      <Info className="w-8 h-8 opacity-50" />
    </div>
    <p className="text-lg font-medium text-white">{message}</p>
    <p className="text-sm mt-2 max-w-xs text-center">{sub}</p>
  </div>
);
