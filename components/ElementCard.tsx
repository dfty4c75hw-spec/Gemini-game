import React from 'react';
import { AlchemyElement } from '../types';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ElementCardProps {
  element: AlchemyElement;
  onClick: (element: AlchemyElement) => void;
  isSelected?: boolean;
  isNew?: boolean;
}

export const ElementCard: React.FC<ElementCardProps> = ({ element, onClick, isSelected, isNew }) => {
  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(element)}
      className={`
        relative group flex flex-col items-center justify-center p-4 rounded-xl border transition-colors duration-300
        ${isSelected 
          ? 'bg-indigo-600/20 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]' 
          : 'bg-slate-800/50 border-slate-700 hover:border-slate-500 hover:bg-slate-800'}
      `}
    >
      {isNew && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-bounce">
          <Sparkles size={10} /> NEW
        </div>
      )}
      
      <span className="text-4xl mb-2 drop-shadow-md filter">{element.emoji}</span>
      <span className={`text-sm font-medium text-center truncate w-full ${isSelected ? 'text-indigo-300' : 'text-slate-200'}`}>
        {element.name}
      </span>
      
      {/* Tooltip */}
      <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 text-xs text-slate-300 p-2 rounded -bottom-12 left-1/2 -translate-x-1/2 w-32 text-center z-20 pointer-events-none border border-slate-700">
        {element.description}
      </div>
    </motion.button>
  );
};
