import { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface ClusterTopology3DProps {
  visible: boolean;
  focusLayer: 'cluster' | 'kernel';
}

function DemandInvalidator({ visible, focusLayer }: ClusterTopology3DProps) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (visible) {
      invalidate();
    }
  }, [visible, focusLayer, invalidate]);
  return null;
}

function ClusterMeshes({ focusLayer }: { focusLayer: 'cluster' | 'kernel' }) {
  const shardPositions: Array<[number, number, number]> = [
    [-2.2, 0.75, 0],
    [0, 0.75, 0],
    [2.2, 0.75, 0],
  ];

  const clusterHighlight = focusLayer === 'cluster';
  const kernelHighlight = focusLayer === 'kernel';

  return (
    <group>
      {/* 3 Shard Pods (3 replicas each) */}
      {shardPositions.map((pos, sIdx) => (
        <group key={sIdx} position={pos}>
          <mesh>
            <boxGeometry args={[1.45, 1.15, 1.15]} />
            <meshStandardMaterial
              color={clusterHighlight ? '#162432' : '#11161D'}
              emissive={clusterHighlight ? '#0e3a4a' : '#061118'}
              roughness={0.45}
              metalness={0.3}
              transparent
              opacity={0.86}
            />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(1.46, 1.16, 1.16)]} />
            <lineBasicMaterial color={sIdx === 0 ? '#22D3EE' : '#34D399'} />
          </lineSegments>

          {/* 3 replica nodes inside pod */}
          {[
            [-0.36, 0.22, 0.24],
            [0.36, 0.22, -0.2],
            [0, -0.24, 0],
          ].map((np, nIdx) => (
            <mesh key={nIdx} position={np as [number, number, number]}>
              <sphereGeometry args={[0.13, 14, 14]} />
              <meshStandardMaterial
                color={nIdx === 0 ? '#22D3EE' : '#8E9BAE'}
                emissive={nIdx === 0 ? '#22D3EE' : '#1e293b'}
                emissiveIntensity={nIdx === 0 ? 0.55 : 0.15}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Kernel & Storage Bus below */}
      <group position={[0, -0.85, 0]}>
        <mesh>
          <boxGeometry args={[6.1, 0.45, 1.6]} />
          <meshStandardMaterial
            color={kernelHighlight ? '#113028' : '#0f1720'}
            emissive={kernelHighlight ? '#124235' : '#091118'}
            roughness={0.5}
            metalness={0.4}
          />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(6.12, 0.46, 1.62)]} />
          <lineBasicMaterial color={kernelHighlight ? '#34D399' : '#3b4a5e'} />
        </lineSegments>
      </group>
    </group>
  );
}

export default function ClusterTopology3D({ visible, focusLayer }: ClusterTopology3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}>
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [0, 1.7, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={1.1} color="#EDF1F5" />
        <pointLight position={[-3, 2, 3]} intensity={0.8} color="#22D3EE" />
        <ClusterMeshes focusLayer={focusLayer} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.65}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
        />
        <DemandInvalidator visible={visible} focusLayer={focusLayer} />
      </Canvas>
    </div>
  );
}
