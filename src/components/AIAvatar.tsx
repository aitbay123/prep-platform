"use client";

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AIAvatarProps {
    audioDataArray: Uint8Array | null;
    isSpeaking: boolean;
}

export default function AIAvatar({ audioDataArray, isSpeaking }: AIAvatarProps) {
    const meshRef = useRef<THREE.Group>(null);
    const jawRef = useRef<THREE.Group>(null);
    const eyeLeftRef = useRef<THREE.Mesh>(null);
    const eyeRightRef = useRef<THREE.Mesh>(null);

    useFrame((state) => {
        let volume = 0;
        if (audioDataArray && isSpeaking) {
            let sum = 0;
            for (let i = 0; i < audioDataArray.length; i++) {
                sum += audioDataArray[i];
            }
            volume = sum / audioDataArray.length; // 0 to 255
        }

        const normalizedVolume = Math.min(volume / 255, 1);

        // Procedural Robot Head Animation
        // Animate jaw moving down when speaking
        if (jawRef.current) {
            const targetJawY = -0.5 - (normalizedVolume * 0.4);
            jawRef.current.position.y = THREE.MathUtils.lerp(jawRef.current.position.y, targetJawY, 0.3);
        }

        // Animate eyes glowing and blinking slightly
        const time = state.clock.getElapsedTime();
        const glow = 0.5 + normalizedVolume * 2 + Math.sin(time * 4) * 0.1;

        if (eyeLeftRef.current?.material instanceof THREE.MeshStandardMaterial) {
            eyeLeftRef.current.material.emissiveIntensity = glow;
        }
        if (eyeRightRef.current?.material instanceof THREE.MeshStandardMaterial) {
            eyeRightRef.current.material.emissiveIntensity = glow;
        }

        // Hover effect for the whole head
        if (meshRef.current) {
            meshRef.current.position.y = Math.sin(time) * 0.1;
        }
    });

    // Procedural Robot Head
    return (
        <group ref={meshRef} position={[0, -0.2, 0]}>
            {/* Main Head Dome */}
            <mesh position={[0, 0.5, 0]}>
                <boxGeometry args={[1.5, 1.2, 1.5]} />
                <meshStandardMaterial color={0x222222} roughness={0.4} metalness={0.8} />
            </mesh>

            {/* Glowing Eyes */}
            <mesh ref={eyeLeftRef} position={[-0.35, 0.6, 0.76]}>
                <capsuleGeometry args={[0.1, 0.2, 4, 8]} />
                <meshStandardMaterial color={0xffffff} emissive={0x4338ca} emissiveIntensity={1} />
            </mesh>
            <mesh ref={eyeRightRef} position={[0.35, 0.6, 0.76]}>
                <capsuleGeometry args={[0.1, 0.2, 4, 8]} />
                <meshStandardMaterial color={0xffffff} emissive={0x4338ca} emissiveIntensity={1} />
            </mesh>

            {/* Antenna */}
            <mesh position={[0, 1.3, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.5]} />
                <meshStandardMaterial color={0x555555} metalness={1} />
            </mesh>
            <mesh position={[0, 1.55, 0]}>
                <sphereGeometry args={[0.15]} />
                <meshStandardMaterial color={0xef4444} emissive={0xef4444} emissiveIntensity={isSpeaking ? 2 : 0.5} />
            </mesh>

            {/* Moving Jaw */}
            <group ref={jawRef} position={[0, -0.5, 0]}>
                <mesh position={[0, 0.3, 0.1]}>
                    <boxGeometry args={[1.3, 0.5, 1.3]} />
                    <meshStandardMaterial color={0x333333} roughness={0.5} metalness={0.9} />
                </mesh>
                {/* Mouth speaker grill */}
                <mesh position={[0, 0.3, 0.76]}>
                    <boxGeometry args={[0.8, 0.2, 0.05]} />
                    <meshStandardMaterial color={0x000000} roughness={0.9} />
                </mesh>
            </group>
        </group>
    );
}
