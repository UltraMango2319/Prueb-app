
import React, { useState, useEffect } from 'react';
import { Outfit } from '../types';
import { Button } from './ui/Button';
import { X, Download, Trash2, Calendar } from 'lucide-react';
import { extractDominantColor } from '../utils/colorUtils';

interface ViewOutfitModalProps {
  outfit: Outfit;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export const ViewOutfitModal: React.FC<ViewOutfitModalProps> = ({
  outfit,
  onClose,
  onDelete
}) => {
  const [colors, setColors] = useState<{ h: number, s: number, l: number } | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    extractDominantColor(outfit.imageBase64).then(setColors);
  }, [outfit.imageBase64]);

  // Generate theme styles
  const themeStyles = colors ? {
    background: `hsl(${colors.h}, ${Math.max(10, colors.s * 0.3)}%, ${Math.min(10, colors.l * 0.5)}%)`,
    accent: `hsl(${colors.h}, ${Math.min(80, colors.s * 1.2)}%, ${Math.max(40, colors.l)}%)`,
    buttonBg: `hsl(${colors.h}, ${Math.min(70, colors.s)}%, ${Math.max(30, colors.l * 0.8)}%)`,
    glass: `hsla(${colors.h}, ${colors.s}%, ${colors.l}%, 0.1)`
  } : {
    background: '#020617',
    accent: '#0d9488', // teal-600
    buttonBg: '#0d9488',
    glass: 'rgba(255,255,255,0.1)'
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col animate-fade-in transition-colors duration-700"
      style={{ backgroundColor: themeStyles.background }}
    >
      {/* Header */}
      <div className="p-4 flex justify-between items-center bg-transparent absolute top-0 left-0 right-0 z-10">
        <div 
          className="backdrop-blur-md px-3 py-1 rounded-full text-white/80 text-xs font-medium flex items-center gap-2 border border-white/10"
          style={{ backgroundColor: themeStyles.glass }}
        >
          <Calendar className="w-3 h-3" />
          {new Date(outfit.timestamp).toLocaleDateString()}
        </div>
        <button 
          onClick={onClose} 
          className="w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/10"
          style={{ backgroundColor: themeStyles.glass }}
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Image */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <div className="relative group">
          <div 
            className="absolute -inset-4 blur-3xl opacity-30 rounded-full transition-colors duration-1000"
            style={{ backgroundColor: themeStyles.accent }}
          ></div>
          <img 
            src={outfit.imageBase64} 
            alt="Outfit" 
            className="relative max-w-full max-h-[70vh] object-contain rounded-2xl shadow-2xl border border-white/5" 
          />
        </div>
      </div>

      {/* Actions */}
      <div 
        className="p-6 border-t border-white/5 safe-area-bottom backdrop-blur-xl"
        style={{ backgroundColor: `${themeStyles.background}cc` }}
      >
        <div className="max-w-md mx-auto space-y-3">
          <a 
            href={outfit.imageBase64} 
            download={`pruebatelo-outfit-${outfit.id}.${outfit.imageBase64.startsWith('data:image/jpeg') ? 'jpg' : 'png'}`}
            className="flex items-center justify-center gap-2 text-white w-full py-4 rounded-xl font-bold shadow-lg transition-all active:scale-95"
            style={{ 
              backgroundColor: themeStyles.buttonBg,
              boxShadow: `0 10px 25px -5px hsla(${colors?.h || 0}, ${colors?.s || 0}%, ${colors?.l || 0}%, 0.4)`
            }}
          >
            <Download className="w-5 h-5" /> Download Image
          </a>
          
          <Button 
            variant="secondary" 
            onClick={() => { onDelete(outfit.id); onClose(); }} 
            className="w-full py-4 bg-white/5 border-white/10 text-red-400 hover:bg-red-500/10 hover:border-red-500/20"
          >
            <Trash2 className="w-5 h-5" /> Delete Outfit
          </Button>

          {outfit.devPrompt && (
            <div className="mt-4 border-t border-white/10 pt-4 text-left">
              <button 
                onClick={() => setShowDebug(!showDebug)}
                className="w-full flex items-center justify-between text-xs text-teal-400 font-semibold py-2 px-1 hover:underline outline-none"
              >
                <span>Developer Metadata</span>
                <span>{showDebug ? 'Hide Details' : 'Show Details'}</span>
              </button>
              
              {showDebug && (
                <div className="mt-2 p-3 bg-black/60 border border-white/10 rounded-xl space-y-3 text-xs text-gray-300 max-h-56 overflow-y-auto scrollbar-thin scrollbar-thumb-teal-800">
                  <div>
                    <h5 className="text-[10px] font-bold uppercase tracking-wider text-teal-400 mb-1">API Text Prompt</h5>
                    <pre className="whitespace-pre-wrap font-mono text-[10px] bg-black/40 p-2 rounded border border-white/5 text-gray-300 select-all leading-normal">
                      {outfit.devPrompt}
                    </pre>
                  </div>
                  <div>
                    <h5 className="text-[10px] font-bold uppercase tracking-wider text-teal-400 mb-1.5">API Input Images ({outfit.devInputImages?.length || 0})</h5>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {outfit.devInputImages?.map((imgBase64, idx) => (
                        <div key={idx} className="relative w-16 h-16 bg-gray-900 border border-white/10 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={imgBase64} alt={`Input ${idx + 1}`} className="w-full h-full object-cover" />
                          <div className="absolute top-0 left-0 bg-teal-500 text-black font-bold text-[8px] px-1 rounded-br">
                            {idx === 0 ? 'Model' : `Cloth ${idx}`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
