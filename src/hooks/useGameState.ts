import { useState, useEffect, useCallback, useRef } from 'react';
import { db, handleFirestoreError } from '../lib/firebase';
import { 
  doc, 
  onSnapshot, 
  collection, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  query,
  limit
} from 'firebase/firestore';
import { 
  PlayerData, 
  WorldState, 
  WorldObject, 
  Structure, 
  Vector2, 
  WorldObjectType, 
  WeatherType, 
  SkillTree, 
  InventoryItem 
} from '../types';
import { RECIPES } from '../constants';

export function useGameState(sessionId: string, userId: string, userName: string) {
  const [players, setPlayers] = useState<{ [id: string]: PlayerData }>({});
  const [worldObjects, setWorldObjects] = useState<{ [id: string]: WorldObject }>({});
  const [structures, setStructures] = useState<{ [id: string]: Structure }>({});
  const [worldState, setWorldState] = useState<WorldState>({ 
    timeOfDay: 0, 
    weather: 'sunny', 
    dayCount: 1,
    disasterIntensity: 0 
  });
  const [localPlayer, setLocalPlayer] = useState<PlayerData | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Sync Players
  useEffect(() => {
    const playersRef = collection(db, 'sessions', sessionId, 'players');
    return onSnapshot(playersRef, (snapshot) => {
      const p: { [id: string]: PlayerData } = {};
      snapshot.forEach(doc => {
        p[doc.id] = doc.data() as PlayerData;
      });
      setPlayers(p);
      if (p[userId]) {
        setLocalPlayer(p[userId]);
      }
    });
  }, [sessionId, userId]);

  // Sync World Objects
  useEffect(() => {
    const objectsRef = collection(db, 'sessions', sessionId, 'world_objects');
    return onSnapshot(objectsRef, (snapshot) => {
      const o: { [id: string]: WorldObject } = {};
      snapshot.forEach(doc => {
        o[doc.id] = { id: doc.id, ...doc.data() } as WorldObject;
      });
      setWorldObjects(o);
    });
  }, [sessionId]);

  // Sync Structures
  useEffect(() => {
    const structuresRef = collection(db, 'sessions', sessionId, 'structures');
    return onSnapshot(structuresRef, (snapshot) => {
      const s: { [id: string]: Structure } = {};
      snapshot.forEach(doc => {
        s[doc.id] = { id: doc.id, ...doc.data() } as Structure;
      });
      setStructures(s);
    });
  }, [sessionId]);

  // Initial Join
  useEffect(() => {
    const joinSession = async () => {
      const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
      const initialPlayer: PlayerData = {
        uid: userId,
        name: userName,
        position: { x: Math.random() * 800, y: Math.random() * 800, rotation: 0 },
        stats: {
          health: 100,
          hunger: 100,
          thirst: 100,
          temperature: 37,
          energy: 100,
          level: 1,
          xp: 0
        },
        skills: {
          survival: 1,
          combat: 1,
          crafting: 1,
          exploration: 1
        },
        inventory: [],
        lastUpdate: Date.now(),
        status: 'online',
        currentAction: 'idle'
      };
      
      try {
        await setDoc(playerRef, initialPlayer, { merge: true });
        setIsReady(true);
      } catch (err) {
        handleFirestoreError(err, 'create', playerRef.path);
      }
    };

    joinSession();
    
    return () => {
      // Set offline status on leave
      const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
      updateDoc(playerRef, { status: 'offline' }).catch(() => {});
    };
  }, [sessionId, userId, userName]);

  // World Objects Generation (Updated for Wildlife and Disasters)
  useEffect(() => {
    if (!isReady) return;
    
    const generateWorld = async () => {
      const objectsRef = collection(db, 'sessions', sessionId, 'world_objects');
      if (Object.keys(worldObjects).length < 30) {
        const batch: any[] = [];
        const types: WorldObjectType[] = ['tree', 'rock', 'bush', 'berry', 'stone', 'animal_passive', 'animal_aggressive'];
        for (let i = 0; i < 60; i++) {
           const type = types[Math.floor(Math.random() * types.length)];
           const id = `obj_${Math.random().toString(36).substr(2, 9)}`;
           const isAnimal = type.startsWith('animal');
           const objectData: any = {
             type,
             position: { x: Math.random() * 2000, y: Math.random() * 2000 },
             resources: 10
           };
           
           if (isAnimal) {
             objectData.health = 50;
             objectData.behavior = 'wander';
           }

           batch.push(setDoc(doc(objectsRef, id), objectData));
        }
        await Promise.all(batch);
      }

      // Sync World State (Weather & Disasters)
      const stateRef = doc(db, 'sessions', sessionId, 'state', 'global');
      const weatherTypes: WeatherType[] = ['sunny', 'rainy', 'stormy', 'foggy', 'snowy'];
      const interval = setInterval(async () => {
        const randomWeather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        const isDisaster = Math.random() > 0.95;
        await setDoc(stateRef, {
          weather: randomWeather,
          timeOfDay: (Date.now() / 1000) % 24,
          disasterIntensity: isDisaster ? Math.random() : 0,
          dayCount: Math.floor(Date.now() / (1000 * 60 * 60 * 24))
        }, { merge: true });
      }, 60000); // Change weather every minute

      return () => clearInterval(interval);
    };
    
    const timeout = setTimeout(generateWorld, 2000);
    return () => clearTimeout(timeout);
  }, [isReady, sessionId, worldObjects]);

  // Animal Movement Logic (Local Simulation sync)
  useEffect(() => {
    if (!isReady) return;
    const interval = setInterval(async () => {
      const animals = Object.values(worldObjects).filter((o: any) => o.type.startsWith('animal')) as WorldObject[];
      if (animals.length === 0) return;
      
      // Move one animal per tick to reduce write load
      const luckyIndex = Math.floor(Math.random() * animals.length);
      const animal = animals[luckyIndex];
      const objRef = doc(db, 'sessions', sessionId, 'world_objects', animal.id);
      
      const dx = (Math.random() - 0.5) * 50;
      const dy = (Math.random() - 0.5) * 50;
      
      try {
        await updateDoc(objRef, {
          position: { 
            x: Math.max(0, Math.min(2000, animal.position.x + dx)), 
            y: Math.max(0, Math.min(2000, animal.position.y + dy)) 
          }
        });
      } catch (err) {
        // Silently fail for background movement to avoid spamming errors
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isReady, sessionId, worldObjects]);

  const updatePosition = useCallback(async (pos: Vector2, rotation: number) => {
    if (!isReady) return;
    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    try {
      await updateDoc(playerRef, {
        position: { ...pos, rotation },
        lastUpdate: Date.now()
      });
    } catch (err) {
      // Use standard error handling for explicit position updates
      handleFirestoreError(err, 'update', playerRef.path);
    }
  }, [isReady, sessionId, userId]);

  const updateStats = useCallback(async (stats: Partial<PlayerData['stats']>) => {
    if (!isReady || !localPlayer) return;
    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    try {
      await updateDoc(playerRef, {
        stats: { ...localPlayer.stats, ...stats }
      });
    } catch (err) {
      handleFirestoreError(err, 'update', playerRef.path);
    }
  }, [isReady, localPlayer, sessionId, userId]);

  const gainXP = useCallback(async (amount: number, path: keyof SkillTree) => {
    if (!isReady || !localPlayer) return;
    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    const newXP = localPlayer.stats.xp + amount;
    const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;
    const newSkills = { ...localPlayer.skills };
    newSkills[path] += amount / 500; // Slow progression

    try {
      await updateDoc(playerRef, {
        "stats.xp": newXP,
        "stats.level": newLevel,
        skills: newSkills
      });
    } catch (err) {
      handleFirestoreError(err, 'update', playerRef.path);
    }
  }, [isReady, localPlayer, sessionId, userId]);

  const addToInventory = useCallback(async (itemId: string, count: number) => {
    if (!isReady || !localPlayer) return;
    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    const newInventory = [...localPlayer.inventory];
    const existing = newInventory.find(i => i.id === itemId);
    if (existing) {
      existing.count += count;
    } else {
      newInventory.push({ id: itemId, count });
    }
    
    try {
      await updateDoc(playerRef, { inventory: newInventory });
      // Gain crafting/survival xp based on collecting
      gainXP(10, 'survival');
    } catch (err) {
      handleFirestoreError(err, 'update', playerRef.path);
    }
  }, [isReady, localPlayer, sessionId, userId, gainXP]);

  const craftItem = useCallback(async (recipeId: string) => {
    if (!isReady || !localPlayer) return;
    const recipe = RECIPES.find(r => r.id === recipeId);
    if (!recipe) return;

    // Check ingredients
    const newInventory = JSON.parse(JSON.stringify(localPlayer.inventory)) as InventoryItem[];
    for (const [id, count] of Object.entries(recipe.ingredients)) {
      const invItem = newInventory.find(i => i.id === id);
      if (!invItem || invItem.count < count) return;
    }

    // Consume ingredients
    for (const [id, count] of Object.entries(recipe.ingredients)) {
      const invItem = newInventory.find(i => i.id === id)!;
      invItem.count -= count;
    }

    // Remove empty stacks
    const finalInventory = newInventory.filter(i => i.count > 0);

    // Add result
    const existing = finalInventory.find(i => i.id === recipe.output);
    if (existing) {
      existing.count += recipe.outputCount;
    } else {
      finalInventory.push({ id: recipe.output, count: recipe.outputCount });
    }

    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    try {
      await updateDoc(playerRef, { inventory: finalInventory });
      gainXP(50, 'crafting');
    } catch (err) {
      handleFirestoreError(err, 'update', playerRef.path);
    }
  }, [isReady, localPlayer, sessionId, userId, gainXP]);

  const interactWithObject = useCallback(async (objectId: string) => {
    if (!isReady || !localPlayer || !worldObjects[objectId]) return;
    const obj = worldObjects[objectId];
    const playerRef = doc(db, 'sessions', sessionId, 'players', userId);
    const objRef = doc(db, 'sessions', sessionId, 'world_objects', objectId);

    // Interaction distances and logic
    const dist = Math.sqrt(
      Math.pow(localPlayer.position.x - obj.position.x, 2) + 
      Math.pow(localPlayer.position.y - obj.position.y, 2)
    );

    if (dist > 100) return; // Must be close

    // Interaction results
    try {
      if (obj.type === 'berry') {
        await addToInventory('berry', 1);
      } else if (obj.type === 'tree') {
        await addToInventory('branch', 1);
      } else if (obj.type === 'stone') {
        await addToInventory('stone', 1);
      } else if (obj.type === 'animal_passive') {
        await addToInventory('meat_raw', 1);
        await addToInventory('leather', 1);
      } else if (obj.type === 'animal_aggressive') {
        const hasWeapon = localPlayer.inventory.some(i => i.id === 'spear_stone');
        if (!hasWeapon) {
          await updateStats({ health: Math.max(0, localPlayer.stats.health - 20) });
          return; // Don't remove if player failed to kill
        } else {
          await addToInventory('meat_raw', 2);
          await addToInventory('leather', 2);
        }
      }

      // Remove object after harvest (optional: could just reduce resources)
      await deleteDoc(objRef);
      gainXP(20, 'exploration');
    } catch (err) {
      handleFirestoreError(err, 'write', objRef.path);
    }
  }, [isReady, localPlayer, worldObjects, sessionId, userId, addToInventory, updateStats, gainXP]);

  return {
    players,
    worldObjects,
    structures,
    worldState,
    localPlayer,
    isReady,
    updatePosition,
    updateStats,
    addToInventory,
    craftItem,
    gainXP,
    interactWithObject
  };
}
