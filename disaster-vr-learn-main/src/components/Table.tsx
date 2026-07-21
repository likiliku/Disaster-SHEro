import { Box } from "@react-three/drei";
import * as THREE from "three";

interface TableProps {
  position: [number, number, number];
}

export const Table = ({ position }: TableProps) => {
  return (
    <group position={position}>
      {/* Table Top */}
      <Box args={[2, 0.1, 1.5]} position={[0, 1, 0]} castShadow>
        <meshStandardMaterial color="#8B4513" roughness={0.7} />
      </Box>
      
      {/* Table Legs */}
      <Box args={[0.1, 1, 0.1]} position={[-0.85, 0.5, -0.65]} castShadow>
        <meshStandardMaterial color="#654321" />
      </Box>
      <Box args={[0.1, 1, 0.1]} position={[0.85, 0.5, -0.65]} castShadow>
        <meshStandardMaterial color="#654321" />
      </Box>
      <Box args={[0.1, 1, 0.1]} position={[-0.85, 0.5, 0.65]} castShadow>
        <meshStandardMaterial color="#654321" />
      </Box>
      <Box args={[0.1, 1, 0.1]} position={[0.85, 0.5, 0.65]} castShadow>
        <meshStandardMaterial color="#654321" />
      </Box>
    </group>
  );
};
