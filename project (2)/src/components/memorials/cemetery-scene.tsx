'use client';

import { Suspense, useState, useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, RoundedBox, Plane, Sky, Ring, useTexture } from '@react-three/drei';
import type { Memorial } from '@/lib/definitions';
import { useRouter } from 'next/navigation';
import Loading from '@/app/loading';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { Vector3, type Mesh, QuadraticBezierCurve3, CubicBezierCurve3 } from 'three';

function Tombstone({ memorial, position }: { memorial: Memorial; position: [number, number, number] }) {
  const router = useRouter();
  const texture = useTexture(memorial.imageUrl);
  const photoMeshRef = useRef<Mesh>(null!);
  const frameMeshRef = useRef<Mesh>(null!);

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();
    const scale = 1 + Math.sin(time * 2) * 0.05; // Pulsates between 0.95 and 1.05
    if (photoMeshRef.current) {
      photoMeshRef.current.scale.set(scale, scale, 1);
    }
    if (frameMeshRef.current) {
      frameMeshRef.current.scale.set(scale, scale, 1);
    }
  });

  const handleClick = () => {
    router.push(`/memorial/${memorial.id}`);
  };

  return (
    <group position={position} onClick={handleClick} onPointerOver={(e) => (document.body.style.cursor = 'pointer')} onPointerOut={(e) => (document.body.style.cursor = 'auto')}>
      <RoundedBox
        args={[1.2, 1.8, 0.2]}
        radius={0.1}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#aaaaaa" roughness={0.4} metalness={0.1} />
      </RoundedBox>

      {/* Frame for the image */}
      <Ring ref={frameMeshRef} args={[0.275, 0.3]} position={[0, 0.5, 0.105]}>
        <meshBasicMaterial color={'#444444'} side={2} />
      </Ring>
      
      <mesh ref={photoMeshRef} position={[0, 0.5, 0.11]}>
        <circleGeometry args={[0.275, 64]} />
        <meshBasicMaterial map={texture} transparent={true} opacity={0.5} />
      </mesh>

      <Text
        position={[0, -0.05, 0.11]}
        fontSize={0.12}
        color="#000000"
        anchorX="center"
        anchorY="middle"
        maxWidth={1}
        textAlign="center"
      >
        {`${memorial.firstName}\n${memorial.lastName}`}
      </Text>
      <Text
        position={[0, -0.25, 0.11]}
        fontSize={0.09}
        color="#000000"
        anchorX="center"
        anchorY="middle"
      >
        {`${memorial.birthDate.split('-')[0]} - ${memorial.deathDate.split('-')[0]}`}
      </Text>
    </group>
  );
}

function Ground() {
  return (
    <Plane args={[400, 400]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -150]} receiveShadow>
      <meshStandardMaterial color="#4a6944" />
    </Plane>
  );
}

