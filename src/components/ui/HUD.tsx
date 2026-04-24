import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../../GameContext';
import { TRANSLATIONS } from '../../constants';
import { Heart, Activity, Wind, Thermometer, Zap } from 'lucide-react';

interface HUDProps {
  lang: 'th' | 'en';
}

export const HUD: React.FC<HUDProps> = ({ lang }) => {
  const { localPlayer, worldState } = useGame();
  const t = TRANSLATIONS[lang];
  
  if (!localPlayer) return null;

  const { health, hunger, thirst, energy, temperature, level, xp } = localPlayer.stats;
  
  return (
    <div className="absolute inset-0 pointer-events-none z-40 p-4 md:p-10 flex flex-col justify-between">
      {/* Top HUD */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-3 md:gap-5">
           <StatBar color="bg-rose-500" label={t.health} value={health} />
           <StatBar color="bg-amber-500" label={t.hunger} value={hunger} />
           <StatBar color="bg-sky-500" label={t.thirst} value={thirst} />
        </div>
        
        <div className="bg-white/5 border border-white/10 px-3 py-2 md:px-6 md:py-4 backdrop-blur-md rounded-sm text-right">
           <div className="text-[8px] md:text-[10px] text-white/40 uppercase tracking-[0.3em] font-bold mb-1">Status</div>
           <div className="text-xs md:text-sm font-light text-white/80">{TRANSLATIONS[lang][`weather_${worldState.weather}` as keyof typeof TRANSLATIONS['th']]}</div>
           <div className="mt-1 md:mt-2 text-[8px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center justify-end gap-1 md:gap-2">
             <Thermometer size={10} />
             {temperature.toFixed(1)}°C
           </div>
        </div>
      </div>

      {/* Bottom HUD - XP & Level */}
      <div className="flex flex-col items-center gap-2 md:gap-4 mb-20 md:mb-0">
         <div className="flex items-center gap-4 md:gap-6 bg-black/20 backdrop-blur-sm p-3 rounded-full md:bg-transparent">
            <div className="text-center">
               <div className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.4em] font-bold">Lvl</div>
               <div className="text-xl md:text-3xl font-light">{level}</div>
            </div>
            <div className="h-8 md:h-12 w-[1px] bg-white/10"></div>
            <div className="w-40 md:w-80">
               <div className="flex justify-between mb-1 md:mb-2">
                  <span className="text-[8px] md:text-[10px] text-white/40 uppercase tracking-widest font-bold">Experience</span>
                  <span className="text-[8px] md:text-[10px] text-white/80 font-mono italic">{Math.floor(xp)} XP</span>
               </div>
               <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(xp % 100)}%` }} 
                    className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
};

function StatBar({ color, label, value }: { color: string, label: string, value: number }) {
  return (
    <div className="flex flex-col gap-1 md:gap-2 w-32 md:w-56">
      <div className="flex justify-between text-[8px] md:text-[10px] uppercase font-bold tracking-widest">
        <span className="text-white/40">{label}</span>
        <span className="text-white/80">{Math.round(value)}%</span>
      </div>
      <div className="h-1 bg-white/5 w-full rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          className={`h-full ${color} ${value < 25 ? 'animate-pulse' : ''}`}
        />
      </div>
    </div>
  );
}
