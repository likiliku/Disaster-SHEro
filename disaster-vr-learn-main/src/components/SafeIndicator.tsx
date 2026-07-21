import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Ring, Text } from "@react-three/drei";
import * as THREE from "three";

interface SafeIndicatorProps {
  position: [number, number, number];
  label?: string;
}

export const SafeIndicator = ({ position, label = "Safe" }: SafeIndicatorProps) => {
  const ref = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.position.y = position[1] + Math.sin(t * 1.3) * 0.06 + 0.2;
    ref.current.rotation.y = t * 0.2;
  });

  return (
    <group ref={ref} position={position}>
      <Ring args={[0.9, 1.2, 32]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#16a34a" transparent opacity={0.5} />
      </Ring>
      <Text position={[0, 0.5, 0]} fontSize={0.25} color="#16a34a" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  );
};
