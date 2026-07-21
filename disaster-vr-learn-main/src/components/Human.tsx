import { useRef } from "react";
import { Box, Sphere, Torus, Cylinder } from "@react-three/drei";
import * as THREE from "three";

interface HumanProps {
  position: [number, number, number];
  isCrouching?: boolean;
  carryingItem?: "bucket" | "extinguisher" | null;
}

export const Human = ({ position, isCrouching = false, carryingItem = null }: HumanProps) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // When crouching, compress the entire body lower and smaller so the head fits under typical table tops
  // Table tops in scenes are around y=0.8, so ensure head top stays below ~0.75
  const bodyHeight = isCrouching ? 0.4 : 1.2;
  const bodyY = isCrouching ? 0.2 : 0.6;
  const headY = isCrouching ? 0.4 : 0.65; // Head position relative to body
  const headScale = isCrouching ? 0.75 : 1.0; // Smaller head when crouching
  
  return (
    <group ref={groupRef} position={position}>
      {/* Head with simple hair - position lower when crouching */}
      <Sphere args={[0.16 * headScale, 16, 16]} position={[0, bodyY + headY, 0]} castShadow>
        <meshStandardMaterial color="#ffdbac" />
      </Sphere>
      <Sphere args={[0.17 * headScale, 8, 8]} position={[0, bodyY + headY + 0.1, -0.02]}>
        <meshStandardMaterial color="#3b2f2f" />
      </Sphere>

      {/* Eyes */}
      <Sphere args={[0.02, 6, 6]} position={[-0.05, bodyY + headY + 0.02, 0.12]}>
        <meshStandardMaterial color="#000" />
      </Sphere>
      <Sphere args={[0.02, 6, 6]} position={[0.05, bodyY + headY + 0.02, 0.12]}>
        <meshStandardMaterial color="#000" />
      </Sphere>

      {/* Body / shirt */}
      <Box args={[0.46, bodyHeight, 0.34]} position={[0, bodyY, 0]} castShadow>
        <meshStandardMaterial color="#2563eb" roughness={0.6} />
      </Box>

      {/* Jacket layer for more realism */}
      <Box args={[0.48, bodyHeight * 0.45, 0.36]} position={[0, bodyY + bodyHeight * 0.15, 0.01]}>
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </Box>

      {/* Arms - with hands, adjust position when crouching */}
      <Box args={[0.14, isCrouching ? 0.4 : 0.62, 0.14]} position={[-0.35, bodyY - (isCrouching ? 0.15 : 0), 0]} castShadow>
        <meshStandardMaterial color="#ffdbac" />
      </Box>
      <Box args={[0.14, isCrouching ? 0.4 : 0.62, 0.14]} position={[0.35, bodyY - (isCrouching ? 0.15 : 0), 0]} castShadow>
        <meshStandardMaterial color="#ffdbac" />
      </Box>

      {/* Legs / pants - hidden when crouching */}
      {!isCrouching && (
        <>
          <Box args={[0.16, 0.62, 0.16]} position={[-0.12, 0.3, 0]} castShadow>
            <meshStandardMaterial color="#111827" />
          </Box>
          <Box args={[0.16, 0.62, 0.16]} position={[0.12, 0.3, 0]} castShadow>
            <meshStandardMaterial color="#111827" />
          </Box>
        </>
      )}

      {/* Optional carried item */}
      {carryingItem === 'bucket' && (
        <group position={[0.45, bodyY, 0]}>
          <Torus args={[0.12, 0.04, 8, 24]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#3b82f6" />
          </Torus>
        </group>
      )}
      {carryingItem === 'extinguisher' && (
        <group position={[0.45, bodyY, 0]}>
          <Cylinder args={[0.06, 0.06, 0.36]} position={[0, 0, 0]}>
            <meshStandardMaterial color="#ef4444" />
          </Cylinder>
        </group>
      )}
    </group>
  );
};
