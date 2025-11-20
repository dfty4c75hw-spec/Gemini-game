import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Trash2, Info, Sparkles, Zap } from 'lucide-react';
import { AlchemyElement, InventoryState } from './types';
import { INITIAL_ELEMENTS } from './constants';
import { combineElements } from './services/geminiService';
import { ElementCard } from './components/ElementCard';
import { MixingStation } from './components/MixingStation';

const STORAGE_KEY = 'gemini_alchemist_v1';

export default function App() {
  // State
  const [inventory, setInventory] = useState<AlchemyElement[]>(INITIAL_ELEMENTS);
  const [slot1, setSlot1] = useState<AlchemyElement | null>(null);
  const [slot2, setSlot2] = useState<AlchemyElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastDiscovered, setLastDiscovered] = useState<AlchemyElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setInventory(parsed.discovered || INITIAL_ELEMENTS);
      } catch (e) {
        console.error("Failed to load save", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    const state: InventoryState = { discovered: inventory };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [inventory]);

  // Filter inventory
  const filteredInventory = useMemo(() => {
    return inventory.filter(el => 
      el.name.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort((a, b) => b.name.localeCompare(a.name)); // Simply sort, or by discovery time
  }, [inventory, searchQuery]);

  // Handlers
  const handleElementClick = (element: AlchemyElement) => {
    if (isProcessing) return;
    
    if (!slot1) {
      setSlot1(element);
    } else if (!slot2) {
      setSlot2(element);
    } else {
      // Shift: Replace slot 1 with slot 2, put new in slot 2
      setSlot1(slot2);
      setSlot2(element);
    }
  };

  const handleClearSlot = (idx: 1 | 2) => {
    if (isProcessing) return;
    if (idx === 1) setSlot1(null);
    if (idx === 2) setSlot2(null);
  };

  const handleReset = () => {
    if (window.confirm("Reset all progress? This cannot be undone.")) {
      setInventory(INITIAL_ELEMENTS);
      setSlot1(null);
      setSlot2(null);
      setLastDiscovered(null);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleCombine = async () => {
    if (!slot1 || !slot2 || isProcessing) return;

    // Check if combination exists in inventory logic could go here, 
    // but we allow rediscovery or re-creation to keep it simple, 
    // OR we check if we already found this combo.
    // For "Infinite" games, usually same inputs = same output.
    // To save API calls, let's check if we have a cached result in memory (not implemented here for simplicity, but good practice).

    setIsProcessing(true);
    setError(null);
    setLastDiscovered(null);

    const result = await combineElements(slot1, slot2);

    if (result.success && result.element) {
      const newEl = result.element;
      
      // Check if already discovered (by ID)
      const existing = inventory.find(e => e.id === newEl.id);
      
      if (!existing) {
        setInventory(prev => [newEl, ...prev]);
        setLastDiscovered(newEl);
      } else {
         // Move to top or highlight?
         setLastDiscovered({...existing, isNew: false}); // Show it appeared, but not "new"
      }
      
      // Clear slots
      setSlot1(null);
      setSlot2(null);
    } else {
      setError(result.error || "Something went wrong.");
    }

    setIsProcessing(false);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 overflow-hidden flex flex-col relative">
      
      {/* Background effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="relative z-20 px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Zap size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
            Gemini Alchemist
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="text-xs text-slate-500 font-mono hidden sm:block">
              Discovered: {inventory.length}
           </div>
           <button 
             onClick={handleReset}
             className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
             title="Reset Progress"
           >
             <Trash2 size={18} />
           </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 md:p-8 max-w-7xl mx-auto w-full relative z-10">
        
        {/* Mixing Area */}
        <MixingStation 
          slot1={slot1} 
          slot2={slot2} 
          onClearSlot={handleClearSlot}
          onCombine={handleCombine}
          isProcessing={isProcessing}
        />

        {/* Discovery / Error Message */}
        <div className="h-16 mb-4 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-red-900/50 border border-red-800 text-red-200 px-4 py-2 rounded-lg text-sm"
              >
                {error}
              </motion.div>
            )}
            {lastDiscovered && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="bg-green-900/40 border border-green-800 text-green-100 px-6 py-3 rounded-xl flex items-center gap-3 shadow-lg backdrop-blur-md"
              >
                <span className="text-2xl">{lastDiscovered.emoji}</span>
                <div>
                  <div className="font-bold flex items-center gap-2">
                    You created {lastDiscovered.name}!
                    {lastDiscovered.isNew && <span className="text-xs bg-yellow-500 text-black px-1 rounded font-bold">NEW</span>}
                  </div>
                  <div className="text-xs text-green-300/70">{lastDiscovered.description}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inventory Search & Grid */}
        <div className="flex-1 flex flex-col bg-slate-900/60 border border-slate-800 rounded-3xl backdrop-blur-md overflow-hidden shadow-xl">
          
          <div className="p-4 border-b border-slate-800 flex items-center gap-3">
            <Search size={18} className="text-slate-500" />
            <input
              type="text"
              placeholder="Search your elements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-slate-200 placeholder-slate-600 w-full"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {filteredInventory.map((el) => (
                <ElementCard 
                  key={el.id} 
                  element={el} 
                  onClick={handleElementClick} 
                  isSelected={slot1?.id === el.id || slot2?.id === el.id}
                  isNew={el.isNew}
                />
              ))}
              
              {filteredInventory.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-600">
                  <Info size={32} className="mx-auto mb-2 opacity-50" />
                  <p>No elements found.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
