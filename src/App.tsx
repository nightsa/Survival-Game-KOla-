/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { GameStage } from './components/game/GameStage';
import { HUD } from './components/ui/HUD';
import { CraftingMenu } from './components/ui/CraftingMenu';
import { InventoryMenu } from './components/ui/InventoryMenu';
import { SkillMenu } from './components/ui/SkillMenu';
import { VirtualJoystick } from './components/ui/VirtualJoystick';
import { GameProvider } from './GameContext';
import { TRANSLATIONS } from './constants';
import { MapPin, Users, Settings, Play, BookOpen, Layers, Award } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [activeMenu, setActiveMenu] = useState<'none' | 'crafting' | 'inventory' | 'skills'>('none');
  const [joystickVector, setJoystickVector] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      if (u) {
        // Sync user profile
        const userRef = doc(db, 'users', u.uid);
        await setDoc(userRef, {
          displayName: u.displayName,
          photoURL: u.photoURL,
          lastLogin: serverTimestamp(),
          language: lang
        }, { merge: true });
        setUser(u);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
  }, [lang]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error(err);
    }
  };

  const startQuickGame = () => {
    setSessionId('global_forest');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-neutral-900 text-white font-sans">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="relative h-screen bg-[#0c0d0c] overflow-hidden flex flex-col items-center justify-center text-slate-100 px-4">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a2b1a]/30 to-[#0c0d0c] pointer-events-none"></div>
        
        <motion.div 
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0 z-0 opacity-20 filter grayscale"
        >
           <img 
             src="https://picsum.photos/seed/forest_dark/1920/1080?blur=6" 
             className="w-full h-full object-cover" 
             alt="Forest"
             referrerPolicy="no-referrer"
           />
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="z-10 text-center max-w-lg"
        >
          <div className="flex justify-center mb-8">
             <div className="w-16 h-16 bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center">
               <div className="w-6 h-6 bg-emerald-400 rotate-45 animate-pulse"></div>
             </div>
          </div>
          <h1 className="text-6xl font-black mb-1 tracking-widest text-white uppercase italic">Wild Survival</h1>
          <p className="text-emerald-400 mb-12 font-bold tracking-[0.3em] text-xs uppercase">ALPHA v0.8.4 | REALISTIC THAI FOREST</p>
          
          <button 
            onClick={login}
            className="group relative overflow-hidden bg-white text-black font-black px-12 py-5 rounded-none flex items-center justify-center gap-4 hover:scale-105 transition-all shadow-[0_0_40px_rgba(16,185,129,0.2)]"
          >
            <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            LOGIN WITH GOOGLE
          </button>
          
          <div className="mt-12 flex justify-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
            <button onClick={() => setLang('th')} className={`hover:text-emerald-400 transition-colors ${lang === 'th' ? 'text-white border-b border-emerald-500' : ''}`}>ภาษาไทย</button>
            <button onClick={() => setLang('en')} className={`hover:text-emerald-400 transition-colors ${lang === 'en' ? 'text-white border-b border-emerald-500' : ''}`}>ENGLISH</button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!sessionId) {
    return (
      <div className="h-screen bg-[#0c0d0c] text-slate-100 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a2b1a]/20 to-[#0c0d0c] pointer-events-none"></div>
        
        <header className="flex justify-between items-center px-4 md:px-10 py-4 md:py-8 z-10 border-b border-white/5 bg-[#0c0d0c]/40 backdrop-blur-md">
           <div className="flex items-center space-x-3 md:space-x-5">
             <div className="w-8 h-8 md:w-10 md:h-10 bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
               <div className="w-3 h-3 md:w-4 md:h-4 bg-emerald-400 rotate-45"></div>
             </div>
             <div>
               <h1 className="text-sm md:text-xl font-bold tracking-widest uppercase line-clamp-1">Wild Survival TH</h1>
               <p className="text-[8px] md:text-[10px] text-emerald-400 tracking-[0.2em] uppercase font-semibold">AS-SE | v0.8.4</p>
             </div>
           </div>
           
           <div className="flex items-center space-x-4 md:space-x-10 text-sm font-medium">
             <div className="flex flex-col items-end">
               <span className="text-[10px] md:text-xs font-bold line-clamp-1 max-w-[100px] md:max-w-none">{user.displayName}</span>
               <span className="text-[8px] md:text-[10px] text-emerald-500 uppercase tracking-widest">Surviver</span>
             </div>
             <img src={user.photoURL || ''} className="w-8 h-8 md:w-10 md:h-10 border border-white/20 rounded-full grayscale hover:grayscale-0 transition-all cursor-pointer" alt="Avatar" />
           </div>
        </header>

        <main className="flex-1 flex flex-col md:flex-row px-4 md:px-10 pt-6 md:pt-12 pb-6 md:pb-10 z-10 space-y-6 md:space-y-0 md:space-x-12 overflow-y-auto">
          <aside className="w-full md:w-80 flex flex-col space-y-3 md:space-y-4">
            <MenuButton 
              title={t.play} 
              subTitle="Start Your Journey" 
              onClick={startQuickGame} 
              primary 
            />
            <MenuButton 
              title={t.story_mode} 
              subTitle="Story Mode" 
              onClick={() => {}} 
              disabled 
            />
            <MenuButton 
              title={t.settings} 
              subTitle="Preferences" 
              onClick={() => {}} 
            />
            <div className="pt-4 flex md:hidden">
               <button 
                onClick={() => auth.signOut()}
                className="text-[10px] text-rose-500/50 uppercase font-black tracking-widest"
              >
                Sign Out
              </button>
            </div>
            
            <div className="hidden md:flex mt-auto pt-6 space-x-4 border-t border-white/5">
              <button 
                onClick={() => auth.signOut()}
                className="text-[10px] text-white/30 hover:text-rose-500 uppercase font-black tracking-widest transition-colors"
              >
                Sign Out
              </button>
            </div>
          </aside>

          <section className="hidden md:flex flex-1 relative items-center justify-center">
             <div className="w-[300px] lg:w-[450px] h-full bg-gradient-to-t from-emerald-950/20 to-transparent border-x border-white/5 flex flex-col items-center justify-end pb-16">
                <div className="w-32 h-1 bg-emerald-500/40 blur-md mb-4 animate-pulse"></div>
                <div className="text-center">
                   <h2 className="text-white/30 text-[10px] tracking-[0.4em] uppercase mb-2">Character Active</h2>
                   <p className="text-lg lg:text-2xl font-light tracking-widest">{user.displayName}</p>
                </div>
             </div>
          </section>

          <aside className="w-full md:w-80 flex flex-col space-y-6 md:space-y-8">
             <div className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-sm">
                <h3 className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.3em] mb-4 md:mb-8 border-b border-white/5 pb-2 md:pb-3 font-bold">Session Brief</h3>
                <div className="space-y-4 md:space-y-6">
                   <SessionStat label="Players" value="4 / 12" />
                   <SessionStat label="Difficulty" value="Normal" />
                   <SessionStat label="Time" value="Day 34" />
                </div>
             </div>
             
             <div className="bg-white/5 border border-white/10 p-6 md:p-8 flex-1 rounded-sm">
                <h3 className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.3em] mb-4 md:mb-6 border-b border-white/5 pb-2 md:pb-3 font-bold">Logs</h3>
                <div className="space-y-3 md:space-y-4 text-[10px] md:text-xs text-white/50 leading-relaxed">
                   <p>+ Wildlife AI improved</p>
                   <p>+ Weather synchronization fixed</p>
                   <p>+ Mobile touch support added</p>
                </div>
             </div>
          </aside>
        </main>

        <footer className="z-10 px-4 md:px-10 py-4 md:py-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center md:items-end bg-[#0c0d0c]/40 backdrop-blur gap-4">
          <div className="flex space-x-12 text-center md:text-left w-full md:w-auto overflow-x-auto">
            <div className="text-[8px] md:text-[10px] space-y-1 min-w-fit">
              <p className="text-white/20 uppercase tracking-[0.2em] font-black">Environmental Systems</p>
              <p className="text-emerald-400 font-bold uppercase">PvE: Active | PvP: Passive</p>
            </div>
          </div>
          <div className="text-center md:text-right">
             <p className="text-[8px] md:text-[9px] text-white/10 uppercase font-mono tracking-widest mb-1">© 2026 WILD SURVIVAL - ALPHA</p>
             <p className="text-[10px] md:text-[11px] text-white/30 italic font-serif italic">"Survival is an art."</p>
          </div>
        </footer>
      </div>
    );
  }

  const handleAction = (menu: 'crafting' | 'inventory' | 'skills') => {
    setActiveMenu(activeMenu === menu ? 'none' : menu);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0c0d0c] select-none text-slate-100 font-sans">
      <GameProvider sessionId={sessionId} userId={user.uid} userName={user.displayName || 'Player'}>
        <GameStage lang={lang} joystickVector={joystickVector} />
        
        {/* UI Layers */}
        <HUD lang={lang} />

        {/* Mobile Controls */}
        {(isTouchDevice || window.innerWidth < 1024) && (
          <>
            <div className="absolute bottom-10 left-10 z-50 pointer-events-none">
              <VirtualJoystick onMove={setJoystickVector} />
            </div>
            
            <div className="absolute bottom-10 right-32 z-50">
               <button 
                 id="interact-button"
                 onClick={() => {
                   // This is a hack to trigger the interact in GameStage
                   // Better to move the logic to a shared store or event emitter
                   // For now, we can use a custom event
                   window.dispatchEvent(new KeyboardEvent('keydown', { key: 'e' }));
                 }}
                 className="w-20 h-20 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-2xl active:scale-95 transition-transform border-4 border-emerald-400/50"
               >
                 <span className="font-black text-xs uppercase tracking-widest">{t.interact || (lang === 'th' ? 'สำรวจ' : 'USE')}</span>
               </button>
            </div>
          </>
        )}
        
        <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 flex flex-col gap-4 md:gap-6 z-50">
          <ActionButton 
            onClick={() => handleAction('skills')}
            active={activeMenu === 'skills'}
            icon={<Award className="w-5 h-5 md:w-6 md:h-6" />}
          />
          <ActionButton 
            onClick={() => handleAction('crafting')}
            active={activeMenu === 'crafting'}
            icon={<Settings className="w-5 h-5 md:w-6 md:h-6" />}
          />
          <ActionButton 
            onClick={() => handleAction('inventory')}
            active={activeMenu === 'inventory'}
            icon={<Layers className="w-5 h-5 md:w-6 md:h-6" />}
          />
        </div>

        <AnimatePresence>
          {activeMenu === 'crafting' && (
            <CraftingMenu key="crafting" lang={lang} onClose={() => setActiveMenu('none')} />
          )}
          {activeMenu === 'inventory' && (
            <InventoryMenu key="inventory" lang={lang} onClose={() => setActiveMenu('none')} />
          )}
          {activeMenu === 'skills' && (
            <SkillMenu key="skills" lang={lang} onClose={() => setActiveMenu('none')} />
          )}
        </AnimatePresence>
      </GameProvider>
    </div>
  );
}

