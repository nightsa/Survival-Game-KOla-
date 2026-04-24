import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../../GameContext';
import { RECIPES, ITEMS, TRANSLATIONS } from '../../constants';
import { X, Package } from 'lucide-react';
import { CraftingRecipe } from '../../types';

interface CraftingMenuProps {
  lang: 'th' | 'en';
  onClose: () => void;
}

export const CraftingMenu: React.FC<CraftingMenuProps> = ({ lang, onClose }) => {
  const { localPlayer, craftItem } = useGame();
  const t = TRANSLATIONS[lang];
  const [selectedRecipe, setSelectedRecipe] = useState<CraftingRecipe | null>(RECIPES[0]);

  const canCraft = (recipe: CraftingRecipe) => {
    return Object.entries(recipe.ingredients).every(([id, count]) => {
      const invItem = localPlayer?.inventory.find(i => i.id === id);
      return (invItem?.count || 0) >= count;
    });
  };

  const categories = Array.from(new Set(RECIPES.map(r => r.category)));

  return (
    <motion.div 
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="absolute top-0 left-0 h-screen w-full md:w-[600px] bg-[#0c0d0c]/98 backdrop-blur-3xl border-r border-white/5 text-slate-100 z-[60] flex flex-col shadow-2xl"
    >
      <div className="p-10 flex justify-between items-center border-b border-white/5 bg-white/2">
         <div>
           <h2 className="text-2xl font-light uppercase tracking-[0.2em] flex items-center gap-4">
             <div className="w-1.5 h-6 bg-emerald-500"></div>
             {t.crafting}
           </h2>
           <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Resource Conversion Protocol</p>
         </div>
         <button onClick={onClose} className="p-3 hover:bg-rose-500/10 hover:text-rose-500 transition-colors border border-white/5"><X size={20}/></button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Category & Recipe List */}
        <div className={`md:w-64 w-full border-r border-white/5 overflow-y-auto bg-black/20 ${selectedRecipe && 'hidden md:block'}`}>
           {categories.map(cat => (
             <div key={cat} className="mb-2 md:mb-6">
                <div className="px-6 md:px-10 py-3 md:py-4 text-[8px] md:text-[10px] text-white/20 uppercase tracking-[0.3em] font-black">{cat}</div>
                <div className="space-y-px md:space-y-1">
                   {RECIPES.filter(r => r.category === cat).map(recipe => (
                      <button
                        key={recipe.id}
                        onClick={() => setSelectedRecipe(recipe)}
                        className={`w-full px-6 md:px-10 py-4 md:py-5 text-left text-[10px] md:text-xs uppercase tracking-widest transition-all border-l-2 ${
                          selectedRecipe?.id === recipe.id 
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                            : 'border-transparent text-white/40 hover:text-white hover:bg-white/5'
                        }`}
                      >
                         {lang === 'th' ? recipe.nameTh : recipe.name}
                      </button>
                   ))}
                </div>
             </div>
           ))}
        </div>

        {/* Recipe Detail */}
        <div className={`flex-1 p-6 md:p-10 flex flex-col bg-gradient-to-br from-transparent to-emerald-950/5 ${!selectedRecipe && 'hidden md:flex'}`}>
           {selectedRecipe ? (
             <>
               <button 
                 onClick={() => setSelectedRecipe(null)}
                 className="md:hidden self-start mb-6 text-[10px] uppercase tracking-widest text-emerald-400 flex items-center gap-2"
               >
                 ← Back to List
               </button>
               <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-10">
                  <div className="w-16 h-16 md:w-24 md:h-24 bg-white/5 border border-white/10 flex items-center justify-center text-3xl md:text-5xl translate-y-[-10px] group">
                    <span className="scale-110 group-hover:scale-125 transition-transform">{ITEMS[selectedRecipe.output].icon}</span>
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-light tracking-widest uppercase">{lang === 'th' ? selectedRecipe.nameTh : selectedRecipe.name}</h3>
                    <p className="text-[8px] md:text-[10px] text-white/40 mt-1 uppercase tracking-wider leading-relaxed">{lang === 'th' ? ITEMS[selectedRecipe.output].descriptionTh : ITEMS[selectedRecipe.output].description}</p>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto">
                  <h4 className="text-[8px] md:text-[10px] text-white/20 uppercase tracking-[0.3em] font-black mb-4 md:mb-6">Required Materials</h4>
                  <div className="grid grid-cols-1 gap-2 md:gap-4">
                     {Object.entries(selectedRecipe.ingredients).map(([itemId, count]) => {
                        const invItem = localPlayer?.inventory.find(i => i.id === itemId);
                        const hasEnough = (invItem?.count || 0) >= count;
                        return (
                          <div key={itemId} className="flex justify-between items-center bg-white/2 border border-white/5 p-3 md:p-5 group hover:border-white/10 transition-colors">
                             <div className="flex items-center gap-3 md:gap-4">
                                <span className="text-xl md:text-2xl grayscale group-hover:grayscale-0 transition-all">{ITEMS[itemId].icon}</span>
                                <span className="text-[8px] md:text-[10px] uppercase tracking-[0.15em] text-white/60 font-bold">{lang === 'th' ? ITEMS[itemId].nameTh : ITEMS[itemId].name}</span>
                             </div>
                             <div className={`text-[10px] md:text-xs font-mono font-bold ${hasEnough ? 'text-emerald-400' : 'text-rose-500'}`}>
                                {invItem?.count || 0} / {count}
                             </div>
                          </div>
                        );
                     })}
                  </div>
               </div>

               <div className="mt-auto pt-6 md:pt-10">
                 <button 
                   onClick={() => {
                      if (canCraft(selectedRecipe)) {
                        craftItem(selectedRecipe.id);
                      }
                   }}
                   disabled={!canCraft(selectedRecipe)}
                   className={`w-full py-6 text-xs font-black uppercase tracking-[0.4em] transition-all relative overflow-hidden group ${
                     canCraft(selectedRecipe)
                       ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.2)]'
                       : 'bg-white/5 text-white/20 border border-white/10 cursor-not-allowed'
                   }`}
                 >
                    {canCraft(selectedRecipe) ? 'BEGIN ASSEMBLY' : 'INSUFFICIENT RESOURCES'}
                 </button>
               </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-white/5">
                <div className="w-16 h-16 border border-white/5 rotate-45 flex items-center justify-center mb-8">
                   <div className="w-8 h-8 border border-white/10 -rotate-45"></div>
                </div>
                <p className="text-[10px] uppercase tracking-[0.4em] font-bold">Select a protocol</p>
             </div>
           )}
        </div>
      </div>
    </motion.div>
  );
};
