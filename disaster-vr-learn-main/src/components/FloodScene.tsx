import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text, Box, Sphere } from "@react-three/drei";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, Droplets, Info } from "lucide-react";
import { Human } from "./Human";
import { Platform } from "./Platform";
import { Boat } from "./Boat";
import { Ladder } from "./Ladder";
import { SafeIndicator } from "./SafeIndicator";
import { useScore } from "@/components/ScoreContext";

const WaterLevel = ({ level }: { level: number }) => {
  return (
    <mesh position={[0, level, 0]}>
      <boxGeometry args={[20, 0.5, 20]} />
      <meshStandardMaterial 
        color="#3b82f6" 
        transparent 
        opacity={0.6}
        roughness={0.1}
      />
    </mesh>
  );
};

const Building = ({ position, height }: { position: [number, number, number], height: number }) => {
  return (
    <Box
      args={[1.5, height, 1.5]}
      position={[position[0], height / 2, position[2]]}
      castShadow
    >
      <meshStandardMaterial color="#94a3b8" roughness={0.7} />
    </Box>
  );
};

const Tree = ({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position}>
      <Box args={[0.3, 2, 0.3]} position={[0, 1, 0]}>
        <meshStandardMaterial color="#8B4513" />
      </Box>
      <Sphere args={[0.8]} position={[0, 2.5, 0]}>
        <meshStandardMaterial color="#228B22" />
      </Sphere>
    </group>
  );
};