function MenuButton({ title, subTitle, onClick, disabled, primary }: any) {
  return (
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`group relative overflow-hidden border px-6 py-4 md:px-8 md:py-6 text-left transition-all ${
        disabled 
          ? 'bg-white/2 border-white/5 opacity-40 cursor-not-allowed' 
          : primary
            ? 'bg-emerald-500/10 border-emerald-500/40 hover:bg-emerald-500/20 cursor-pointer'
            : 'bg-white/5 border-white/10 hover:bg-white/10 cursor-pointer'
      }`}
    >
      {!disabled && (
        <div className="absolute left-0 top-0 w-1 h-full bg-emerald-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
      )}
      <div className="relative z-10 flex items-center justify-between">
        <div>
          <span className={`block text-lg md:text-2xl font-light tracking-tight ${primary ? 'text-emerald-400' : 'text-white'}`}>{title}</span>
          <span className="text-[8px] md:text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold mt-0.5 md:mt-1 block">{subTitle}</span>
        </div>
        {!disabled && <Play size={10} className="md:w-4 md:h-4 text-white/20 group-hover:text-emerald-500 transition-colors" />}
      </div>
    </button>
  );
}

function ActionButton({ onClick, active, icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center transition-all relative border ${
        active 
          ? 'bg-emerald-500 border-emerald-400 text-black translate-x-1 shadow-[0_0_30px_rgba(16,185,129,0.4)]' 
          : 'bg-[#0c0d0c]/80 border-white/10 text-white/40 hover:text-white hover:border-white/30 hover:shadow-lg'
      }`}
    >
      {icon}
    </button>
  );
}

function SessionStat({ label, value }: any) {
  return (
    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-white/40">
       <span>{label}</span>
       <span className="text-white">{value}</span>
    </div>
  );
}

function MenuCard({ icon, title, desc, onClick, disabled, accent }: any) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.02, y: -4 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onClick={onClick}
      disabled={disabled}
      className={`p-8 rounded-3xl border text-left transition-all ${
        disabled 
          ? 'bg-neutral-900 border-neutral-800 opacity-50 grayscale' 
          : accent 
            ? 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/20' 
            : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700'
      }`}
    >
      <div className={`mb-4 ${accent ? 'text-emerald-400' : 'text-neutral-400'}`}>{icon}</div>
      <h3 className="text-xl font-black mb-2 uppercase tracking-tighter">{title}</h3>
      <p className="text-sm text-neutral-500 leading-snug">{desc}</p>
      {disabled && <div className="mt-4 text-[10px] font-bold uppercase tracking-widest text-neutral-600">Coming Soon</div>}
    </motion.button>
  );
}
