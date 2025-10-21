import { useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Text } from '@react-three/drei';
import * as THREE from 'three';
import { Pitch, PITCH_TYPE_COLORS, STRIKE_ZONE } from '../types/mlb';

interface PitchVisualizer3DProps {
  pitches: Pitch[];
  selectedPitch?: Pitch | null;
  onPitchClick?: (pitch: Pitch) => void;
}

function StrikeZoneBox() {
  const { width, top, bottom } = STRIKE_ZONE;
  const height = top - bottom;

  return (
    <group position={[0, (top + bottom) / 2, 0]}>
      {/* Strike zone outline */}
      <mesh>
        <boxGeometry args={[width, height, 0.01]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.2}
          wireframe
        />
      </mesh>

      {/* Strike zone edges */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(width, height, 0.01)]} />
        <lineBasicMaterial color="#00ff00" linewidth={2} />
      </lineSegments>
    </group>
  );
}

function PitchSphere({
  pitch,
  isSelected,
  onClick
}: {
  pitch: Pitch;
  isSelected: boolean;
  onClick: () => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  const position = useMemo(() => {
    // Convert coordinates: pX (horizontal), pZ (vertical)
    // MLB coordinates are in feet from center of strike zone
    const x = pitch.coordinates.pX || 0;
    const y = pitch.coordinates.pZ || 2.5; // Default to middle height
    const z = 0;
    return [x, y, z] as [number, number, number];
  }, [pitch]);

  const color = useMemo(() => {
    if (isSelected) return '#ffffff';
    return PITCH_TYPE_COLORS[pitch.pitchType] || '#888888';
  }, [pitch.pitchType, isSelected]);

  const size = isSelected ? 0.08 : 0.05;

  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <sphereGeometry args={[size, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={isSelected ? 0.8 : 0.3}
      />
    </mesh>
  );
}

function HomePlate() {
  // Home plate is a pentagon
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const width = 17 / 12; // 17 inches in feet
    const depth = 17 / 12;

    s.moveTo(0, 0);
    s.lineTo(width / 2, depth / 2);
    s.lineTo(width / 2, -depth / 2);
    s.lineTo(0, -depth);
    s.lineTo(-width / 2, -depth / 2);
    s.lineTo(-width / 2, depth / 2);
    s.lineTo(0, 0);

    return s;
  }, []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
      <shapeGeometry args={[shape]} />
      <meshStandardMaterial color="#ffffff" />
    </mesh>
  );
}

function AxisLabels() {
  return (
    <>
      <Text
        position={[0, 4.5, 0]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Height (ft)
      </Text>
      <Text
        position={[2, 0, 0]}
        fontSize={0.15}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Horizontal (ft)
      </Text>
    </>
  );
}

export default function PitchVisualizer3D({
  pitches,
  selectedPitch,
  onPitchClick
}: PitchVisualizer3DProps) {
  return (
    <div style={{ width: '100%', height: '600px', background: '#0a0e27' }}>
      <Canvas
        camera={{ position: [5, 2.5, 5], fov: 50 }}
        style={{ background: '#0a0e27' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        {/* Strike zone */}
        <StrikeZoneBox />

        {/* Home plate */}
        <HomePlate />

        {/* Grid */}
        <Grid
          args={[10, 10]}
          cellColor="#444444"
          sectionColor="#666666"
          fadeDistance={25}
          fadeStrength={1}
          position={[0, 0, 0]}
        />

        {/* Pitch spheres */}
        {pitches.map((pitch) => (
          <PitchSphere
            key={pitch.id}
            pitch={pitch}
            isSelected={selectedPitch?.id === pitch.id}
            onClick={() => onPitchClick?.(pitch)}
          />
        ))}

        {/* Axis labels */}
        <AxisLabels />

        {/* Controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          target={[0, 2.5, 0]}
        />
      </Canvas>
    </div>
  );
}