export const FloodScene = ({ onBack }: { onBack: () => void }) => {
  const { addScoreActive, markScenarioComplete } = useScore();
  const [waterLevel, setWaterLevel] = useState(0);
  const [level, setLevel] = useState<1|2|3>(1);
  const [electricityOn, setElectricityOn] = useState(true);
  const [showInfo, setShowInfo] = useState(false);
  const [humanPosition, setHumanPosition] = useState<[number, number, number]>([0, 0, 8]);
  const [humanHeight, setHumanHeight] = useState(0);
  const [boardedBoat, setBoardedBoat] = useState<number | null>(null);
  const [boats, setBoats] = useState<Array<{pos: [number, number, number]}>>([
    { pos: [-6, 0.2, 6] },
    { pos: [0, 0.2, 7] },
    { pos: [6, 0.2, 6] },
  ]);
  const [ladders] = useState<Array<{pos: [number, number, number], top: number}>>([
    { pos: [-3, 0, 0], top: 2.5 },
    { pos: [3, 0, 0], top: 2.5 },
    { pos: [0, 0, -3], top: 4.5 },
  ]);
  const [isSafe, setIsSafe] = useState(true);
  const [gameMessage, setGameMessage] = useState("Move to higher platforms as water rises!");
  const [guiding, setGuiding] = useState(false);
  const [targetPlatformIndex, setTargetPlatformIndex] = useState<number | null>(null);
  const [climbing, setClimbing] = useState(false);
  const [climbTarget, setClimbTarget] = useState<[number, number, number] | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(180); // 3 minutes
  const [scenarioStarted, setScenarioStarted] = useState(false);

  const guideToNextPlatform = () => {
    const next = platformPositions.filter(p => p.height > humanHeight).sort((a,b) => a.height - b.height)[0];
    if (next) {
      const idx = platformPositions.findIndex(p => p.pos[0] === next.pos[0] && p.pos[2] === next.pos[2]);
      setTargetPlatformIndex(idx);
      setGuiding(true);
      setGameMessage('Guiding you to the next safe step...');
    } else {
      setGameMessage('No higher platform available.');
    }
  };

  // Countdown timer for flood scenario
  useEffect(() => {
    if (!scenarioStarted) return;

    let interval: NodeJS.Timeout;
    interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setScenarioStarted(false);
          clearInterval(interval);
          setGameMessage("All activities completed! Check the scoreboard.");
          try { markScenarioComplete('flood'); } catch (e) {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [scenarioStarted]);

  // Auto-increase water level every 30 seconds during scenario
  useEffect(() => {
    if (!scenarioStarted || timeRemaining <= 0) return;

    const waterInterval = setInterval(() => {
      setWaterLevel((prev) => {
        const increment = level === 1 ? 0.3 : level === 2 ? 0.5 : 0.7;
        const newLevel = Math.min(prev + increment, 5);
        if (newLevel >= 4.8) {
          setGameMessage("⚠️ CRITICAL! Water level critical! You must be on the highest platform!");
        } else if (newLevel >= 3) {
          setGameMessage("⚠️ WARNING! Water rising rapidly! Climb to higher ground!");
        }
        return newLevel;
      });
    }, 30000); // Every 30 seconds

    return () => clearInterval(waterInterval);
  }, [scenarioStarted, timeRemaining, level]);

  // Check if player reached highest platform - if so, end scenario early
  useEffect(() => {
    if (!scenarioStarted) return;

    if (humanHeight >= 4.0) {
      setScenarioStarted(false);
      setGameMessage("🎉 Task Completed! You reached the safe platform! +50 bonus points");
      try { addScoreActive(50); } catch (e) {}
      try { markScenarioComplete('flood'); } catch (e) {}
    }
  }, [humanHeight, scenarioStarted]);

  const startFloodScenario = () => {
    setTimeRemaining(180);
    setWaterLevel(0);
    setScenarioStarted(true);
    setGameMessage("Flood scenario started! Climb to higher platforms as water rises every 30 seconds!");
  };

  const facts = [
    "Floods are the most common natural disaster worldwide",
    "Just 6 inches of moving water can knock you down",
    "Flash floods can occur within minutes of heavy rainfall",
    "Never drive through flooded roads - Turn around, don't drown!",
    "Climate change is increasing flood frequency and severity"
  ];

  const platformPositions: Array<{pos: [number, number, number], height: number}> = [
    { pos: [0, 0, 8], height: 0 },        // Ground level (starting position)
    { pos: [-4, 1, 4], height: 1 },       // Low platform
    { pos: [4, 1, 4], height: 1 },        // Low platform
    { pos: [-3, 2.5, 0], height: 2.5 },   // Mid platform
    { pos: [3, 2.5, 0], height: 2.5 },    // Mid platform
    { pos: [0, 4.5, -3], height: 4.5 },   // High platform (safe zone)
  ];

  // Check if human is on a platform
  const checkPlatformHeight = (pos: [number, number, number]) => {
    for (const platform of platformPositions) {
      const distance = Math.sqrt(
        Math.pow(pos[0] - platform.pos[0], 2) + 
        Math.pow(pos[2] - platform.pos[2], 2)
      );
      if (distance < 1.2) {
        return platform.height;
      }
    }
    return 0; // Ground level
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const moveSpeed = 0.5;
      let newPos: [number, number, number] = [...humanPosition];
      // Boarding / interaction
      const key = e.key.toLowerCase();
      if (key === 'g') {
        // trigger guidance to next higher platform
        const next = platformPositions.filter(p => p.height > humanHeight).sort((a,b) => a.height - b.height)[0];
        if (next) {
          const idx = platformPositions.findIndex(p => p.pos[0] === next.pos[0] && p.pos[2] === next.pos[2]);
          setTargetPlatformIndex(idx);
          setGuiding(true);
          setGameMessage('Guiding you to the next safe step...');
        } else {
          setGameMessage('No higher platform available.');
        }
        return;
      }

      if (key === 'e') {
        // First: check proximity to electrical switch
        const switchPos: [number, number, number] = [-2, 0, 8];
        const switchDist = Math.sqrt(Math.pow(humanPosition[0] - switchPos[0], 2) + Math.pow(humanPosition[2] - switchPos[2], 2));
        if (switchDist < 1.6) {
          setElectricityOn(prev => !prev);
          setGameMessage(electricityOn ? 'You turned OFF the electricity.' : 'You turned ON the electricity.');
          return;
        }

        // Ladder climb: if near a ladder, climb to its top
        for (let li = 0; li < ladders.length; li++) {
          const L = ladders[li];
          const ld = Math.sqrt(Math.pow(humanPosition[0] - L.pos[0], 2) + Math.pow(humanPosition[2] - L.pos[2], 2));
          if (ld < 1.6) {
            // start smooth climb animation instead of instant teleport
            setClimbTarget([L.pos[0], L.top, L.pos[2]]);
            setClimbing(true);
            setGameMessage('Climbing ladder...');
            return;
          }
        }

        // If already in a boat, disembark to nearest platform
        if (boardedBoat !== null) {
          // Place human on nearest platform to boat
          const boat = boats[boardedBoat];
          const platformHeight = checkPlatformHeight([boat.pos[0], 0, boat.pos[2]]);
          setHumanPosition([boat.pos[0], platformHeight, boat.pos[2]]);
          setHumanHeight(platformHeight);
          setBoardedBoat(null);
          setGameMessage('You disembarked. Climb the platform to safety.');
          return;
        }

        // Try to board a nearby boat
        for (let i = 0; i < boats.length; i++) {
          const b = boats[i];
          const dist = Math.sqrt(Math.pow(humanPosition[0] - b.pos[0], 2) + Math.pow(humanPosition[2] - b.pos[2], 2));
          if (dist < 1.5) {
            if (electricityOn) {
              setGameMessage('Turn off electricity near the house before boarding boats (press E at the switch).');
              return;
            }
            setBoardedBoat(i);
            // Snap human to boat immediately
            setHumanPosition([b.pos[0], b.pos[1], b.pos[2]]);
            setHumanHeight(b.pos[1]);
            setGameMessage('You boarded the boat. Use WASD/Arrows to steer the boat. Press E to disembark.');
            try { addScoreActive(5); } catch (e) {}
            return;
          }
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
      newPos[0] = Math.max(-8, Math.min(8, newPos[0]));
      newPos[2] = Math.max(-8, Math.min(8, newPos[2]));
      
      // If boarded on a boat, move the boat instead of the human
      if (boardedBoat !== null) {
        const clampedX = Math.max(-8, Math.min(8, newPos[0]));
        const clampedZ = Math.max(-8, Math.min(8, newPos[2]));
        const newBoatPos: [number, number, number] = [clampedX, 0.2, clampedZ];
        setBoats(prev => {
          const copy = [...prev];
          copy[boardedBoat] = { pos: newBoatPos };
          return copy;
        });
        // Keep human on the boat
        setHumanPosition(newBoatPos);
        setHumanHeight(newBoatPos[1]);
        return;
      }

      const platformHeight = checkPlatformHeight(newPos);
      setHumanHeight(platformHeight);
      setHumanPosition(newPos);
      
      // Check safety
      if (waterLevel > platformHeight + 0.5) {
        setIsSafe(false);
        setGameMessage("⚠️ DANGER! Water is too high! Climb to higher ground!");
      } else if (platformHeight >= 4) {
        setIsSafe(true);
        setGameMessage("✅ You're safe on the highest platform!");
      } else if (waterLevel > 0) {
        setGameMessage(`Water rising! Current height: ${platformHeight.toFixed(1)}m - Climb higher!`);
      }
  };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [humanPosition, waterLevel, boardedBoat, boats]);

  // Auto-check safety when water level changes
  useEffect(() => {
    if (waterLevel > humanHeight + 0.5) {
      setIsSafe(false);
      setGameMessage("⚠️ DANGER! Water is too high! Climb to higher ground!");
    } else if (humanHeight >= 4 && waterLevel > 2) {
      setIsSafe(true);
      setGameMessage("✅ Excellent! You're safe on high ground!");
    }
  }, [waterLevel, humanHeight]);

  // Guidance animation: move human toward target platform when guiding
  useEffect(() => {
    if (targetPlatformIndex === null) return;
    const target = platformPositions[targetPlatformIndex];
    let anim: number | null = null;

    const step = () => {
      setHumanPosition(prev => {
        const dirX = target.pos[0] - prev[0];
        const dirZ = target.pos[2] - prev[2];
        const dist = Math.sqrt(dirX * dirX + dirZ * dirZ);
        if (dist < 0.35) {
          // arrived
          setHumanHeight(target.height);
          setGuiding(false);
          setTargetPlatformIndex(null);
          setGameMessage('Arrived at the next safe platform.');
          if (anim) cancelAnimationFrame(anim);
          return [target.pos[0], target.height, target.pos[2]] as [number, number, number];
        }
        const moveSpeed = 0.18;
        const nx = prev[0] + (dirX / dist) * moveSpeed;
        const nz = prev[2] + (dirZ / dist) * moveSpeed;
        return [nx, prev[1], nz];
      });
      anim = requestAnimationFrame(step);
    };

    anim = requestAnimationFrame(step);
    return () => { if (anim) cancelAnimationFrame(anim); };
  }, [targetPlatformIndex]);

  // Climb animation for ladders (smooth vertical + horizontal movement)
  useEffect(() => {
    if (!climbing || !climbTarget) return;
    const duration = 800; // ms
    const start = performance.now();
    const startPos: [number, number, number] = [...humanPosition];
    let raf: number;

    const step = (t: number) => {
      const elapsed = t - start;
      const k = Math.min(1, elapsed / duration);
      const nx = startPos[0] + (climbTarget[0] - startPos[0]) * k;
      const ny = startPos[1] + (climbTarget[1] - startPos[1]) * k;
      const nz = startPos[2] + (climbTarget[2] - startPos[2]) * k;
      setHumanPosition([nx, ny, nz]);
      if (k < 1) {
        raf = requestAnimationFrame(step);
      } else {
        // finish
        setHumanHeight(climbTarget[1]);
        setClimbing(false);
        setClimbTarget(null);
        setGameMessage('You climbed to the platform.');
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [climbing, climbTarget]);

  return (
    <div className="relative w-full h-screen bg-background">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Button onClick={onBack} variant="secondary" size="lg">
          <Home className="mr-2 h-5 w-5" /> Back to Menu
        </Button>
        <Button 
          onClick={startFloodScenario}
          variant="default"
          size="lg"
          className="bg-primary hover:bg-primary/90"
          disabled={scenarioStarted}
        >
          <Droplets className="mr-2 h-5 w-5" /> Start Scenario (3 min)
        </Button>
        {!scenarioStarted && (
          <>
            <Button 
              onClick={() => {
                const delta = level === 1 ? 0.5 : level === 2 ? 0.75 : 1.0;
                setWaterLevel(Math.min(waterLevel + delta, 5));
              }}
              variant="outline"
              size="lg"
            >
              Manual +Water
            </Button>
            <Button 
              onClick={() => setWaterLevel(Math.max(waterLevel - 0.5, 0))}
              variant="outline"
              size="lg"
            >
              Manual -Water
            </Button>
          </>
        )}
        <Button 
          onClick={() => setShowInfo(!showInfo)}
          variant="outline"
          size="lg"
        >
          <Info className="mr-2 h-5 w-5" /> Flood Facts
        </Button>
        {/* Level selector */}
        <div className="flex items-center gap-2 ml-2">
          <Button size="sm" variant={level === 1 ? 'default' : 'outline'} onClick={() => setLevel(1)}>Level 1</Button>
          <Button size="sm" variant={level === 2 ? 'default' : 'outline'} onClick={() => setLevel(2)}>Level 2</Button>
          <Button size="sm" variant={level === 3 ? 'default' : 'outline'} onClick={() => setLevel(3)}>Level 3</Button>
        </div>
      </div>

      {showInfo && (
        <Card className="absolute top-24 left-4 z-10 p-6 max-w-md bg-card/95 backdrop-blur-md border-2 border-primary">
          <h3 className="text-xl font-bold mb-3 text-foreground">Flood Safety</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {facts.map((fact, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-primary">•</span>
                {fact}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="absolute bottom-4 left-4 right-4 z-10 p-6 bg-card/95 backdrop-blur-md border-2 border-primary">
        <h3 className="text-lg font-bold mb-2 text-foreground">Flood Survival Challenge</h3>
        <p className={`text-base mb-2 font-semibold ${!isSafe ? 'text-red-500' : humanHeight >= 4 ? 'text-green-500' : 'text-foreground'}`}>
          {gameMessage}
        </p>
        <div className="flex gap-4 text-sm text-muted-foreground mb-3">
          <span>⌨️ WASD/Arrows: Move</span>
          <span>Water Level: {waterLevel.toFixed(1)}m</span>
          <span>Your Height: {humanHeight.toFixed(1)}m</span>
          <span>{boardedBoat !== null ? '🚣 In Boat (E to disembark)' : 'Press E near a boat to board'}</span>
          {ladders.some(L => Math.sqrt(Math.pow(humanPosition[0] - L.pos[0], 2) + Math.pow(humanPosition[2] - L.pos[2], 2)) < 1.6) && (
            <span>🪜 Press E to climb ladder</span>
          )}
        </div>
        {scenarioStarted && (
          <div className="flex gap-4 text-sm font-bold">
            <span className="text-red-500">⏱️ Time: {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}</span>
            <span className="text-blue-500">💧 Water rising every 30 seconds</span>
          </div>
        )}
        <Button size="sm" variant="outline" onClick={guideToNextPlatform} className="mt-2">Guide (G)</Button>
      </Card>

      <Canvas shadows className="w-full h-full">
        <PerspectiveCamera makeDefault position={[10, 8, 10]} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
        />
        
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1} 
          castShadow
        />
        
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#8B7355" />
        </mesh>
        
        <WaterLevel level={waterLevel} />
        {/* Electrical switch near starting area */}
        <group position={[-2, 0, 8]}> 
          <Box args={[0.3, 0.6, 0.1]} position={[0, 0.3, 0]}>
            <meshStandardMaterial color={electricityOn ? '#f59e0b' : '#6ee7b7'} />
          </Box>
          <Text position={[0, 1.0, 0]} fontSize={0.12} color={electricityOn ? '#f59e0b' : '#06b6d4'} anchorX="center" anchorY="middle">
            {electricityOn ? 'Power ON (E)' : 'Power OFF (E)'}
          </Text>
        </group>
        
        {/* Platforms for climbing */}
        {platformPositions.map((platform, idx) => (
          <Platform 
            key={idx} 
            position={platform.pos} 
            size={idx === platformPositions.length - 1 ? [3, 0.3, 3] : [2, 0.3, 2]}
            color={idx === platformPositions.length - 1 ? "#22c55e" : "#8B7355"}
          />
        ))}
        {/* Ladders - visible in the scene so player can climb */}
        {ladders.map((L, i) => (
          <group key={`ladder-${i}`}>
            <Ladder position={L.pos} top={L.top} height={L.top} />
          </group>
        ))}
        
        {/* Boats */}
        {boats.map((b, i) => {
          const dist = Math.sqrt(Math.pow(humanPosition[0] - b.pos[0], 2) + Math.pow(humanPosition[2] - b.pos[2], 2));
          const nearby = dist < 1.8;
          const label = boardedBoat === i ? null : (nearby ? (electricityOn ? 'Turn off power (E)' : 'E to board') : null);
          return <Boat key={i} position={b.pos} boarded={boardedBoat === i} color={boardedBoat === i ? '#ef4444' : '#b5651d'} label={label} />;
        })}

  {/* Human character */}
  <Human position={[humanPosition[0], humanHeight, humanPosition[2]]} />

  {/* Safe indicator at highest platform */}
  <SafeIndicator position={platformPositions[platformPositions.length - 1].pos} label={"Safe Zone"} />
        
        <Building position={[-4, 0, -3]} height={4} />
        <Building position={[0, 0, -3]} height={3} />
        <Building position={[4, 0, -3]} height={5} />
        <Building position={[-4, 0, 3]} height={3.5} />
        <Building position={[4, 0, 3]} height={4.5} />
        
        <Tree position={[-6, 0, 0]} />
        <Tree position={[6, 0, 0]} />
        <Tree position={[0, 0, 6]} />

        <Text
          position={[0, 6, -8]}
          fontSize={0.8}
          color="#3b82f6"
          anchorX="center"
          anchorY="middle"
        >
          Flood Impact Visualization
        </Text>
      </Canvas>
    </div>
  );
};