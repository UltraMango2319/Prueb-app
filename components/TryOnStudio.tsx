
import React, { useState, useRef, useEffect } from 'react';
import { ClothingItem, BaseModel } from '../types';
import { generateOutfit } from '../services/nvidiaService';
import { Button } from './ui/Button';
import { Sparkles, ArrowLeft, Download, RefreshCw, AlertCircle, Save, RotateCcw, Pencil, Check } from 'lucide-react';

interface TryOnStudioProps {
  clothes: ClothingItem[];
  models: BaseModel[];
  onBack: () => void;
  onSaveToWardrobe: (
    imageBase64: string, 
    modelId: string, 
    clothingIds: string[], 
    devPrompt?: string, 
    devInputImages?: string[]
  ) => void;
}

export const TryOnStudio: React.FC<TryOnStudioProps> = ({ 
  clothes, 
  models, 
  onBack,
  onSaveToWardrobe
}) => {
  const [step, setStep] = useState<'model' | 'clothing' | 'generating' | 'result'>('model');
  const [selectedModel, setSelectedModel] = useState<BaseModel | null>(null);
  const [selectedClothes, setSelectedClothes] = useState<string[]>([]);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generationResult, setGenerationResult] = useState<{ prompt: string; inputImages: string[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const toggleClothingSelection = (id: string) => {
    setSelectedClothes(prev => {
      if (prev.includes(id)) {
        return prev.filter(c => c !== id);
      }
      if (prev.length >= 5) {
        setError("Maximum 5 items can be selected at once.");
        return prev;
      }
      setError(null);
      return [...prev, id];
    });
  };

  const handleGenerate = async () => {
    if (!selectedModel || selectedClothes.length === 0) return;

    setStep('generating');
    setError(null);
    setGeneratedImage(null);
    setGenerationResult(null);
    setIsSaved(false);

    try {
      const selectedClothingItems = clothes.filter(c => selectedClothes.includes(c.id));
      console.log(
        "[tryon] UI generate | model=",
        selectedModel.id,
        "clothingCount=",
        selectedClothingItems.length
      );
      const result = await generateOutfit(selectedModel, selectedClothingItems);
      setGeneratedImage(result.generatedImage);
      setGenerationResult({
        prompt: result.prompt,
        inputImages: result.inputImages
      });
      
      // Dev log
      console.log("=== DEV METADATA ===");
      console.log("Prompt:", result.prompt);
      console.log("Input Images:", result.inputImages);
      console.log("====================");

      setStep('result');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate outfit.");
      setStep('clothing'); // Go back to allow retry
    }
  };

  const handleSaveToWardrobe = () => {
    if (generatedImage && selectedModel) {
      onSaveToWardrobe(
        generatedImage, 
        selectedModel.id, 
        selectedClothes, 
        generationResult?.prompt, 
        generationResult?.inputImages
      );
      setIsSaved(true);
    }
  };

  useEffect(() => {
    if (step === 'result' && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [step]);

  // Loading Screen
  if (step === 'generating') {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[80vh] text-center px-6">
        <div className="relative w-24 h-24 mb-8">
           <div className="absolute inset-0 border-4 border-gray-800 rounded-full"></div>
           <div className="absolute inset-0 border-4 border-teal-500 rounded-full border-t-transparent animate-spin"></div>
           <Sparkles className="absolute inset-0 m-auto text-teal-400 w-8 h-8 animate-pulse" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Creating your Look</h2>
        <p className="text-gray-400">NVIDIA Flux is stitching the fabric...</p>
      </div>
    );
  }

  // Result Screen
  if (step === 'result' && generatedImage) {
    return (
      <div className="flex flex-col h-full bg-[#020617]">
        <div className="flex items-center p-4 border-b border-gray-800 bg-gray-950/50 backdrop-blur-md sticky top-0 z-10">
          <button onClick={() => setStep('clothing')} className="p-2 -ml-2 text-gray-400 hover:text-white">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h2 className="text-lg font-semibold ml-2 text-white">Your Outfit</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center pb-32" ref={resultRef}>
          <div className="w-full max-w-md bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-gray-800 mb-6">
            <img src={generatedImage} alt="Generated Outfit" className="w-full h-auto" />
          </div>

          <div className="w-full max-w-md space-y-3">
             <Button 
                onClick={handleSaveToWardrobe}
                disabled={isSaved}
                className={`w-full ${isSaved ? 'bg-green-600 hover:bg-green-700' : 'bg-teal-600 hover:bg-teal-500'}`}
              >
                <Save className="w-5 h-5" /> {isSaved ? 'Saved to Wardrobe' : 'Save to Wardrobe'}
              </Button>

             <div className="grid grid-cols-2 gap-3">
                 <Button 
                   onClick={handleGenerate}
                   variant="secondary"
                   className="w-full"
                 >
                   <RotateCcw className="w-4 h-4" /> Re-generate
                 </Button>

                 <Button 
                   onClick={() => setStep('clothing')}
                   variant="secondary"
                   className="w-full"
                 >
                   <Pencil className="w-4 h-4" /> Edit Selection
                 </Button>
             </div>

             <div className="grid grid-cols-2 gap-3 mt-2">
                <a 
                  href={generatedImage} 
                  download={`pruebatelo-${Date.now()}.${generatedImage.startsWith('data:image/jpeg') ? 'jpg' : 'png'}`}
                  className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-xl font-medium transition-colors border border-gray-700 text-sm"
                >
                  <Download className="w-4 h-4" /> Download
                </a>
                <button 
                  onClick={() => {
                    setGeneratedImage(null);
                    setGenerationResult(null);
                    setStep('model');
                    setSelectedClothes([]);
                    setSelectedModel(null);
                    setIsSaved(false);
                  }}
                  className="flex items-center justify-center gap-2 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-xl font-medium transition-colors border border-gray-700 text-sm"
                >
                  <RefreshCw className="w-4 h-4" /> Start Over
                </button>
             </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full pb-32">
      <div className="flex items-center p-4 border-b border-gray-800 sticky top-0 bg-[#020617] z-10">
        <button onClick={step === 'model' ? onBack : () => setStep('model')} className="p-2 -ml-2 text-gray-400 hover:text-white">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-lg font-semibold ml-2 text-white">
          {step === 'model' ? 'Select Base Model' : 'Select Clothing'}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {error && (
           <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 mb-4 flex gap-3 text-red-200">
             <AlertCircle className="w-5 h-5 flex-shrink-0" />
             <p className="text-sm">{error}</p>
           </div>
        )}

        {step === 'model' ? (
           models.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-[50vh] text-center text-gray-400 px-6">
               <p className="text-white font-medium mb-2">No base models available</p>
               <p className="text-sm text-gray-500">Go back and tap + to add a base model first.</p>
             </div>
           ) : (
           <div className="grid grid-cols-2 gap-4">
             {models.map(model => (
               <button
                  key={model.id}
                  onClick={() => {
                    setSelectedModel(model);
                    setStep('clothing');
                  }}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden group border transition-all ${
                    selectedModel?.id === model.id ? 'border-teal-500 ring-2 ring-teal-500/50' : 'border-gray-800 hover:border-teal-500'
                  }`}
               >
                 <img src={model.imageBase64} alt={model.name} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <span className="bg-teal-600 text-white text-xs px-3 py-1 rounded-full font-medium">Select</span>
                 </div>
                 <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                   <p className="text-white text-xs font-medium truncate text-left">{model.name}</p>
                 </div>
               </button>
             ))}
           </div>
           )
        ) : (
          clothes.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center text-gray-400 px-6">
              <p className="text-white font-medium mb-2">No clothing items available</p>
              <p className="text-sm text-gray-500">Go back and tap + to add clothing items to your wardrobe.</p>
            </div>
          ) : (
          <div className="space-y-2">
             {clothes.map(item => {
               const isSelected = selectedClothes.includes(item.id);
               return (
                <button
                  key={item.id}
                  onClick={() => toggleClothingSelection(item.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                    isSelected
                      ? 'bg-teal-900/20 border-teal-500/50' 
                      : 'bg-gray-900 border-gray-800'
                  }`}
                >
                  <div className="w-14 h-14 bg-gray-800 rounded-lg p-1 flex-shrink-0">
                    <img src={item.imageBase64} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${isSelected ? 'text-teal-400' : 'text-gray-200'}`}>{item.name}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-500 uppercase">{item.type}</p>
                      {item.type === 'Outfit Reference' && (
                        <span className="text-[10px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/30 font-bold">AI COPY</span>
                      )}
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                     isSelected ? 'bg-teal-500 border-teal-500' : 'border-gray-600'
                  }`}>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </div>
                </button>
               );
             })}
          </div>
          )
        )}
      </div>
      
      {/* Bottom Action Bar */}
      {step === 'clothing' && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-900/80 backdrop-blur-md border-t border-gray-800 safe-area-bottom z-20">
          <Button 
            onClick={handleGenerate} 
            disabled={selectedClothes.length === 0}
            className="w-full shadow-teal-900/50"
          >
            Generate AI Preview
          </Button>
        </div>
      )}
    </div>
  );
};
