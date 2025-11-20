import React, { useEffect, useState } from 'react';
import { AlchemyElement } from '../types';
import { Plus, FlaskConical, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LOADING_MESSAGES } from '../constants';

interface MixingStationProps {
  slot1: AlchemyElement | null;
  slot2: AlchemyElement | null;
  onClearSlot: (slotIdx: 1 | 2) => void;
  onCombine: () => void;
  isProcessing: boolean;
}

export const MixingStation: React.FC<MixingStationProps> = ({ 
  slot1, 
  slot2, 
  onClearSlot, 
  onCombine, 
  isProcessing 
}) => {
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);

  useEffect(() => {
    if (isProcessing) {
      const interval = setInterval(() => {
        setLoadingMsg(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isProcessing]);

  // Auto-combine when both slots are filled
  useEffect(() => {
    if (slot1 && slot2 && !isProcessing) {
      onCombine();
    }
  }, [slot1, slot2, onCombine, isProcessing]);

  const Slot = ({ element, idx }: { element: AlchemyElement | null, idx: 1 | 2 }) => (
    <div className="relative">
      <AnimatePresence mode="wait">
        {element ? (
          <motion.div
            key="filled"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl border-2 border-indigo-500/50 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.2)] cursor-pointer group"
            onClick={() => onClearSlot(idx)}
          >
            <button className="absolute -top-3 -right-3 bg-slate-900 text-slate-400 hover:text-red-400 border border-slate-700 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <X size={16} />
            </button>
            <span className="text-5xl mb-2">{element.emoji}</span>
            <span className="font-bold text-indigo-100">{element.name}</span>
            <span className="text-xs text-indigo-300/70 mt-1">Click to remove</span>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-32 h-32 md:w-40 md:h-40 border-2 border-dashed border-slate-700 rounded-2xl flex items-center justify-center text-slate-600 bg-slate-900/50"
          >
            <span className="text-sm font-medium">Select Element</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="w-full max-w-2xl mx-auto mb-8 relative z-10">
      <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 p-8 rounded-3xl shadow-2xl">
        
        <div className="flex items-center justify-center gap-4 md:gap-8">
          <Slot element={slot1} idx={1} />
          
          <div className="flex flex-col items-center justify-center text-slate-500">
            {isProcessing ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Loader2 size={32} className="text-indigo-400" />
              </motion.div>
            ) : (
              <Plus size={32} />
            )}
          </div>

          <Slot element={slot2} idx={2} />
        </div>

        <div className="h-8 mt-6 text-center">
           <AnimatePresence mode="wait">
             {isProcessing && (
               <motion.p 
                key="msg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-indigo-300 text-sm font-medium flex items-center justify-center gap-2"
               >
                 <FlaskConical size={16} className="animate-pulse" />
                 {loadingMsg}
               </motion.p>
             )}
             {!isProcessing && !slot1 && !slot2 && (
                <motion.p 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="text-slate-400 text-sm"
                >
                  Tap elements from your inventory to combine them.
                </motion.p>
             )}
           </AnimatePresence>
        </div>

      </div>
    </div>
  );
};
