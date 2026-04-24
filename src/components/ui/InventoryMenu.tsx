import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../../GameContext';
import { ITEMS, TRANSLATIONS } from '../../constants';
import { X, Box } from 'lucide-react';

interface InventoryMenuProps {
  lang: 'th' | 'en';
  onClose: () => void;
}

export const InventoryMenu: React.FC<InventoryMenuProps> = ({ lang, onClose }) => {
  const { localPlayer } = useGame();
  const t = TRANSLATIONS[lang];

  const items = localPlayer?.inventory || [];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      className="absolute top-0 right-0 h-screen w-full md:w-[450px] bg-[#0c0d0c]/95 backdrop-blur-3xl border-l border-white/5 text-slate-100 z-[60] flex flex-col shadow-2xl"
    >
      <div className="p-10 flex justify-between items-center border-b border-white/5 bg-white/2">
         <div>
           <h2 className="text-2xl font-light uppercase tracking-[0.2em] flex items-center gap-4">
             <div className="w-1.5 h-6 bg-emerald-500"></div>
             {t.inventory}
           </h2>
           <p className="text-[10px] text-white/30 uppercase tracking-widest mt-1">Personnel Storage Management</p>
         </div>
         <button onClick={onClose} className="p-3 hover:bg-rose-500/10 hover:text-rose-500 transition-colors border border-white/5"><X size={20}/></button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-10 grid grid-cols-4 md:grid-cols-4 gap-2 md:gap-4 bg-gradient-to-b from-transparent to-black/40">
        {items.map(slot => (
           <InventorySlot key={slot.id} slot={slot} lang={lang} />
        ))}
        {Array.from({ length: 24 - items.length }).map((_, i) => (
           <div key={i} className="aspect-square bg-white/2 border border-white/5 border-dashed flex items-center justify-center">
              <div className="w-0.5 h-0.5 md:w-1 md:h-1 bg-white/10 rotate-45"></div>
           </div>
        ))}
      </div>
      
      <div className="p-6 md:p-10 bg-white/5 border-t border-white/10">
         <div className="flex flex-col gap-4 md:gap-6">
            <div className="flex justify-between items-end">
               <div>
                  <div className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.3em] font-bold mb-1">Body Condition</div>
                  <div className="text-lg md:text-xl font-light tracking-widest text-emerald-400 uppercase">Excellent</div>
               </div>
               <div className="text-right">
                  <div className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.3em] font-bold mb-1">Total Weight</div>
                  <div className="text-sm md:text-lg font-mono">0.0 / 50.0 KG</div>
               </div>
            </div>
            <div className="h-[1px] w-full bg-white/5"></div>
            <button className="w-full py-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 text-xs font-black uppercase tracking-[0.2em] hover:bg-emerald-500 hover:text-black transition-all">
               Quick Drop All
            </button>
         </div>
      </div>
    </motion.div>
  );
};

function InventorySlot({ slot, lang }: { slot: any, lang: string, key?: any }) {
  const item = ITEMS[slot.id];
  return (
    <div className="aspect-square bg-white/5 border border-white/10 flex items-center justify-center relative group cursor-pointer hover:bg-emerald-500/5 hover:border-emerald-500/40 transition-all">
       <div className="text-xl md:text-3xl filter grayscale group-hover:grayscale-0 transition-all">{item.icon}</div>
       <div className="absolute bottom-1 right-1 md:bottom-2 md:right-2 text-[8px] md:text-[10px] font-mono text-white/40 group-hover:text-white">{slot.count}</div>
       
       <div className="absolute inset-0 border border-emerald-500/0 group-hover:border-emerald-500/20 pointer-events-none"></div>
       
       <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 bg-black border border-white/10 px-3 py-1.5 text-[9px] uppercase tracking-widest whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-10 shadow-2xl">
          {lang === 'th' ? item.nameTh : item.name}
       </div>
    </div>
  );
}
