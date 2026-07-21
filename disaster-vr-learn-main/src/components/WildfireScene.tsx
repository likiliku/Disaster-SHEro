import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text, Sphere, Cylinder } from "@react-three/drei";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, Flame, Wind } from "lucide-react";
import { Human } from "./Human";
import { SafeZone } from "./SafeZone";
import { SafeIndicator } from "./SafeIndicator";
import { FireParticles } from "./FireParticles";
import { useScore } from "@/components/ScoreContext";

const ForestTree = ({ position, burning }: { position: [number, number, number], burning: boolean }) => {
  return (
    <group position={position}>
      <Cylinder args={[0.2, 0.2, 2]} position={[0, 1, 0]}>
        <meshStandardMaterial color={burning ? "#2d1810" : "#654321"} />
      </Cylinder>
      <Sphere args={[0.8]} position={[0, 2.5, 0]}>
        <meshStandardMaterial color={burning ? "#ff4500" : "#228B22"} emissive={burning ? "#ff4500" : "#000000"} emissiveIntensity={burning ? 0.8 : 0} />
      </Sphere>
      {burning && (
        <>
          <Sphere args={[0.3]} position={[0, 3.5, 0]}>
            <meshBasicMaterial color="#ff6b00" transparent opacity={0.8} />
          </Sphere>
          <Sphere args={[0.2]} position={[0, 4, 0]}>
            <meshBasicMaterial color="#ff8800" transparent opacity={0.6} />
          </Sphere>
        </>
      )}
    </group>
  );
};

