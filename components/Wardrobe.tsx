import React, { useState } from 'react';
import { ClothingItem, BaseModel } from '../types';
import { Trash2, Shirt, User } from 'lucide-react';

interface WardrobeProps {
  clothes: ClothingItem[];
  models: BaseModel[];
  onDeleteClothing: (id: string) => void;
  onDeleteModel: (id: string) => void;
}

export const Wardrobe: React.FC<WardrobeProps> = ({
  clothes,
  models,
  onDeleteClothing,
  onDeleteModel
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'clothes' | 'models'>('all');

  const hasItems = clothes.length > 0 || models.length > 0;

  return (
    <div className="w-full pb-24">
      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 px-1">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'all' 
              ? 'bg-teal-600 text-white' 
              : 'bg-gray-800 text-gray-400 border border-gray-700'
          }`}
        >
          All Items
        </button>
        <button
          onClick={() => setActiveTab('clothes')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'clothes' 
              ? 'bg-teal-600 text-white' 
              : 'bg-gray-800 text-gray-400 border border-gray-700'
          }`}
        >
          Clothes ({clothes.length})
        </button>
        <button
          onClick={() => setActiveTab('models')}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
            activeTab === 'models' 
              ? 'bg-teal-600 text-white' 
              : 'bg-gray-800 text-gray-400 border border-gray-700'
          }`}
        >
          Models ({models.length})
        </button>
      </div>

      {!hasItems ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-gray-500">
          <div className="w-16 h-16 bg-gray-900 rounded-full flex items-center justify-center mb-4 border border-gray-800">
            <Shirt className="w-8 h-8 opacity-50" />
          </div>
          <p className="text-lg font-medium">Your wardrobe is empty</p>
          <p className="text-sm mt-2 max-w-xs text-center">Tap the + button below to add clothes or base models.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {/* Models Section */}
          {(activeTab === 'all' || activeTab === 'models') && models.map((model) => (
            <div key={model.id} className="group relative bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-sm aspect-[3/4]">
              <img src={model.imageBase64} alt={model.name} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90" />
              
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="flex items-center gap-1.5 mb-1">
                   <User className="w-3 h-3 text-teal-400" />
                   <span className="text-[10px] uppercase tracking-wider text-teal-400 font-bold">Model</span>
                </div>
                <h4 className="text-white font-medium text-sm truncate">{model.name}</h4>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteModel(model.id);
                }}
                className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-sm rounded-full text-white/70 hover:text-red-400 hover:bg-black/70 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Clothes Section */}
          {(activeTab === 'all' || activeTab === 'clothes') && clothes.map((item) => (
            <div key={item.id} className="group relative bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-sm aspect-square">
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

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteClothing(item.id);
                }}
                className="absolute top-2 right-2 p-1.5 bg-black/50 backdrop-blur-sm rounded-full text-white/70 hover:text-red-400 hover:bg-black/70 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};