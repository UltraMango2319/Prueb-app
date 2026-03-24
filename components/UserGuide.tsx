import React from 'react';
import { User, Shirt, Sparkles, X, ArrowRight } from 'lucide-react';

interface UserGuideProps {
  onClose: () => void;
}

export const UserGuide: React.FC<UserGuideProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-gray-900 border border-teal-500/30 rounded-2xl p-6 w-full max-w-md relative overflow-hidden shadow-2xl">
        {/* Background Accent */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-teal-500/10 rounded-full blur-3xl"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-xl font-bold text-white mb-2">Welcome to Pruebatelo!</h2>
        <p className="text-gray-400 text-sm mb-6">Follow these 3 simple steps to create your first virtual try-on.</p>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0 border border-gray-700 text-teal-400 font-bold">
              1
            </div>
            <div>
              <h3 className="text-white font-medium flex items-center gap-2">
                <User className="w-4 h-4 text-teal-500" /> Add a Base Model
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Upload a photo of yourself or a model. Ensure the pose is clear and lighting is good.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0 border border-gray-700 text-teal-400 font-bold">
              2
            </div>
            <div>
              <h3 className="text-white font-medium flex items-center gap-2">
                <Shirt className="w-4 h-4 text-teal-500" /> Add Clothing
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Upload photos of clothes (shirts, pants, etc.). Flat lay images work best.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
             <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0 border border-gray-700 text-teal-400 font-bold">
              3
            </div>
            <div>
              <h3 className="text-white font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-teal-500" /> Create Preview
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Go to the Studio, select your model and clothes, and let AI do the magic.
              </p>
            </div>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="mt-8 w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          Got it, let's go <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};