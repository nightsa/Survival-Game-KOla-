import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as PIXI from 'pixi.js';
import { Stage, Container, Sprite, Graphics, Text } from '@pixi/react';
import { useGame } from '../../GameContext';
import { Vector2, WorldObjectType, PlayerData, WorldObject, Structure } from '../../types';
import { TRANSLATIONS } from '../../constants';
import { Thermometer } from 'lucide-react';

interface GameStageProps {
  lang: 'th' | 'en';
  joystickVector?: { x: number; y: number };
}

export const GameStage: React.FC<GameStageProps> = ({ lang, joystickVector }) => {
  const {
    players,
    worldObjects,
    structures,
    worldState,
    localPlayer,
    userId,
    updatePosition,
    updateStats,
    addToInventory,
    interactWithObject
  } = useGame();

  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [cameraPos, setCameraPos] = useState<Vector2>({ x: 0, y: 0 });
  const keysPressed = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
      keysPressed.current[e.key] = true; 
      if (e.key === ' ' || e.key === 'e') {
        handleInteractLocal();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [localPlayer, worldObjects]);

  const handleInteractLocal = () => {
    if (!localPlayer) return;
    // Find closest object
    let closestId: string | null = null;
    let minDist = 100;

    Object.values(worldObjects).forEach((obj: any) => {
      const dist = Math.sqrt(
        Math.pow(localPlayer.position.x - obj.position.x, 2) + 
        Math.pow(localPlayer.position.y - obj.position.y, 2)
      );
      if (dist < minDist) {
        minDist = dist;
        closestId = obj.id;
      }
    });

    if (closestId) {
      interactWithObject(closestId);
    }
  };

  // Movement loop
  useEffect(() => {
    if (!localPlayer) return;

    let lastTime = Date.now();
    const loop = () => {
      const now = Date.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      let dx = joystickVector?.x || 0;
      let dy = joystickVector?.y || 0;
      const speed = 250; // pixels per second

      if (keysPressed.current['w'] || keysPressed.current['ArrowUp']) dy -= 1;
      if (keysPressed.current['s'] || keysPressed.current['ArrowDown']) dy += 1;
      if (keysPressed.current['a'] || keysPressed.current['ArrowLeft']) dx -= 1;
      if (keysPressed.current['d'] || keysPressed.current['ArrowRight']) dx += 1;

      if (dx !== 0 || dy !== 0) {
        // Normalize
        const length = Math.sqrt(dx * dx + dy * dy);
        dx /= length;
        dy /= length;

        const newPos = {
          x: localPlayer.position.x + dx * speed * dt,
          y: localPlayer.position.y + dy * speed * dt
        };
        
        const rotation = Math.atan2(dy, dx);
        
        // Boundaries (roughly)
        newPos.x = Math.max(0, Math.min(2000, newPos.x));
        newPos.y = Math.max(0, Math.min(2000, newPos.y));

        updatePosition(newPos, rotation);

        // Survival drain
        if (now % 100 < 20) { // Every ~100ms
           updateStats({
             hunger: Math.max(0, localPlayer.stats.hunger - 0.005),
             thirst: Math.max(0, localPlayer.stats.thirst - 0.008),
             energy: Math.max(0, localPlayer.stats.energy - 0.002)
           });
        }
      }

      requestAnimationFrame(loop);
    };

    const frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [localPlayer, updatePosition, updateStats]);

  // Center camera on local player
  useEffect(() => {
    if (localPlayer) {
      setCameraPos({
        x: dimensions.width / 2 - localPlayer.position.x,
        y: dimensions.height / 2 - localPlayer.position.y,
      });
    }
  }, [localPlayer?.position.x, localPlayer?.position.y, dimensions]);

  const atmosphere = useMemo(() => {
    switch (worldState.weather) {
      case 'sunny': return 0x1a2e1a;
      case 'rainy': return 0x1a1e1a;
      case 'stormy': return 0x0c0d0c;
      case 'foggy': return 0x2d3436;
      case 'snowy': return 0x3d4e4e;
      default: return 0x1a2e1a;
    }
  }, [worldState.weather]);

  if (!localPlayer) return null;

  return (
    <div className="w-full h-full cursor-crosshair">
      <Stage 
        width={dimensions.width} 
        height={dimensions.height} 
        options={{ backgroundColor: atmosphere, antialias: true }}
      >
        <Container x={cameraPos.x} y={cameraPos.y}>
          {/* Ground Grid */}
          <Graphics 
            draw={g => {
              g.clear();
              g.lineStyle(1, 0x223322, 0.5);
              for (let i = 0; i <= 2000; i += 100) {
                g.moveTo(i, 0); g.lineTo(i, 2000);
                g.moveTo(0, i); g.lineTo(2000, i);
              }
            }}
          />

          {/* World Objects */}
          {Object.values(worldObjects).map((obj: WorldObject) => (
            <WorldEntity key={obj.id} data={obj} onInteract={() => interactWithObject(obj.id)} />
          ))}

          {/* Structures */}
          {Object.values(structures).map((struct: Structure) => (
            <StructureEntity key={struct.id} data={struct} />
          ))}

          {/* Other Players */}
          {Object.values(players).map((p: PlayerData) => (
            p.uid !== userId && <PlayerCharacter key={p.uid} data={p} isLocal={false} />
          ))}

          {/* Local Player */}
          <PlayerCharacter data={localPlayer} isLocal={true} />
        </Container>
      </Stage>
      
      {/* Atmosphere Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none transition-colors duration-1000"
        style={{ 
          backgroundColor: worldState.weather === 'stormy' ? 'rgba(0,0,0,0.5)' : 'transparent',
          boxShadow: worldState.weather === 'foggy' ? 'inset 0 0 300px rgba(255,255,255,0.1)' : 'none'
        }}
      />
      
      {/* Interaction Hint */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="w-4 h-4 border-2 border-white/20 rounded-full" />
      </div>
    </div>
  );
};

const PlayerCharacter = ({ data, isLocal }: { data: any, isLocal: boolean, key?: any }) => {
  return (
    <Container x={data.position.x} y={data.position.y}>
      <Graphics 
        draw={g => {
          g.clear();
          g.lineStyle(2, isLocal ? 0x10b981 : 0xffffff, 1);
          g.beginFill(isLocal ? 0x065f46 : 0x374151, 0.8);
          g.drawCircle(0, 0, 15);
          g.endFill();
          // Direction indicator
          g.lineStyle(2, 0xffffff, 0.8);
          g.moveTo(0, 0);
          g.lineTo(Math.cos(data.position.rotation) * 20, Math.sin(data.position.rotation) * 20);
        }}
      />
      <Text 
        text={data.name} 
        x={0} y={-30} 
        anchor={0.5} 
        style={new PIXI.TextStyle({ 
          fill: 0xffffff, 
          fontSize: 12, 
          fontWeight: 'bold',
          dropShadow: true,
          dropShadowBlur: 2,
          dropShadowDistance: 1
        })} 
      />
    </Container>
  );
};

const WorldEntity = ({ data, onInteract }: { data: any, onInteract: () => void, key?: any }) => {
  const color = useMemo(() => {
    switch (data.type) {
      case 'tree': return 0x064e3b;
      case 'rock': return 0x4b5563;
      case 'bush': return 0x065f46;
      case 'berry': return 0xbe123c;
      case 'stone': return 0x6b7280;
      case 'animal_passive': return 0xd97706;
      case 'animal_aggressive': return 0x991b1b;
      case 'branch': return 0x78350f;
      default: return 0xffffff;
    }
  }, [data.type]);

  const size = data.type === 'tree' ? 30 : 10;

  return (
    <Container 
      x={data.position.x} y={data.position.y} 
      interactive={true} 
      pointerdown={onInteract}
      cursor="pointer"
    >
      <Graphics 
        draw={g => {
          g.clear();
          if (data.type === 'tree') {
             // Trunk
             g.beginFill(0x451a03);
             g.drawRect(-5, 0, 10, 15);
             g.endFill();
             // Foliage
             g.beginFill(color, 0.9);
             g.drawCircle(0, -15, 25);
             g.drawCircle(-15, 0, 20);
             g.drawCircle(15, 0, 20);
             g.endFill();
          } else if (data.type === 'rock') {
             g.beginFill(color, 1);
             g.drawPolygon([-20, 5, -10, -15, 15, -10, 20, 10, 0, 15]);
             g.endFill();
             g.beginFill(0x374151);
             g.drawPolygon([-10, 0, 0, -10, 10, 0]);
             g.endFill();
          } else if (data.type === 'animal_passive') {
             // Simple deer-like shape
             g.beginFill(color);
             g.drawEllipse(0, 0, 15, 10); // Body
             g.drawCircle(12, -8, 6); // Head
             g.endFill();
             // Legs
             g.lineStyle(2, color);
             g.moveTo(-8, 5); g.lineTo(-8, 12);
             g.moveTo(8, 5); g.lineTo(8, 12);
          } else if (data.type === 'animal_aggressive') {
             // Simple wolf/boar style
             g.beginFill(color);
             g.drawRect(-12, -8, 24, 16);
             g.endFill();
             // Head
             g.beginFill(0x450a0a);
             g.drawRect(10, -10, 10, 10);
             g.endFill();
             // Eyes
             g.beginFill(0xfff000);
             g.drawCircle(15, -6, 1.5);
             g.endFill();
          } else if (data.type === 'berry') {
             g.beginFill(0x065f46);
             g.drawCircle(0, 0, 12);
             g.endFill();
             g.beginFill(color);
             g.drawCircle(-4, -2, 3);
             g.drawCircle(4, -2, 3);
             g.drawCircle(0, 4, 3);
             g.endFill();
          } else {
             g.beginFill(color, 0.9);
             g.drawCircle(0, 0, size);
             g.endFill();
          }
        }}
      />
    </Container>
  );
};

const StructureEntity = ({ data }: { data: any, key?: any }) => {
  return (
    <Container x={data.position.x} y={data.position.y}>
       <Graphics 
        draw={g => {
          g.clear();
          g.beginFill(0x78350f, 0.8);
          g.drawRect(-20, -20, 40, 40);
          g.endFill();
        }}
      />
      <Text text={data.type === 'campfire' ? '🔥' : '🏠'} anchor={0.5} style={{ fontSize: 16 }} />
    </Container>
  );
};
