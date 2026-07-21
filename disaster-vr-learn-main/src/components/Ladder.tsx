import { Box } from "@react-three/drei";
import * as THREE from "three";

interface LadderProps {
  position: [number, number, number];
  top: number;
  height?: number;
}

export const Ladder = ({ position, top, height =  Math.max(1, top) }: LadderProps) => {
  const rungCount = Math.max(3, Math.floor(height / 0.3));
  const spacing = height / (rungCount + 1);

  return (
    <group position={position}>
      {/* two vertical rails */}
      <Box args={[0.06, height, 0.06]} position={[-0.18, height/2, 0]}>
        <meshStandardMaterial color="#8b5e3c" />
      </Box>
      <Box args={[0.06, height, 0.06]} position={[0.18, height/2, 0]}>
        <meshStandardMaterial color="#8b5e3c" />
      </Box>

      {/* rungs */}
      {Array.from({length: rungCount}).map((_, i) => (
        <Box
          key={i}
          args={[0.34, 0.04, 0.04]}
          position={[0, spacing * (i + 1), 0]}
        >
          <meshStandardMaterial color="#6b4a2e" />
        </Box>
      ))}
    </group>
  );
};