export const WildfireScene = ({ onBack }: { onBack: () => void }) => {
  const { addScoreActive, markScenarioComplete } = useScore();
  const [fireSpread, setFireSpread] = useState(0);
  const [showSafety, setShowSafety] = useState(false);
  const [humanPosition, setHumanPosition] = useState<[number, number, number]>([0, 0, 6]);
  const [inSafeZone, setInSafeZone] = useState(false);
  const [level, setLevel] = useState<1|2|3>(1);
  const [carryingBucket, setCarryingBucket] = useState(false);
  const [carryingExtinguisher, setCarryingExtinguisher] = useState(false);
  const [buckets, setBuckets] = useState<Array<{pos: [number, number, number], available: boolean}>>([
    { pos: [-6, 0, 2], available: true },
    { pos: [6, 0, 2], available: true },
  ]);
  const [extinguishers, setExtinguishers] = useState<Array<{pos: [number, number, number], available: boolean}>>([
    { pos: [-4, 0, 5], available: true },
    { pos: [4, 0, 5], available: true },
  ]);
  const [gameMessage, setGameMessage] = useState("Find a safe zone before the fire spreads! Or pick up an extinguisher to help fight the fire.");
  const [timeRemaining, setTimeRemaining] = useState(180); // 3 minutes
  const [scenarioStarted, setScenarioStarted] = useState(false);
  const [ignitionSize, setIgnitionSize] = useState<'small'|'medium'|'large'>('medium');

  const safetyTips = [
    "Create defensible space around your home by clearing vegetation",
    "Have multiple evacuation routes planned",
    "Keep emergency supplies and important documents ready",
    "Stay informed through official emergency channels",
    "Never try to outrun a wildfire - evacuate early"
  ];

  const treePositions: [number, number, number][] = [
    [-5, 0, -4], [-3, 0, -4], [-1, 0, -4], [1, 0, -4], [3, 0, -4], [5, 0, -4],
    [-5, 0, -2], [-3, 0, -2], [-1, 0, -2], [1, 0, -2], [3, 0, -2], [5, 0, -2],
    [-5, 0, 0], [-3, 0, 0], [3, 0, 0], [5, 0, 0],
  ];

  const safeZones: Array<{pos: [number, number, number], type: "water" | "cleared" | "rock"}> = [
    { pos: [-7, 0, 2], type: "water" },
    { pos: [0, 0, 0], type: "cleared" },
    { pos: [7, 0, 2], type: "rock" },
  ];

  // Check if human is in a safe zone
  const checkSafeZone = (pos: [number, number, number]) => {
    return safeZones.some(zone => {
      const distance = Math.sqrt(
        Math.pow(pos[0] - zone.pos[0], 2) + 
        Math.pow(pos[2] - zone.pos[2], 2)
      );
      return distance < 2.3;
    });
  };

  // Countdown timer for wildfire scenario
  useEffect(() => {
    if (!scenarioStarted) return;

    let interval: NodeJS.Timeout;
    interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setScenarioStarted(false);
          clearInterval(interval);
          setGameMessage("All activities completed! Check the scoreboard.");
          try { markScenarioComplete('wildfire'); } catch (e) {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [scenarioStarted]);

  // Check if all fires are extinguished - if so, end scenario early
  useEffect(() => {
    if (!scenarioStarted || fireSpread === 0) return;
    
    if (fireSpread > 0 && fireSpread !== 0) {
      // Wait for when fireSpread becomes 0
      return;
    }
  }, [fireSpread, scenarioStarted]);

  // Separate effect specifically to detect when fires are all out
  useEffect(() => {
    if (!scenarioStarted) return;

    if (fireSpread === 0 && scenarioStarted) {
      setScenarioStarted(false);
      setGameMessage("🎉 Task Completed! All fires extinguished! +50 bonus points");
      try { addScoreActive(50); } catch (e) {}
      try { markScenarioComplete('wildfire'); } catch (e) {}
    }
  }, [fireSpread, scenarioStarted]);

  // Auto-spread fire every 25 seconds during scenario
  useEffect(() => {
    if (!scenarioStarted || timeRemaining <= 0) return;

    const fireInterval = setInterval(() => {
      setFireSpread((prev) => {
        const increment = level === 1 ? 3 : level === 2 ? 4 : 5;
        const newSpread = Math.min(prev + increment, treePositions.length);
        if (newSpread === treePositions.length) {
          setGameMessage("⚠️ CRITICAL! All trees are burning! Evacuate NOW!");
        } else if (newSpread > 12) {
          setGameMessage("⚠️ SEVERE! Fire spreading rapidly! Evacuate or fight it!");
        } else if (newSpread > 8) {
          setGameMessage("⚠️ WARNING! Fire is spreading! Find safety or use extinguisher!");
        }
        return newSpread;
      });
    }, 25000); // Every 25 seconds

    return () => clearInterval(fireInterval);
  }, [scenarioStarted, timeRemaining, level, treePositions.length]);

  const startWildfireScenario = () => {
    setTimeRemaining(180);
    // Ignite initial fire immediately when scenario starts
    const levelBase = level === 1 ? 3 : level === 2 ? 4 : 5;
    const ignitionBase = ignitionSize === 'small' ? 1 : ignitionSize === 'medium' ? 3 : 5;
    const initial = Math.min(levelBase, ignitionBase);
    setFireSpread(Math.min(initial, treePositions.length));
    setScenarioStarted(true);
    setGameMessage("Wildfire scenario started! Fire ignited and will spread every 25 seconds. Evacuate or help fight the fire!");
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const moveSpeed = 0.5;
      let newPos: [number, number, number] = [...humanPosition];
      const key = e.key.toLowerCase();

      // Interaction: pick/drop bucket (E) and throw water (F)
      if (key === 'e') {
        // If carrying bucket, drop it
        if (carryingBucket) {
          setBuckets(prev => {
            const copy = prev.slice();
            copy.push({ pos: [newPos[0], 0, newPos[2]], available: true });
            return copy;
          });
          setCarryingBucket(false);
          setGameMessage('You dropped the bucket.');
          return;
        }

        // If carrying extinguisher, drop it
        if (carryingExtinguisher) {
          setExtinguishers(prev => {
            const copy = prev.slice();
            copy.push({ pos: [newPos[0], 0, newPos[2]], available: true });
            return copy;
          });
          setCarryingExtinguisher(false);
          setGameMessage('You dropped the extinguisher.');
          return;
        }

        // Try to pick up a nearby bucket
        for (let i = 0; i < buckets.length; i++) {
          const b = buckets[i];
          const dist = Math.sqrt(Math.pow(newPos[0] - b.pos[0], 2) + Math.pow(newPos[2] - b.pos[2], 2));
          if (dist < 1.8 && b.available) {
            setCarryingBucket(true);
            setBuckets(prev => prev.map((bb, idx) => idx === i ? { ...bb, available: false } : bb));
            setGameMessage('You picked up a bucket. Press F to throw water at nearby fire!');
            return;
          }
        }

        // Try to pick up a nearby extinguisher
        for (let i = 0; i < extinguishers.length; i++) {
          const ex = extinguishers[i];
          const dist = Math.sqrt(Math.pow(newPos[0] - ex.pos[0], 2) + Math.pow(newPos[2] - ex.pos[2], 2));
          if (dist < 1.8 && ex.available) {
            setCarryingExtinguisher(true);
            setExtinguishers(prev => prev.map((ee, idx) => idx === i ? { ...ee, available: false } : ee));
            setGameMessage('You picked up a fire extinguisher! Press F to use it on nearby fires. Much more effective than a bucket!');
            return;
          }
        }
      }

      if (key === 'f') {
        if (carryingExtinguisher && fireSpread > 0) {
          // extinguisher is much more powerful - can put out multiple fires
          const treesExtinguished = Math.min(3, fireSpread);
          setFireSpread(prev => Math.max(0, prev - treesExtinguished));
          setGameMessage(`🔥💨 You used the extinguisher and put out ${treesExtinguished} fires!`);
          try { addScoreActive(15); } catch (e) {}
          setCarryingExtinguisher(false);
          return;
        } else if (carryingBucket && fireSpread > 0) {
          // attempt to extinguish a nearby burning tree with bucket
          let extinguished = false;
          for (let i = fireSpread - 1; i >= 0; i--) {
            const pos = treePositions[i];
            const dist = Math.sqrt(Math.pow(newPos[0] - pos[0], 2) + Math.pow(newPos[2] - pos[2], 2));
            if (dist < 3) {
              setFireSpread(prev => Math.max(0, prev - 1));
              setGameMessage('You doused part of the fire with your bucket!');
              extinguished = true;
              try { addScoreActive(5); } catch (e) {}
              break;
            }
          }
          if (!extinguished) {
            setGameMessage('No nearby burning trees to douse. Move closer to the flames.');
          }
          setCarryingBucket(false);
          return;
        } else {
          setGameMessage('You need a bucket or extinguisher (press E) to fight the fire.');
        }
      }
      
      switch(key) {
        case 'arrowup':
        case 'w':
          newPos[2] -= moveSpeed;
          break;
        case 'arrowdown':
        case 's':
          newPos[2] += moveSpeed;
          break;
        case 'arrowleft':
        case 'a':
          newPos[0] -= moveSpeed;
          break;
        case 'arrowright':
        case 'd':
          newPos[0] += moveSpeed;
          break;
      }
      
  // Limit movement area
      newPos[0] = Math.max(-9, Math.min(9, newPos[0]));
      newPos[2] = Math.max(-6, Math.min(8, newPos[2]));
      
  setHumanPosition(newPos);
      
      // Check if in safe zone
      const safe = checkSafeZone(newPos);
      // If user just entered a safe zone during a dangerous fire, award points
      if (safe && fireSpread > 5 && !inSafeZone) {
        try { addScoreActive(10); } catch (e) { /* ignore if context missing */ }
      }
      setInSafeZone(safe);
      
      if (safe && fireSpread > 5) {
        setGameMessage("✅ You're safe! You found a fire-safe zone!");
      } else if (!safe && fireSpread > 5) {
        setGameMessage("⚠️ DANGER! Fire is spreading! Find a safe zone NOW!");
      } else if (safe) {
        setGameMessage("Good position! Stay here when fire starts.");
      } else {
        setGameMessage("Find a safe zone (water, cleared area, or rocks)!");
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [humanPosition, fireSpread, carryingBucket, carryingExtinguisher, buckets, extinguishers, inSafeZone, treePositions]);

  return (
    <div className="relative w-full h-screen bg-background">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Button onClick={onBack} variant="secondary" size="lg">
          <Home className="mr-2 h-5 w-5" /> Back to Menu
        </Button>
        <Button 
          onClick={startWildfireScenario}
          variant="default"
          size="lg"
          className="bg-secondary hover:bg-secondary/90"
          disabled={scenarioStarted}
        >
          <Flame className="mr-2 h-5 w-5" /> Start Scenario (3 min)
        </Button>
        {!scenarioStarted && (
          <Button 
            onClick={() => {
              const delta = level === 1 ? 4 : level === 2 ? 6 : 8;
              setFireSpread(prev => Math.min(prev + delta, treePositions.length));
            }}
            variant="outline"
            size="lg"
          >
            <Flame className="mr-2 h-5 w-5" /> Manual Fire Spread
          </Button>
        )}
        <div className="flex items-center gap-2 ml-2">
          <div className="flex items-center gap-1">
            <span className="text-sm mr-1">Ignition:</span>
            <Button size="sm" variant={ignitionSize === 'small' ? 'default' : 'outline'} onClick={() => setIgnitionSize('small')}>Small</Button>
            <Button size="sm" variant={ignitionSize === 'medium' ? 'default' : 'outline'} onClick={() => setIgnitionSize('medium')}>Medium</Button>
            <Button size="sm" variant={ignitionSize === 'large' ? 'default' : 'outline'} onClick={() => setIgnitionSize('large')}>Large</Button>
          </div>
          <div className="flex items-center gap-1 ml-2">
            <span className="text-sm mr-1">Level:</span>
            <Button size="sm" variant={level === 1 ? 'default' : 'outline'} onClick={() => setLevel(1)}>1</Button>
            <Button size="sm" variant={level === 2 ? 'default' : 'outline'} onClick={() => setLevel(2)}>2</Button>
            <Button size="sm" variant={level === 3 ? 'default' : 'outline'} onClick={() => setLevel(3)}>3</Button>
          </div>
        </div>
        {!scenarioStarted && (
          <Button 
            onClick={() => setFireSpread(0)}
            variant="outline"
            size="lg"
          >
            <Wind className="mr-2 h-5 w-5" /> Reset Forest
          </Button>
        )}
        <Button 
          onClick={() => setShowSafety(!showSafety)}
          variant="outline"
          size="lg"
        >
          Safety Tips
        </Button>
      </div>

      {showSafety && (
        <Card className="absolute top-24 left-4 z-10 p-6 max-w-md bg-card/95 backdrop-blur-md border-2 border-secondary">
          <h3 className="text-xl font-bold mb-3 text-foreground">Wildfire Safety</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {safetyTips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-secondary">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="absolute bottom-4 left-4 right-4 z-10 p-6 bg-card/95 backdrop-blur-md border-2 border-secondary">
        <h3 className="text-lg font-bold mb-2 text-foreground">Wildfire Survival Challenge</h3>
        <p className={`text-base mb-2 font-semibold ${!inSafeZone && fireSpread > 5 ? 'text-red-500' : inSafeZone && fireSpread > 5 ? 'text-green-500' : 'text-foreground'}`}>
          {gameMessage}
        </p>
        <div className="flex gap-4 text-sm text-muted-foreground mb-3 flex-wrap">
          <span>⌨️ WASD/Arrows: Move</span>
          <span>Trees Burning: {fireSpread}/{treePositions.length}</span>
          <span>{inSafeZone ? "✅ In Safe Zone" : "❌ Not Safe"}</span>
          <span>{carryingBucket ? '🪣 Carrying bucket (F to use, E to drop)' : carryingExtinguisher ? '🧯 Carrying extinguisher (F to use, E to drop)' : 'Press E near bucket or extinguisher'}</span>
        </div>
        {scenarioStarted && (
          <div className="flex gap-4 text-sm font-bold">
            <span className="text-red-500">⏱️ Time: {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}</span>
            <span className="text-orange-500">🔥 Fire spreading every 25 seconds</span>
          </div>
        )}
      </Card>

      <Canvas shadows className="w-full h-full">
        <PerspectiveCamera makeDefault position={[12, 10, 12]} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
        />
        
        <ambientLight intensity={0.4} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1} 
          castShadow
        />
        {fireSpread > 0 && (
          <pointLight 
            position={[0, 3, 0]} 
            color="#ff4500" 
            intensity={fireSpread / 5}
            distance={20}
          />
        )}
        
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[25, 25]} />
          <meshStandardMaterial color="#6B8E23" />
        </mesh>
        
        {/* Safe zones + indicators */}
        {safeZones.map((zone, idx) => (
          <group key={idx}>
            <SafeZone position={zone.pos} type={zone.type} />
            <SafeIndicator position={zone.pos} label={zone.type === 'water' ? 'Water Safe' : zone.type === 'cleared' ? 'Cleared Safe' : 'Rock Safe'} />
          </group>
        ))}
        
        {/* Human character */}
        <Human position={humanPosition} carryingItem={carryingBucket ? 'bucket' : carryingExtinguisher ? 'extinguisher' : null} />

        {/* Buckets in the scene */}
        {buckets.map((b, i) => b.available && (
          <group key={`bucket-${i}`} position={b.pos}>
            <Cylinder args={[0.25, 0.25, 0.4]} position={[0, 0.2, 0]}>
              <meshStandardMaterial color="#3b82f6" />
            </Cylinder>
          </group>
        ))}

        {/* Extinguishers in the scene */}
        {extinguishers.map((ex, i) => ex.available && (
          <group key={`extinguisher-${i}`} position={ex.pos}>
            <Cylinder args={[0.15, 0.15, 0.6]} position={[0, 0.3, 0]}>
              <meshStandardMaterial color="#ef4444" />
            </Cylinder>
            <Sphere args={[0.12]} position={[0, 0.65, 0]}>
              <meshStandardMaterial color="#fbbf24" />
            </Sphere>
          </group>
        ))}

        {/* If carrying a bucket, render it near the human */}
        {carryingBucket && (
          <group position={[humanPosition[0] + 0.45, 0.6, humanPosition[2]]}>
            <Cylinder args={[0.18, 0.18, 0.36]} position={[0, 0, 0]}>
              <meshStandardMaterial color="#3b82f6" />
            </Cylinder>
          </group>
        )}

        {/* If carrying an extinguisher, render it near the human */}
        {carryingExtinguisher && (
          <group position={[humanPosition[0] + 0.45, 0.7, humanPosition[2]]}>
            <Cylinder args={[0.12, 0.12, 0.5]} position={[0, 0, 0]}>
              <meshStandardMaterial color="#ef4444" />
            </Cylinder>
            <Sphere args={[0.1]} position={[0, 0.55, 0]}>
              <meshStandardMaterial color="#fbbf24" />
            </Sphere>
          </group>
        )}
        
        {/* Particle fire effects for burning trees */}
        {treePositions.map((pos, idx) => (
          idx < fireSpread && (
            <FireParticles 
              key={`fire-${idx}`}
              count={30}
              spread={1.2}
              intensity={0.8}
              position={[pos[0], pos[1] + 2.8, pos[2]]}
            />
          )
        ))}
        
        {treePositions.map((pos, index) => (
          <ForestTree 
            key={index} 
            position={pos} 
            burning={index < fireSpread}
          />
        ))}

        <Text
          position={[0, 7, -8]}
          fontSize={0.8}
          color="#ff6b00"
          anchorX="center"
          anchorY="middle"
        >
          Wildfire Prevention & Response
        </Text>
      </Canvas>
    </div>
  );
};