function CameraRig({ targetPosition, lookAtPosition }: { targetPosition: Vector3, lookAtPosition: Vector3 }) {
  const { camera } = useThree();
  const animation = useRef<{
    active: boolean;
    progress: number;
    startPos: Vector3;
    endPos: Vector3;
    startLookAt: Vector3;
    endLookAt: Vector3;
    curve: QuadraticBezierCurve3 | CubicBezierCurve3 | null;
  }>({
    active: false,
    progress: 1,
    startPos: camera.position.clone(),
    endPos: camera.position.clone(),
    startLookAt: new Vector3(),
    endLookAt: new Vector3(),
    curve: null,
  });

  useEffect(() => {
    if (camera.position.distanceTo(targetPosition) < 0.01) return;

    const startPos = camera.position.clone();
    const endPos = targetPosition;
    
    const currentLookAt = new Vector3();
    camera.getWorldDirection(currentLookAt).multiplyScalar(10).add(camera.position);

    let curve: QuadraticBezierCurve3 | CubicBezierCurve3 | null = null;
    const distance = startPos.distanceTo(endPos);
    
    const isMovingForwardOrBackward = Math.abs(startPos.z - endPos.z) > 0.1 || endPos.z > startPos.z;
    const isMovingSideways = !isMovingForwardOrBackward && distance > 0.1;

    if (isMovingForwardOrBackward) {
        const midPoint = new Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
        const sideOffset = 1.5;
        
        let side = startPos.x > 0 ? -1 : 1;
        
        const isCentralColumnMove = Math.abs(startPos.x) < 0.1 && Math.abs(endPos.x) < 0.1;
        if(isCentralColumnMove) {
            side = Math.random() > 0.5 ? 1 : -1;
        }

        if (endPos.z > startPos.z) { // Moving backward
            midPoint.y += 0.25;
            midPoint.x += side * sideOffset * 0.5;
        } else { // Moving forward
            midPoint.y += 1.0;
            midPoint.x += side * sideOffset;
        }
        
        curve = new QuadraticBezierCurve3(startPos, midPoint, endPos);
    } else if (isMovingSideways) {
        const midPoint = new Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
        midPoint.z -= 1.5;
        midPoint.y += 0.5;
        curve = new QuadraticBezierCurve3(startPos, midPoint, endPos);
    }

    animation.current = {
      active: true,
      progress: 0,
      startPos,
      endPos,
      startLookAt: currentLookAt,
      endLookAt: lookAtPosition,
      curve,
    };
  }, [targetPosition, lookAtPosition, camera]);

  useFrame((state, delta) => {
    const anim = animation.current;
    if (!anim.active) return;
    
    const speed = 0.35;
    anim.progress = Math.min(anim.progress + delta * speed, 1);
    
    let t = anim.progress;

    if (anim.curve) {
      anim.curve.getPoint(t, camera.position);
    } else {
      camera.position.lerpVectors(anim.startPos, anim.endPos, t);
    }
    
    const lookAtT = Math.sin((t * Math.PI) / 2);
    const nextLookAt = new Vector3().lerpVectors(anim.startLookAt, anim.endLookAt, lookAtT);
    camera.lookAt(nextLookAt);

    if (t >= 1) {
      anim.active = false;
    }
  });

  return null;
}


