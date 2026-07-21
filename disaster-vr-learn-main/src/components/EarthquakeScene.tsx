import { Canvas } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Text, Box } from "@react-three/drei";
import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, AlertTriangle, Shield, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import * as THREE from "three";
import { Human } from "./Human";
import { LivingRoom } from "./LivingRoom";
import { useScore } from "@/components/ScoreContext";

const Ground = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#4a5d4a" roughness={0.9} />
    </mesh>
  );
};

export const EarthquakeScene = ({ onBack }: { onBack: () => void }) => {
  const { addScoreActive, markScenarioComplete } = useScore();
  const [isShaking, setIsShaking] = useState(false);
  const [showFact, setShowFact] = useState(false);
  const [humanPosition, setHumanPosition] = useState<[number, number, number]>([0, 0, 2]);
  const [isCrouching, setIsCrouching] = useState(false);
  const [isSafe, setIsSafe] = useState(false);
  const [gameMessage, setGameMessage] = useState("Use arrow keys to move. Enter the living room to find a table for shelter!");
  const [successCover, setSuccessCover] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(180); // 3 minutes in seconds
  const [scenarioStarted, setScenarioStarted] = useState(false);
  const [earthquakeCount, setEarthquakeCount] = useState(0);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const earthquakeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const facts = [
    "Earthquakes are caused by the sudden release of energy in Earth's crust",
    "The magnitude scale measures earthquake strength from 0-10",
    "Drop, Cover, and Hold On is the recommended safety procedure",
    "Most earthquake damage comes from ground shaking and building collapse",
    "Aftershocks can continue for weeks or months after the main quake"
  ];

  // Updated table positions to match expanded LivingRoom layout
  const tablePositions: [number, number, number][] = [
    [-3, 0.8, 1.2],    // Coffee table (left side)
    [2.5, 0.8, 0],     // Primary safe zone dining table (right side)
  ];

  // Countdown timer that triggers earthquakes automatically
  useEffect(() => {
    if (!scenarioStarted) return;

    // store interval reference so other effects can clear it directly on early completion
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setScenarioStarted(false);
          if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
          setGameMessage("All activities completed! Check the scoreboard.");
          try { markScenarioComplete('earthquake'); } catch (e) {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
    };
  }, [scenarioStarted]);

  // Check if player successfully crouches under table during earthquake - if so, end scenario early
  // If the player reaches the table (safe place) while the scenario is running,
  // end the scenario immediately. This handles the case where the player
  // walks under the table but may not press SPACE to crouch — user reported
  // the timer continued in that case, so we end on presence under table.
  useEffect(() => {
    if (!scenarioStarted) return;

    const underTable = checkIfUnderTable(humanPosition);
    if (underTable) {
      // Ensure we only process the end once
      if (!scenarioStarted) return;
      setScenarioStarted(false);
      setIsShaking(false);
      setGameMessage("🎉 Task Completed! You reached a safe spot! +50 bonus points");
      try { addScoreActive(50); } catch (e) {}
      try { markScenarioComplete('earthquake'); } catch (e) {}

      // Clear countdown interval and any auto-earthquake interval
      if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
      if (earthquakeIntervalRef.current) { clearInterval(earthquakeIntervalRef.current); earthquakeIntervalRef.current = null; }
    }
  }, [humanPosition, scenarioStarted]);

  // Trigger earthquakes automatically at intervals (every 30 seconds)
  useEffect(() => {
    if (!scenarioStarted || timeRemaining <= 0) return;

    // Keep a ref so we can clear this immediately if the scenario ends early
    if (earthquakeIntervalRef.current) clearInterval(earthquakeIntervalRef.current);
    earthquakeIntervalRef.current = setInterval(() => {
      triggerAutoEarthquake();
    }, 30000); // Every 30 seconds

    return () => {
      if (earthquakeIntervalRef.current) { clearInterval(earthquakeIntervalRef.current); earthquakeIntervalRef.current = null; }
    };
  }, [scenarioStarted, timeRemaining, isCrouching, humanPosition]);

  const triggerAutoEarthquake = () => {
    setSuccessCover(false);
    setIsShaking(true);
    setEarthquakeCount((prev) => prev + 1);
    setGameMessage("⚠️ EARTHQUAKE! Get under a table NOW!");

    setTimeout(() => {
      setIsShaking(false);
      const underTable = checkIfUnderTable(humanPosition);
      if (underTable && isCrouching) {
        setGameMessage("Excellent! You survived this quake! 🎉 +20 points");
        setSuccessCover(true);
        try { addScoreActive(20); } catch (e) {}
      } else {
        setGameMessage("You didn't take proper cover. Brace yourself for the next one!");
        setIsCrouching(false);
      }
      setIsSafe(false);
    }, 3000);
  };
  const checkIfUnderTable = (pos: [number, number, number]) => {
    return tablePositions.some(tablePos => {
      const distance = Math.sqrt(
        Math.pow(pos[0] - tablePos[0], 2) + 
        Math.pow(pos[2] - tablePos[2], 2)
      );
      return distance < 1.4; // Within table range
    });
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const moveSpeed = 0.5;
      let newPos: [number, number, number] = [...humanPosition];
      
      switch(e.key) {
        case 'ArrowUp':
        case 'w':
          newPos[2] -= moveSpeed;
          break;
        case 'ArrowDown':
        case 's':
          newPos[2] += moveSpeed;
          break;
        case 'ArrowLeft':
        case 'a':
          newPos[0] -= moveSpeed;
          break;
        case 'ArrowRight':
        case 'd':
          newPos[0] += moveSpeed;
          break;
        case ' ':
          if (checkIfUnderTable(humanPosition)) {
            setIsCrouching(true);
            setGameMessage("Good! You're taking cover under the table!");
          }
          break;
      }
      
      // Limit movement area
      newPos[0] = Math.max(-8, Math.min(8, newPos[0]));
      newPos[2] = Math.max(-8, Math.min(8, newPos[2]));
      
      setHumanPosition(newPos);
      
      // Check safety status
      const underTable = checkIfUnderTable(newPos);
      if (underTable && isCrouching && isShaking) {
        setIsSafe(true);
        setGameMessage("Perfect! You're safe under the table! 🎉");
      } else if (isShaking && !underTable) {
        setIsSafe(false);
        setGameMessage("⚠️ DANGER! Find a table and take cover!");
      } else if (!isShaking && underTable) {
        setGameMessage("You're under the table. Press SPACE to crouch when earthquake starts!");
      } else {
        setGameMessage("Find a table to take shelter when the earthquake begins!");
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [humanPosition, isShaking, isCrouching]);

  const startEarthquakeScenario = () => {
    setTimeRemaining(180);
    setEarthquakeCount(0);
    setScenarioStarted(true);
    setGameMessage("Earthquake scenario started! Multiple quakes will occur. Prepare to take cover!");
    // If player is already under a table when the scenario starts, end immediately
    const underTableAtStart = checkIfUnderTable(humanPosition);
    if (underTableAtStart) {
      setScenarioStarted(false);
      setIsShaking(false);
      setGameMessage("🎉 Task Completed! You reached a safe spot! +50 bonus points");
      try { addScoreActive(50); } catch (e) {}
      try { markScenarioComplete('earthquake'); } catch (e) {}
      if (countdownRef.current) { clearInterval(countdownRef.current); countdownRef.current = null; }
      if (earthquakeIntervalRef.current) { clearInterval(earthquakeIntervalRef.current); earthquakeIntervalRef.current = null; }
    }
  };

  return (
    <div className="relative w-full h-screen bg-background">
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Button onClick={onBack} variant="secondary" size="lg">
          <Home className="mr-2 h-5 w-5" /> Back to Menu
        </Button>
        <Button 
          onClick={startEarthquakeScenario}
          variant="default"
          size="lg"
          className="bg-destructive hover:bg-destructive/90"
          disabled={scenarioStarted}
        >
          <AlertTriangle className="mr-2 h-5 w-5" /> Start Scenario (3 min)
        </Button>
        <Button 
          onClick={() => setShowFact(!showFact)}
          variant="outline"
          size="lg"
        >
          <Shield className="mr-2 h-5 w-5" /> Learn Safety
        </Button>
      </div>

      {showFact && (
        <Card className="absolute top-24 left-4 z-10 p-6 max-w-md bg-card/95 backdrop-blur-md border-2 border-primary">
          <h3 className="text-xl font-bold mb-3 text-foreground">Did You Know?</h3>
          <p className="text-muted-foreground leading-relaxed">
            {facts[Math.floor(Math.random() * facts.length)]}
          </p>
        </Card>
      )}

      <Card className="absolute bottom-4 left-4 right-4 z-10 p-6 bg-card/95 backdrop-blur-md border-2 border-primary">
        <h3 className="text-lg font-bold mb-2 text-foreground">Earthquake Survival Challenge</h3>
        <p className={`text-base mb-2 font-semibold ${isSafe ? 'text-green-500' : isShaking ? 'text-red-500' : 'text-foreground'}`}>
          {gameMessage}
        </p>
        <div className="flex gap-4 text-sm text-muted-foreground mb-3">
          <span>⌨️ Arrow Keys / WASD: Move</span>
          <span>␣ SPACE: Crouch under table</span>
          <span>🖱️ Drag to rotate view</span>
        </div>
        {scenarioStarted && (
          <div className="flex gap-4 text-sm font-bold">
            <span className="text-red-500">⏱️ Time: {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}</span>
            <span className="text-yellow-500">🌍 Earthquakes: {earthquakeCount}</span>
          </div>
        )}
      </Card>

      <Canvas shadows className="w-full h-full">
        <PerspectiveCamera makeDefault position={[8, 6, 8]} />
        <OrbitControls 
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
        />
        
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1} 
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        
        <Ground />
        
        {/* Living room environment with shaking animation */}
        <LivingRoom position={[0, 0, 0]} isShaking={isShaking} />
        
        {/* Safe zone visual indicators for tables */}
        {isShaking && tablePositions.map((pos, idx) => (
          <group key={`safe-${idx}`} position={pos}>
            <mesh>
              <cylinderGeometry args={[1.8, 1.8, 0.05, 32]} />
              <meshBasicMaterial color="#22c55e" transparent opacity={0.3} />
            </mesh>
            <Text position={[0, 1, 0]} fontSize={0.2} color="#22c55e" anchorX="center" anchorY="middle">
              SAFE ZONE
            </Text>
          </group>
        ))}
        
        {/* Human character */}
        <Human position={humanPosition} isCrouching={isCrouching} />
        
        <Text
          position={[0, 5, -5]}
          fontSize={0.8}
          color="#60a5fa"
          anchorX="center"
          anchorY="middle"
        >
          Earthquake Simulation Zone
        </Text>
      </Canvas>
    </div>
  );
};