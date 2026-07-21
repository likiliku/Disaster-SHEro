import { Box } from "@react-three/drei";

interface PlatformProps {
  position: [number, number, number];
  size?: [number, number, number];
  color?: string;
}

export const Platform = ({ position, size = [2, 0.3, 2], color = "#8B7355" }: PlatformProps) => {
  return (
    <Box args={size} position={position} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.8} />
    </Box>
  );
};
