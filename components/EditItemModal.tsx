import React, { useState, useEffect } from 'react';
import { ClothingItem, BaseModel, ClothingType } from '../types';
import { Button } from './ui/Button';
import { X, Camera, Trash2, Save } from 'lucide-react';

interface EditItemModalProps {
  item: ClothingItem | BaseModel;
  type: 'clothing' | 'model';
  onSave: (id: string, updates: Partial<ClothingItem | BaseModel>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  onUpdateImage: (file: File) => Promise<string>;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({ 
  item, 
  type, 
  onSave, 
  onDelete, 
  onClose,
  onUpdateImage
}) => {
  const [name, setName] = useState(item.name);
  const [clothingType, setClothingType] = useState<ClothingType>(
    (item as ClothingItem).type || ClothingType.SHIRT
  );
  const [image, setImage] = useState(item.imageBase64);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsProcessing(true);
      try {
        const newBase64 = await onUpdateImage(file);
        setImage(newBase64);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleSave = () => {
    const updates: any = { name, imageBase64: image };
    if (type === 'clothing') {
      updates.type = clothingType;
    }
    onSave(item.id, updates);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-gray-900 w-full max-w-md rounded-2xl border border-gray-800 flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-white">Edit {type === 'clothing' ? 'Clothing' : 'Model'}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Image Preview */}
          <div className="relative w-full min-h-[300px] bg-gray-950 rounded-xl overflow-hidden border border-gray-800 group">
            <img src={image} alt={name} className="w-full h-full object-contain" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <label className="cursor-pointer flex flex-col items-center text-teal-400">
                <Camera className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Change Image</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>
            {isProcessing && (
               <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-teal-500"></div>
               </div>
            )}
          </div>

          {/* Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-teal-500 outline-none"
              />
            </div>

            {type === 'clothing' && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(ClothingType).filter(t => t !== ClothingType.OTHER).map(t => (
                    <button
                      key={t}
                      onClick={() => setClothingType(t)}
                      className={`py-2 px-3 rounded-md text-xs font-medium border transition-all truncate ${
                        clothingType === t
                          ? 'bg-teal-600 border-teal-500 text-white' 
                          : 'bg-gray-800 border-gray-700 text-gray-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                   <button
                      onClick={() => setClothingType(ClothingType.OTHER)}
                      className={`py-2 px-3 rounded-md text-xs font-medium border transition-all truncate ${
                        clothingType === ClothingType.OTHER
                          ? 'bg-teal-600 border-teal-500 text-white' 
                          : 'bg-gray-800 border-gray-700 text-gray-400'
                      }`}
                    >
                      Other
                    </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-gray-800 flex gap-3">
           <Button variant="danger" onClick={() => { onDelete(item.id); onClose(); }} className="flex-1">
             <Trash2 className="w-4 h-4" /> Delete
           </Button>
           <Button variant="primary" onClick={handleSave} className="flex-[2]">
             <Save className="w-4 h-4" /> Save Changes
           </Button>
        </div>
      </div>
    </div>
  );
};