export function CemeteryScene({ memorials }: { memorials: Memorial[] }) {
  const COLUMNS = 3;
  const SPACING_X = 6;
  const SPACING_Z = 8;
  
  const [selectedMemorialIndex, setSelectedMemorialIndex] = useState(-1);

  const memorialPositions = useMemo(() => {
    return memorials.map((memorial, index) => {
      const row = Math.floor(index / COLUMNS);
      const col = index % COLUMNS;
      const x = (col - (COLUMNS - 1) / 2) * SPACING_X;
      const z = row * -SPACING_Z; // Stretch into the negative z-axis
      return { memorial, position: [x, 0.9, z] as [number, number, number] };
    });
  }, [memorials]);
  
  const { targetPosition, lookAtPosition } = useMemo(() => {
    if (selectedMemorialIndex < 0 || !memorials[selectedMemorialIndex]) {
      // Initial overview position, looking at the cemetery from a distance.
      return { 
        targetPosition: new Vector3(0, 5, SPACING_Z * 2.5), 
        lookAtPosition: new Vector3(0, 1, -SPACING_Z * 2)
      };
    }

    const memorialPosition = new Vector3(...memorialPositions[selectedMemorialIndex].position);
    
    const newLookAtPosition = memorialPosition;
    
    const newTargetPosition = new Vector3(
        memorialPosition.x,
        2.2, // Eye level, raised to be higher than tombstones (which are 1.8 units high)
        memorialPosition.z + SPACING_Z / 2.5 // Positioned in front
    );

    return { targetPosition: newTargetPosition, lookAtPosition: newLookAtPosition };
  }, [selectedMemorialIndex, memorials, memorialPositions]);


  const move = (direction: 'up' | 'down' | 'left' | 'right') => {
     if (direction === 'up' && selectedMemorialIndex === -1) {
      if (memorials.length > 0) setSelectedMemorialIndex(0);
      return;
    }
    if (selectedMemorialIndex === -1) return;

    setSelectedMemorialIndex(prev => {
        if (prev === -1) return 0;
        
        let newIndex = prev;
        switch (direction) {
            case 'up':
                newIndex = prev + COLUMNS;
                break;
            case 'down':
                newIndex = prev - COLUMNS;
                break;
            case 'left':
                if (prev % COLUMNS !== 0) newIndex = prev - 1;
                break;
            case 'right':
                if ((prev + 1) % COLUMNS !== 0 && (prev + 1) < memorials.length) {
                    newIndex = prev + 1;
                }
                break;
        }

        if (newIndex >= 0 && newIndex < memorials.length) {
            return newIndex;
        }
        
        return prev;
    });
  };

  const moveForward = () => move('up');
  const moveBackward = () => move('down');
  const moveLeft = () => move('left');
  const moveRight = () => move('right');
  
  // Resets view if the number of memorials changes to avoid invalid camera positions.
  useEffect(() => {
    setSelectedMemorialIndex(-1);
  }, [memorials]);

  // Button disabled states
  const canMoveForward = selectedMemorialIndex !== -1 && selectedMemorialIndex + COLUMNS < memorials.length;
  const canMoveBackward = selectedMemorialIndex !== -1 && selectedMemorialIndex - COLUMNS >= 0;
  const canMoveLeft = selectedMemorialIndex !== -1 && selectedMemorialIndex % COLUMNS !== 0;
  const canMoveRight = selectedMemorialIndex !== -1 && (selectedMemorialIndex + 1) % COLUMNS !== 0 && (selectedMemorialIndex + 1) < memorials.length;


  return (
    <div className="w-full h-full relative">
      <Suspense fallback={<Loading />}>
        <Canvas dpr={[1, 1.5]} camera={{ fov: 60, position: [0, 5, SPACING_Z * 2.5] }} shadows>
          <Sky sunPosition={[100, 10, 100]} turbidity={3} rayleigh={0.2} mieCoefficient={0.005} mieDirectionalG={0.8} />
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[10, 15, 5]}
            intensity={1.0}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={200}
            shadow-camera-left={-100}
            shadow-camera-right={100}
            shadow-camera-top={100}
            shadow-camera-bottom={-100}
          />
          <fog attach="fog" args={['#4a6944', 150, 400]} />
          
          <Ground />
          
          <Suspense fallback={null}>
            {memorialPositions.map(({ memorial, position }) => (
              <Tombstone key={memorial.id} memorial={memorial} position={position} />
            ))}
          </Suspense>

          <CameraRig targetPosition={targetPosition} lookAtPosition={lookAtPosition} />
        </Canvas>
      </Suspense>

      <div className="absolute bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 z-10 grid grid-cols-3 grid-rows-3 gap-2 w-32 md:w-48">
        <div className="col-start-2">
           <Button size="icon" onClick={moveForward} disabled={memorials.length === 0 || (selectedMemorialIndex !== -1 && !canMoveForward)} aria-label="Move Forward" className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-primary hover:bg-primary/90 shadow-lg w-full">
              <ArrowUp className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
        </div>
        
        <div className="row-start-2">
           <Button size="icon" onClick={moveLeft} disabled={!canMoveLeft} aria-label="Move Left" className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-primary hover:bg-primary/90 shadow-lg w-full">
              <ArrowLeft className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
        </div>

        <div className="row-start-2 col-start-3">
           <Button size="icon" onClick={moveRight} disabled={!canMoveRight} aria-label="Move Right" className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-primary hover:bg-primary/90 shadow-lg w-full">
              <ArrowRight className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
        </div>
        
        <div className="row-start-3 col-start-2">
          <Button size="icon" onClick={moveBackward} disabled={!canMoveBackward} aria-label="Move Backward" className="h-10 w-10 md:h-14 md:w-14 rounded-xl bg-primary hover:bg-primary/90 shadow-lg w-full">
              <ArrowDown className="h-5 w-5 md:h-8 md:w-8" />
          </Button>
        </div>
      </div>
    </div>
  );
}

    