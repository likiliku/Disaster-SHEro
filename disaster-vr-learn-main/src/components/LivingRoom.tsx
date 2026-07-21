import { Box, Text } from "@react-three/drei";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";

export const LivingRoom = ({ position, isShaking }: { position: [number, number, number], isShaking?: boolean }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (isShaking && groupRef.current) {
      const shake = Math.sin(Date.now() * 0.015) * 0.08;
      const yShake = Math.abs(Math.sin(Date.now() * 0.018)) * 0.06;
      groupRef.current.position.x = position[0] + shake;
      groupRef.current.position.z = position[2] + shake * 0.5;
      groupRef.current.position.y = position[1] + yShake;
      groupRef.current.rotation.z = Math.sin(Date.now() * 0.012) * 0.03;
      groupRef.current.rotation.x = Math.sin(Date.now() * 0.014) * 0.02;
    } else if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      groupRef.current.rotation.set(0, 0, 0);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Larger room walls - expanded to 10x10 */}
      <Box args={[10, 4, 10]} position={[0, 2, 0]}>
        <meshStandardMaterial color="#e8d5c4" side={THREE.BackSide} />
      </Box>

      {/* Floor for better visibility */}
      <Box args={[9.8, 0.1, 9.8]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#d4c5b9" roughness={0.8} />
      </Box>

      {/* Large Sofa - Left side */}
      <group position={[-3, 0, -3]}>
        {/* Sofa back */}
        <Box args={[3.5, 1.0, 0.4]} position={[0, 0.7, 0]}>
          <meshStandardMaterial color="#8b5a3c" roughness={0.6} />
        </Box>
        {/* Sofa seat */}
        <Box args={[3.5, 0.4, 1.5]} position={[0, 0.2, 0.55]}>
          <meshStandardMaterial color="#7a4f34" roughness={0.6} />
        </Box>
        {/* Armrests */}
        <Box args={[0.4, 1.0, 1.4]} position={[-1.8, 0.6, 0.5]}>
          <meshStandardMaterial color="#8b5a3c" roughness={0.6} />
        </Box>
        <Box args={[0.4, 1.0, 1.4]} position={[1.8, 0.6, 0.5]}>
          <meshStandardMaterial color="#8b5a3c" roughness={0.6} />
        </Box>
      </group>

      {/* Coffee table */}
      <group position={[-3, 0, 1.2]}>
        <Box args={[2.8, 0.12, 1.4]} position={[0, 0.6, 0]}>
          <meshStandardMaterial color="#d2691e" roughness={0.7} />
        </Box>
        <Box args={[0.12, 0.6, 0.12]} position={[-1.2, 0.3, -0.5]}>
          <meshStandardMaterial color="#8b4513" roughness={0.8} />
        </Box>
        <Box args={[0.12, 0.6, 0.12]} position={[1.2, 0.3, -0.5]}>
          <meshStandardMaterial color="#8b4513" roughness={0.8} />
        </Box>
        <Box args={[0.12, 0.6, 0.12]} position={[-1.2, 0.3, 0.5]}>
          <meshStandardMaterial color="#8b4513" roughness={0.8} />
        </Box>
        <Box args={[0.12, 0.6, 0.12]} position={[1.2, 0.3, 0.5]}>
          <meshStandardMaterial color="#8b4513" roughness={0.8} />
        </Box>
      </group>

      {/* PRIMARY SAFE ZONE - Large dining table */}
      <group position={[2.5, 0, 0]}>
        {/* Table top */}
        <Box args={[2.5, 0.12, 2.5]} position={[0, 0.8, 0]}>
          <meshStandardMaterial color="#a0522d" roughness={0.7} />
        </Box>
        {/* Sturdy legs */}
        <Box args={[0.2, 0.8, 0.2]} position={[-1.0, 0.4, -1.0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[0.2, 0.8, 0.2]} position={[1.0, 0.4, -1.0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[0.2, 0.8, 0.2]} position={[-1.0, 0.4, 1.0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[0.2, 0.8, 0.2]} position={[1.0, 0.4, 1.0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        {/* Safe zone label */}
        <Text position={[0, 1.3, 1.5]} fontSize={0.35} color="#22c55e" anchorX="center" anchorY="middle">
          PRIMARY SAFE ZONE
        </Text>
      </group>

      {/* Dining chairs */}
      <Box args={[0.5, 0.5, 0.5]} position={[1.7, 0.25, -1.6]}>
        <meshStandardMaterial color="#8b6f47" />
      </Box>
      <Box args={[0.5, 0.5, 0.5]} position={[3.3, 0.25, -1.6]}>
        <meshStandardMaterial color="#8b6f47" />
      </Box>
      <Box args={[0.5, 0.5, 0.5]} position={[1.7, 0.25, 1.6]}>
        <meshStandardMaterial color="#8b6f47" />
      </Box>
      <Box args={[0.5, 0.5, 0.5]} position={[3.3, 0.25, 1.6]}>
        <meshStandardMaterial color="#8b6f47" />
      </Box>

      {/* TV Cabinet - Far wall */}
      <group position={[0, 0, -4.5]}>
        <Box args={[3.0, 1.5, 0.5]} position={[0, 0.75, 0]}>
          <meshStandardMaterial color="#6b4423" roughness={0.6} />
        </Box>
        <Box args={[2.6, 1.6, 0.15]} position={[0, 1.4, -0.25]}>
          <meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={0.8} />
        </Box>
        <Box args={[2.8, 1.8, 0.1]} position={[0, 1.4, -0.2]}>
          <meshStandardMaterial color="#333333" roughness={0.4} />
        </Box>
      </group>

      {/* Shelving units - Left side */}
      <group position={[-4.2, 0, 1]}>
        <Box args={[1.8, 2.8, 0.5]} position={[0, 1.4, 0]}>
          <meshStandardMaterial color="#8b6f47" roughness={0.7} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 0.7, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 1.4, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 2.1, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
      </group>

      {/* Bookshelf - Right side */}
      <group position={[4.2, 0, 2]}>
        <Box args={[1.8, 2.8, 0.5]} position={[0, 1.4, 0]}>
          <meshStandardMaterial color="#8b6f47" roughness={0.7} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 0.7, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 1.4, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
        <Box args={[1.6, 0.12, 0.45]} position={[0, 2.1, 0]}>
          <meshStandardMaterial color="#654321" roughness={0.8} />
        </Box>
      </group>

      {/* Window - Left wall */}
      <Box args={[1.5, 1.2, 0.1]} position={[-5, 2, 0]}>
        <meshStandardMaterial color="#87ceeb" transparent opacity={0.6} />
      </Box>

      {/* Door - Right wall */}
      <Box args={[0.9, 2.0, 0.08]} position={[4.96, 1.0, -2]}>
        <meshStandardMaterial color="#654321" roughness={0.7} />
      </Box>

      {/* Room label */}
      <Text position={[0, 3.8, 0]} fontSize={0.4} color="#333333" anchorX="center" anchorY="middle">
        Living Room
      </Text>
    </group>
  );
};
