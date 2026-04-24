import React from 'react';
import { motion } from 'framer-motion';
import { useGame } from '../../GameContext';
import { TRANSLATIONS } from '../../constants';
import { X, Award, Shield, Sword, Hammer, Map } from 'lucide-react';

interface SkillMenuProps {
  lang: 'th' | 'en';
  onClose: () => void;
}

export const SkillMenu: React.FC<SkillMenuProps> = ({ lang, onClose }) => {
  const { localPlayer } = useGame();
  const t = TRANSLATIONS[lang];

  if (!localPlayer) return null;

  const skillData = [
    { id: 'survival', icon: <Shield size={24} />, color: 'emerald' },
    { id: 'combat', icon: <Sword size={24} />, color: 'rose' },
    { id: 'crafting', icon: <Hammer size={24} />, color: 'amber' },
    { id: 'exploration', icon: <Map size={24} />, color: 'sky' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute inset-0 flex items-center justify-center p-6 z-[100] backdrop-blur-sm bg-black/40"
    >
      <div className="w-full max-w-4xl bg-[#0c0d0c] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
         <div className="p-6 md:p-10 flex justify-between items-center border-b border-white/5 bg-white/2">
            <div>
              <h2 className="text-xl md:text-2xl font-light uppercase tracking-[0.2em] flex items-center gap-3 md:gap-4">
                < Award className="text-emerald-500 w-5 h-5 md:w-6 md:h-6" />
                {t.skills}
              </h2>
              <p className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-widest mt-1">Personnel Development Index</p>
            </div>
            <button onClick={onClose} className="p-2 md:p-3 hover:bg-rose-500/10 hover:text-rose-500 transition-colors border border-white/5"><X size={20}/></button>
         </div>

         <div className="flex-1 overflow-y-auto p-6 md:p-12 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
            {skillData.map(skill => (
              <SkillCard 
                key={skill.id}
                id={skill.id}
                val={localPlayer.skills[skill.id as keyof typeof localPlayer.skills]}
                icon={skill.icon}
                color={skill.color}
                lang={lang}
              />
            ))}
         </div>
         
         <div className="p-8 bg-white/2 border-t border-white/5 text-center">
            <p className="text-[10px] text-white/20 uppercase tracking-[0.3em] font-black">Progression logic active | perform actions to earn XP</p>
         </div>
      </div>
    </motion.div>
  );
};

function SkillCard({ id, val, icon, color, lang }: any) {
  const level = Math.floor(val);
  const progress = (val % 1) * 100;
  
  return (
    <div className="flex flex-col gap-6 group">
       <div className="flex justify-between items-end">
          <div className="flex items-center gap-5">
             <div className={`w-14 h-14 bg-${color}-500/10 border border-${color}-500/30 flex items-center justify-center text-${color}-400 group-hover:scale-110 transition-transform`}>
                {icon}
             </div>
             <div>
                <h3 className="text-lg font-light tracking-widest uppercase">{TRANSLATIONS[lang][`skill_${id}` as keyof typeof TRANSLATIONS['th']]}</h3>
                <p className="text-[9px] text-white/20 uppercase tracking-[0.2em] font-bold">Specialization Index</p>
             </div>
          </div>
          <div className="text-right">
             <div className="text-[10px] text-white/30 uppercase font-black tracking-widest mb-1">Rank</div>
             <div className="text-2xl font-mono">{level}</div>
          </div>
       </div>

       <div className="space-y-2">
          <div className="flex justify-between text-[9px] uppercase font-bold tracking-widest text-white/40">
             <span>Efficiency</span>
             <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${progress}%` }}
               className={`h-full bg-${color}-500 shadow-[0_0_10px_rgba(255,255,255,0.1)]`}
             />
          </div>
       </div>
    </div>
  );
}
