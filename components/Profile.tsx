
import React, { useRef } from 'react';
import { UserProfile } from '../types';
import { Download, Upload, Trash2, ShieldCheck, HardDrive } from 'lucide-react';
import { Button } from './ui/Button';

interface ProfileProps {
  profile: UserProfile;
  onExport: () => void;
  onImport: (file: File) => void;
  onClearData: () => void;
  onSyncToDrive: () => void;
  onRestoreFromDrive: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ profile, onExport, onImport, onClearData, onSyncToDrive, onRestoreFromDrive }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImport(e.target.files[0]);
      e.target.value = '';
    }
  };

  return (
    <div className="p-6 space-y-8 pb-24">
      {/* Header */}
      <div className="flex flex-col items-center">
        <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-emerald-700 rounded-full flex items-center justify-center shadow-2xl shadow-teal-900/50 mb-4 text-2xl font-bold text-white">
          <ShieldCheck className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-white">Nano Banana User</h2>
        <p className="text-gray-400 text-sm">Local Account</p>
      </div>

      {/* Data Management Card */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <HardDrive className="w-5 h-5 text-teal-400" /> Data Management
        </h3>
        
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">
          Your data (photos, models, outfits) is stored locally on this device. 
          You can back it up to a file or restore it later.
        </p>

        <div className="space-y-4">
          
          <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 rounded-xl p-4 border border-blue-500/20 mb-6">
             <h4 className="text-white font-medium mb-3 flex items-center gap-2">
               <ShieldCheck className="w-4 h-4 text-blue-400" /> Cloud Backup (Drive)
             </h4>
             <div className="space-y-3">
               <Button onClick={onSyncToDrive} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white">
                 <Upload className="w-4 h-4" /> Sync to Google Drive
               </Button>
               <Button onClick={onRestoreFromDrive} variant="secondary" className="w-full flex items-center justify-center gap-2 border-blue-800 hover:bg-blue-900/50">
                 <Download className="w-4 h-4" /> Restore from Drive
               </Button>
             </div>
          </div>

          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">Local File Backup</p>
          <Button onClick={onExport} variant="secondary" className="w-full flex items-center justify-center gap-2">
            <Download className="w-4 h-4" /> Backup Data (Export JSON)
          </Button>

          <div className="relative">
             <input 
               type="file" 
               accept=".json" 
               ref={fileInputRef}
               className="hidden"
               onChange={handleFileChange}
             />
             <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="w-full flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" /> Restore Data (Import JSON)
            </Button>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pt-6 border-t border-gray-800/50">
        <h4 className="text-red-400 font-medium text-sm mb-4">Danger Zone</h4>
        <Button onClick={onClearData} variant="danger" className="w-full flex items-center justify-center gap-2">
          <Trash2 className="w-4 h-4" /> Erase All App Data
        </Button>
        <p className="text-xs text-gray-500 mt-2 text-center">
          This action cannot be undone. All your models and outfits will be deleted.
        </p>
      </div>
    </div>
  );
};
