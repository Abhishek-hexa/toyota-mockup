// set up 3D canvas and scene
import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
    Environment,
    CameraControls,
    Lightformer,
    ContactShadows,
    PerformanceMonitor,
} from '@react-three/drei';
import LoadCar from './LoadCar/LoadCar';
import * as THREE from 'three';

const Experience = ({ glbUrl }) => {
    const cameraRef = React.useRef();
    const [boundingBox, setBoundingBox] = useState(new THREE.Box3());
    const [degraded, degrade] = useState(false);

    const [renderComponent, setRenderComponent] = useState(null);

    useEffect(() => {
        if (!glbUrl) return;
        setRenderComponent(null);
        requestAnimationFrame(() =>
            setRenderComponent(
                <LoadCar
                    cameraRef={cameraRef}
                    glbUrl={glbUrl}
                    setBoundingBox={setBoundingBox}
                />,
            ),
        );
    }, [glbUrl]);

    return (
        <Canvas
            gl={{
                antialias: true,
                outputColorSpace: 'srgb',
                gammaFactor: 1.8,
                gammaOutput: true,
                toneMapping: THREE.LinearToneMapping,
                toneMappingExposure: 1.2,
                logarithmicDepthBuffer: true,
            }}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 15], fov: 25 }}>
            <CameraControls ref={cameraRef} />
            <hemisphereLight intensity={0.5} />
            <ContactShadows
                resolution={1024}
                frames={1}
                position={[0, boundingBox.min.y, 0]}
                scale={15}
                blur={1}
                opacity={0.7}
                far={100}
            />
            {/* <Perf position="top-left" /> */}
            <PerformanceMonitor onDecline={() => degrade(true)} />
            <Environment
                preset="city"
                frames={degraded ? 1 : Infinity}
                resolution={512}
                blur={1}>
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, -9]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, -6]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, -3]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, 0]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, 3]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, 6]}
                    scale={[10, 1, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-x={Math.PI / 2}
                    position={[0, 4, 9]}
                    scale={[10, 1, 1]}
                />
                {/* Sides */}
                <Lightformer
                    intensity={2}
                    rotation-y={Math.PI / 2}
                    position={[-50, 2, 0]}
                    scale={[100, 2, 1]}
                />
                <Lightformer
                    intensity={2}
                    rotation-y={-Math.PI / 2}
                    position={[50, 2, 0]}
                    scale={[100, 2, 1]}
                />
                <Lightformers2 />
            </Environment>
            {renderComponent ? renderComponent : null}
        </Canvas>
    );
};

export default Experience;

function Lightformers2({ positions = [2, 0, 2, 0, 2, 0, 2, 0] }) {
    const group = useRef();
    useFrame(
        (state, delta) =>
            (group.current.position.z += delta * 10) > 20 &&
            (group.current.position.z = -60),
    );
    return (
        <>
            {/* Ceiling */}
            <Lightformer
                intensity={0.75}
                rotation-x={Math.PI / 2}
                position={[0, 5, -9]}
                scale={[10, 10, 1]}
            />
            <group rotation={[0, 0.5, 0]}>
                <group ref={group}>
                    {positions.map((x, i) => (
                        <Lightformer
                            key={i}
                            form="circle"
                            intensity={2}
                            rotation={[Math.PI / 2, 0, 0]}
                            position={[x, 4, i * 4]}
                            scale={[3, 1, 1]}
                        />
                    ))}
                </group>
            </group>
            {/* Sides */}
            <Lightformer
                intensity={4}
                rotation-y={Math.PI / 2}
                position={[-5, 1, -1]}
                scale={[20, 0.1, 1]}
            />
            <Lightformer
                rotation-y={Math.PI / 2}
                position={[-5, -1, -1]}
                scale={[20, 0.5, 1]}
            />
            <Lightformer
                rotation-y={-Math.PI / 2}
                position={[10, 1, 0]}
                scale={[20, 1, 1]}
            />
        </>
    );
}
