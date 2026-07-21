import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, Cylinder, Text } from "@react-three/drei";
import * as THREE from "three";

interface BoatProps {
  position: [number, number, number];
  color?: string;
  boarded?: boolean;
  label?: string | null;
}

export const Boat = ({ position, color = "#b5651d", boarded = false, label = null }: BoatProps) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const labelRef = useRef<THREE.Group | null>(null);
  const oarLRef = useRef<THREE.Group | null>(null);
  const oarRRef = useRef<THREE.Group | null>(null);

  // lathe points for a curved hull profile (x,y)
  const hullPoints = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    // create a smooth hull profile from keel to deck
    const profile = [0.0, 0.12, 0.28, 0.42, 0.54, 0.62, 0.68, 0.72, 0.74, 0.75];
    for (let i = 0; i < profile.length; i++) {
      const x = profile[i];
      const y = i * 0.06; // height steps
      pts.push(new THREE.Vector2(x, y));
    }
    return pts;
  }, []);

  // gentle bobbing animation
  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.03 + (boarded ? 0.02 : 0);
    groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.02;
    // keep label facing the camera
    if (labelRef.current) {
      // copy camera rotation so label is readable
      labelRef.current.quaternion.copy(state.camera.quaternion as THREE.Quaternion);
      // apply a slight bob sync so label isn't static
      labelRef.current.position.y = 0.95 + Math.sin(t * 1.5) * 0.02;
    }
    // animate oars when boarded (simulate rowing)
    if (boarded) {
      const angle = Math.sin(t * 4) * 0.7; // rowing swing
      if (oarLRef.current) oarLRef.current.rotation.z = angle;
      if (oarRRef.current) oarRRef.current.rotation.z = -angle;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* curved hull using LatheGeometry */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}> 
        <latheGeometry args={[hullPoints, 48]} />
        <meshStandardMaterial color={color} roughness={0.6} metalness={0.05} />
      </mesh>

      {/* deck */}
      <Box args={[1.2, 0.06, 0.5]} position={[0, 0.06, 0]}>
        <meshStandardMaterial color="#a57b4a" roughness={0.7} />
      </Box>

      {/* small cabin / seat */}
      <Box args={[0.5, 0.18, 0.28]} position={[0, 0.2, -0.05]}> 
        <meshStandardMaterial color="#7b4f2a" roughness={0.7} />
      </Box>

      {/* mast / pole */}
      <Cylinder args={[0.02, 0.02, 0.6]} position={[-0.28, 0.45, 0]}>
        <meshStandardMaterial color="#5b3924" />
      </Cylinder>

      {/* rudder */}
      <Box args={[0.06, 0.3, 0.02]} position={[0, -0.02, 0.32]} rotation={[0.3, 0, 0]}> 
        <meshStandardMaterial color="#4b2f2f" />
      </Box>

      {/* oars (left/right) - group pivoted so we can swing them */}
      <group ref={oarLRef} position={[-0.15, 0.12, -0.22]} rotation={[0, 0, 0]}> 
        <Cylinder args={[0.02, 0.02, 1.1]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#8b5e3c" />
        </Cylinder>
        <Box args={[0.18, 0.02, 0.08]} position={[0.55, 0, 0]} rotation={[0, 0, 0]}>
          <meshStandardMaterial color="#2b3a2b" />
        </Box>
      </group>
      <group ref={oarRRef} position={[0.15, 0.12, -0.22]} rotation={[0, 0, 0]}> 
        <Cylinder args={[0.02, 0.02, 1.1]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
          <meshStandardMaterial color="#8b5e3c" />
        </Cylinder>
        <Box args={[0.18, 0.02, 0.08]} position={[-0.55, 0, 0]} rotation={[0, 0, 0]}>
          <meshStandardMaterial color="#2b3a2b" />
        </Box>
      </group>

      {/* indicator when boarded */}
      {boarded && (
        <Box args={[0.1, 0.1, 0.1]} position={[0, 0.45, 0]}> 
          <meshStandardMaterial color="#ef4444" emissive="#ff7b7b" />
        </Box>
      )}

      {/* optional floating label (e.g., 'E to board') */}
      {label && (
        <group ref={labelRef} position={[0, 0.95, 0]}>
          {/* background panel to increase contrast */}
          <mesh position={[0, 0, -0.02]}> 
            <planeGeometry args={[1.3, 0.42]} />
            <meshStandardMaterial color="#0f172a" transparent opacity={0.7} emissive="#071133" />
          </mesh>
          <Text position={[0, 0, 0.01]} fontSize={0.12} color="#fff" anchorX="center" anchorY="middle">
            {label}
          </Text>
        </group>
      )}
    </group>
  );
};
