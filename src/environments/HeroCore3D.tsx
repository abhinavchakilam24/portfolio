import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface HeroCore3DProps {
  visible: boolean;
}

function DemandPulse({ visible }: { visible: boolean }) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);
  return null;
}

function ConsensusCore({ visible }: { visible: boolean }) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!visible) return;
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.35;
    if (innerCoreRef.current) innerCoreRef.current.rotation.y += delta * 0.45;
  });

  const nodes: Array<[number, number, number]> = [
    [1.65, 0.3, 0],
    [-0.82, 0.3, 1.43],
    [-0.82, 0.3, -1.43],
    [0, -1.25, 0.95],
    [0, -1.25, -0.95],
  ];

  return (
    <group>
      {/* Central machined hardware chassis */}
      <mesh ref={innerCoreRef}>
        <octahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial
          color="#162834"
          emissive="#0d4b5e"
          emissiveIntensity={0.65}
          metalness={0.5}
          roughness={0.25}
        />
      </mesh>
      <lineSegments>
        <edgesGeometry args={[new THREE.OctahedronGeometry(0.95, 0)]} />
        <lineBasicMaterial color="#22d3ee" />
      </lineSegments>

      {/* Orbital consensus ring */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.6, 0.2, 0]}>
        <torusGeometry args={[1.65, 0.045, 14, 48]} />
        <meshStandardMaterial color="#ffb000" emissive="#664400" metalness={0.6} roughness={0.25} />
      </mesh>

      {/* Quorum nodes */}
      {nodes.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial
            color={idx === 0 ? '#39d353' : '#f2ecdf'}
            emissive={idx === 0 ? '#1b6629' : '#26231d'}
            metalness={0.35}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroCore3D({ visible }: HeroCore3DProps) {
  return (
    <Canvas
      frameloop={visible ? 'always' : 'demand'}
      dpr={[1, 2]}
      camera={{ position: [0, 0.8, 4.9], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 5, 5]} intensity={1.3} color="#f2ecdf" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#22d3ee" />
      <ConsensusCore visible={visible} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.8}
        enableDamping
        dampingFactor={0.08}
      />
      <DemandPulse visible={visible} />
    </Canvas>
  );
}
