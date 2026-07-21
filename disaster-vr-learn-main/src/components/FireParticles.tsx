import { useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";

interface ParticleProps {
  count: number;
  spread: number;
  intensity: number;
  position: [number, number, number];
}

export const FireParticles = ({ count, spread, intensity, position }: ParticleProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const positionArray = useMemo(() => new Float32Array(count * 3), [count]);

  // Initialize positions
  useMemo(() => {
    for (let i = 0; i < count; i++) {
      positionArray[i * 3] = (Math.random() - 0.5) * spread;
      positionArray[i * 3 + 1] = Math.random() * spread * 0.5;
      positionArray[i * 3 + 2] = (Math.random() - 0.5) * spread;
    }
  }, [count, spread, positionArray]);

  useFrame(() => {
    if (pointsRef.current && pointsRef.current.geometry) {
      const positions = (pointsRef.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += Math.random() * 0.05 * intensity; // rise
        positions[i * 3] += (Math.random() - 0.5) * 0.03 * intensity; // drift
        positions[i * 3 + 2] += (Math.random() - 0.5) * 0.02 * intensity;

        // Reset particles at bottom
        if (positions[i * 3 + 1] > spread * 0.5) {
          positions[i * 3 + 1] = 0;
          positions[i * 3] = (Math.random() - 0.5) * spread;
          positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
        }
      }
      (pointsRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  const colors = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Fire gradient: red -> orange -> yellow
      const hue = Math.random() * 0.15; // 0 (red) to 0.15 (orange)
      const c = new THREE.Color().setHSL(hue, 1, 0.5);
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    return arr;
  }, [count]);

  return (
    <group position={position}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positionArray} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          sizeAttenuation
          transparent
          opacity={0.6 * intensity}
          vertexColors
        />
      </points>
    </group>
  );
};
