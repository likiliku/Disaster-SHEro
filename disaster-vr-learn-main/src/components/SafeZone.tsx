import { Circle, Box } from "@react-three/drei";
import * as THREE from "three";

interface SafeZoneProps {
  position: [number, number, number];
  type: "water" | "cleared" | "rock";
}

export const SafeZone = ({ position, type }: SafeZoneProps) => {
  const getColor = () => {
    switch(type) {
      case "water": return "#3b82f6";
      case "cleared": return "#d4a574";
      case "rock": return "#64748b";
      default: return "#888888";
    }
  };

  return (
    <group position={position}>
      {type === "water" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2, 32]} />
          <meshStandardMaterial color={getColor()} transparent opacity={0.7} />
        </mesh>
      )}
      {type === "cleared" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.5, 32]} />
          <meshStandardMaterial color={getColor()} roughness={0.9} />
        </mesh>
      )}
      {type === "rock" && (
        <>
          <Box args={[2, 0.8, 2]} position={[0, 0.4, 0]} castShadow>
            <meshStandardMaterial color={getColor()} roughness={0.9} />
          </Box>
          <Box args={[1.5, 0.6, 1.5]} position={[0.5, 1, 0.5]} castShadow>
            <meshStandardMaterial color="#52616b" roughness={0.9} />
          </Box>
        </>
      )}
      {/* Safe zone indicator */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[2, 2.2, 32]} />
        <meshBasicMaterial color="#22c55e" transparent opacity={0.6} />
      </mesh>
    </group>
  );
};
