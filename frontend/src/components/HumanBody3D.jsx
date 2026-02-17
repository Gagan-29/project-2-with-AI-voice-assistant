import React, { useState, Suspense, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html, useCursor, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

// --- CONSTANTS & MATERIALS ---

// Skin Colors based on realistic subsurface scattering approximation
// Skin Colors based on realistic subsurface scattering approximation
const SKIN_COLOR_BASE = '#ffdbac'; // Pale/Fair skin base
const SKIN_COLOR_MILD = '#fcd34d'; // Yellow - Mild
const SKIN_COLOR_MODERATE = '#f97316'; // Orange - Moderate
const SKIN_COLOR_SEVERE = '#ef4444'; // Red - Severe
const SKIN_COLOR_HOVER = '#bae6fd'; // Light Blue for interaction hint

// Material factory to ensure consistent realistic skin look
// Material factory to ensure consistent realistic skin look
const useSkinMaterial = (intensity, hovered) => {
    // Determine color based on intensity
    let color = SKIN_COLOR_BASE;
    if (intensity === 1) color = SKIN_COLOR_MILD;
    if (intensity === 2) color = SKIN_COLOR_MODERATE;
    if (intensity === 3) color = SKIN_COLOR_SEVERE;
    if (hovered && intensity === 0) color = SKIN_COLOR_HOVER;

    return new THREE.MeshPhysicalMaterial({
        color: color,
        roughness: 0.4,  // Smooth, slightly matte
        metalness: 0.0,
        reflectivity: 0.5,
        clearcoat: 0.1,  // Slight sheen
        clearcoatRoughness: 0.3,
        envMapIntensity: 0.6,
        transparent: false,
        opacity: 1.0,
        emissive: intensity === 3 ? '#b91c1c' : '#000000', // Glow for severe
        emissiveIntensity: intensity === 3 ? 0.5 : 0,
    });
};

// --- PRIMITIVES ---

// A generic organic part builder
function BodyPart({
    position,
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    geometryType = "sphere",
    args,
    name,
    groupName,
    onSelect,
    intensity = 0, // 0=Off, 1=Mild, 2=Moderate, 3=Severe
    colorOverride
}) {
    const [hovered, setHover] = useState(false);
    useCursor(hovered);

    // If specific color provided (like eyes), use it, otherwise use skin logic
    const material = colorOverride
        ? new THREE.MeshStandardMaterial({ color: colorOverride, roughness: 0.2 })
        : useSkinMaterial(intensity, hovered);

    const handleClick = (e) => {
        e.stopPropagation();
        if (onSelect) onSelect(groupName || name);
    };

    return (
        <mesh
            position={position}
            rotation={rotation}
            scale={scale}
            onClick={handleClick}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
            material={material}

            castShadow
            receiveShadow
        >
            {geometryType === 'sphere' && <sphereGeometry args={args} />}
            {geometryType === 'capsule' && <capsuleGeometry args={args} />}
            {/* Fallback for other types if strictly needed, but we focus on smooth shapes */}
            {geometryType === 'cylinder' && <cylinderGeometry args={args} />}
            {geometryType === 'box' && <boxGeometry args={args} />}
        </mesh>
    );
}

// --- ORGANIC COMPONENTS ---

function OrganicHead({ onSelect, getIntensity }) {
    // Constructed ENTIRELY of Spheres and Capsules for smoothness
    return (
        <group position={[0, 6.0, 0]}>
            {/* -- CRANIUM & FACE BASE -- */}
            {/* Main Skull */}
            <BodyPart geometryType="sphere" args={[0.45, 32, 32]} position={[0, 0.3, -0.05]} scale={[0.9, 1, 1.05]} name="Head" groupName="Head" onSelect={onSelect} intensity={getIntensity('Head')} />
            {/* Lower Face/Jaw */}
            <BodyPart geometryType="sphere" args={[0.38, 32, 32]} position={[0, -0.1, 0.05]} scale={[0.9, 1.15, 0.95]} name="Head" groupName="Head" onSelect={onSelect} intensity={getIntensity('Head')} />

            {/* -- FEATURES -- */}
            {/* Nose (Smooth Capsule) */}
            <BodyPart geometryType="capsule" args={[0.05, 0.2, 4, 8]} position={[0, 0.05, 0.4]} rotation={[0.2, 0, 0]} name="Head" groupName="Head" onSelect={onSelect} intensity={getIntensity('Head')} />

            {/* Ears (Spheres) */}
            <BodyPart geometryType="sphere" args={[0.1]} position={[-0.42, 0.1, 0]} scale={[0.4, 1.2, 0.8]} name="Head" groupName="Head" onSelect={onSelect} intensity={getIntensity('Head')} />
            <BodyPart geometryType="sphere" args={[0.1]} position={[0.42, 0.1, 0]} scale={[0.4, 1.2, 0.8]} name="Head" groupName="Head" onSelect={onSelect} intensity={getIntensity('Head')} />

            {/* Neck (Capsule) - Now distinct from Head */}
            <BodyPart geometryType="capsule" args={[0.18, 0.6, 4, 16]} position={[0, -0.55, -0.05]} name="Throat" groupName="Throat" onSelect={onSelect} intensity={getIntensity('Throat')} />
        </group>
    );
}

function OrganicBody({ onSelectPart, selectedPartsMap }) {
    const getIntensity = (n) => selectedPartsMap[n] || 0;

    // Constructed PURELY of Capsules and Spheres for a "Michelin Man" / "Baymax" smooth style
    return (
        <group position={[0, -3.5, 0]}>
            <OrganicHead onSelect={onSelectPart} getIntensity={getIntensity} />

            {/* --- TORSO --- */}
            <group position={[0, 3.8, 0]}>
                {/* Upper Torso (Chest/Traps) - Large Sphere */}
                <BodyPart geometryType="sphere" args={[0.65, 32, 32]} position={[0, 0.8, 0]} scale={[1.4, 1, 0.8]} name="Chest" groupName="Chest" onSelect={onSelectPart} intensity={getIntensity('Chest')} />

                {/* Mid Torso (Abs/Stomach) - Vertical Capsule */}
                <BodyPart geometryType="capsule" args={[0.55, 1.2, 4, 16]} position={[0, -0.2, 0]} name="Abdomen" groupName="Abdomen" onSelect={onSelectPart} intensity={getIntensity('Abdomen')} />

                {/* Pelvis - Sphere */}
                <BodyPart geometryType="sphere" args={[0.58]} position={[0, -1.1, 0]} scale={[1.1, 0.9, 0.9]} name="Pelvis" groupName="Pelvis" onSelect={onSelectPart} intensity={getIntensity('Pelvis')} />
            </group>

            {/* --- ARMS --- */}
            {/* Left Arm */}
            <group position={[-1.1, 4.5, 0]}>
                {/* Shoulder Joint */}
                <BodyPart geometryType="sphere" args={[0.38]} position={[0, 0, 0]} name="Left Shoulder" groupName="Left Arm" onSelect={onSelectPart} intensity={getIntensity('Left Arm')} />
                {/* Upper Arm Capsule */}
                <BodyPart geometryType="capsule" args={[0.22, 1.0, 4, 16]} position={[-0.1, -0.7, 0]} rotation={[0, 0, 0.2]} name="Left Bicep" groupName="Left Arm" onSelect={onSelectPart} intensity={getIntensity('Left Arm')} />
                {/* Elbow Joint */}
                <BodyPart geometryType="sphere" args={[0.2]} position={[-0.25, -1.4, 0]} name="Left Elbow" groupName="Left Arm" onSelect={onSelectPart} intensity={getIntensity('Left Arm')} />
                {/* Forearm Capsule */}
                <BodyPart geometryType="capsule" args={[0.18, 1.0, 4, 16]} position={[-0.35, -2.0, 0.1]} rotation={[0.2, 0, 0.1]} name="Left Forearm" groupName="Left Arm" onSelect={onSelectPart} intensity={getIntensity('Left Arm')} />
                {/* Hand Sphere (Flattened) */}
                <BodyPart geometryType="sphere" args={[0.22]} position={[-0.45, -2.7, 0.1]} scale={[0.8, 1, 0.5]} name="Left Hand" groupName="Left Hand" onSelect={onSelectPart} intensity={getIntensity('Left Hand')} />
            </group>

            {/* Right Arm (Mirrored) */}
            <group position={[1.1, 4.5, 0]}>
                <BodyPart geometryType="sphere" args={[0.38]} position={[0, 0, 0]} name="Right Shoulder" groupName="Right Arm" onSelect={onSelectPart} intensity={getIntensity('Right Arm')} />
                <BodyPart geometryType="capsule" args={[0.22, 1.0, 4, 16]} position={[0.1, -0.7, 0]} rotation={[0, 0, -0.2]} name="Right Bicep" groupName="Right Arm" onSelect={onSelectPart} intensity={getIntensity('Right Arm')} />
                <BodyPart geometryType="sphere" args={[0.2]} position={[0.25, -1.4, 0]} name="Right Elbow" groupName="Right Arm" onSelect={onSelectPart} intensity={getIntensity('Right Arm')} />
                <BodyPart geometryType="capsule" args={[0.18, 1.0, 4, 16]} position={[0.35, -2.0, 0.1]} rotation={[0.2, 0, -0.1]} name="Right Forearm" groupName="Right Arm" onSelect={onSelectPart} intensity={getIntensity('Right Arm')} />
                <BodyPart geometryType="sphere" args={[0.22]} position={[0.45, -2.7, 0.1]} scale={[0.8, 1, 0.5]} name="Right Hand" groupName="Right Hand" onSelect={onSelectPart} intensity={getIntensity('Right Hand')} />
            </group>

            {/* --- LEGS --- */}
            {/* Left Leg */}
            <group position={[-0.5, 2.0, 0]}>
                {/* Hip Joint */}
                <BodyPart geometryType="sphere" args={[0.35]} position={[0, 0, 0]} name="Left Hip" groupName="Left Leg" onSelect={onSelectPart} intensity={getIntensity('Left Leg')} />
                {/* Thigh Capsule */}
                <BodyPart geometryType="capsule" args={[0.28, 1.4, 4, 16]} position={[0, -0.9, 0]} name="Left Thigh" groupName="Left Leg" onSelect={onSelectPart} intensity={getIntensity('Left Leg')} />
                {/* Knee Joint */}
                <BodyPart geometryType="sphere" args={[0.25]} position={[0, -1.8, 0.05]} name="Left Knee" groupName="Left Leg" onSelect={onSelectPart} intensity={getIntensity('Left Leg')} />
                {/* Calf Capsule */}
                <BodyPart geometryType="capsule" args={[0.24, 1.4, 4, 16]} position={[0, -2.7, -0.05]} name="Left Calf" groupName="Left Leg" onSelect={onSelectPart} intensity={getIntensity('Left Leg')} />
                {/* Foot (Capsule turned horizontal) */}
                <BodyPart geometryType="capsule" args={[0.2, 0.5, 4, 16]} position={[0, -3.6, 0.2]} rotation={[1.5, 0, 0]} scale={[1, 1, 1.2]} name="Left Foot" groupName="Left Foot" onSelect={onSelectPart} intensity={getIntensity('Left Foot')} />
            </group>

            {/* Right Leg */}
            <group position={[0.5, 2.0, 0]}>
                <BodyPart geometryType="sphere" args={[0.35]} position={[0, 0, 0]} name="Right Hip" groupName="Right Leg" onSelect={onSelectPart} intensity={getIntensity('Right Leg')} />
                <BodyPart geometryType="capsule" args={[0.28, 1.4, 4, 16]} position={[0, -0.9, 0]} name="Right Thigh" groupName="Right Leg" onSelect={onSelectPart} intensity={getIntensity('Right Leg')} />
                <BodyPart geometryType="sphere" args={[0.25]} position={[0, -1.8, 0.05]} name="Right Knee" groupName="Right Leg" onSelect={onSelectPart} intensity={getIntensity('Right Leg')} />
                <BodyPart geometryType="capsule" args={[0.24, 1.4, 4, 16]} position={[0, -2.7, -0.05]} name="Right Calf" groupName="Right Leg" onSelect={onSelectPart} intensity={getIntensity('Right Leg')} />
                <BodyPart geometryType="capsule" args={[0.2, 0.5, 4, 16]} position={[0, -3.6, 0.2]} rotation={[1.5, 0, 0]} scale={[1, 1, 1.2]} name="Right Foot" groupName="Right Foot" onSelect={onSelectPart} intensity={getIntensity('Right Foot')} />
            </group>


        </group>
    );
}

// Approximate centers for floating labels
const PART_CENTERS = {
    'Head': [0, 6.3, 0],
    'Throat': [0, 5.5, 0],
    'Chest': [0, 4.5, 0],
    'Abdomen': [0, 2.5, 0],
    'Pelvis': [0, 1.0, 0],
    'Left Arm': [-2, 3.5, 0],
    'Right Arm': [2, 3.5, 0],
    'Left Hand': [-3, 1.5, 0],
    'Right Hand': [3, 1.5, 0],
    'Left Leg': [-1, -1, 0],
    'Right Leg': [1, -1, 0],
    'Left Foot': [-1, -3.5, 0],
    'Right Foot': [1, -3.5, 0],
};

export default function HumanBody3D({ onPartSelect, onClose, selectedPartsMap = {}, focusPart, onFocusComplete }) {

    // Camera Control Logic
    const controlsRef = useRef();

    useEffect(() => {
        if (focusPart && controlsRef.current) {
            // Map body part names to approximate coordinates
            // This is a simple lookup, could be improved with exact positions
            const positions = {
                'Head': [0, 6, 8],
                'Chest': [0, 4, 8],
                'Left Arm': [-3, 4, 6],
                'Right Arm': [3, 4, 6],
                'Abdomen': [0, 2, 8],
                'Left Leg': [-2, 0, 8],
                'Right Leg': [2, 0, 8]
            };

            // Default position if unknown
            const targetPos = positions[focusPart] || [0, 0, 16];

            // Animate camera (simplified, just setting position for now)
            // Real animation would use useFrame or GSAP
            controlsRef.current.object.position.set(...targetPos);
            controlsRef.current.target.set(0, targetPos[1] - 4, 0);
            controlsRef.current.update();

            if (onFocusComplete) setTimeout(onFocusComplete, 1000);
        }
    }, [focusPart, onFocusComplete]);

    const handleSelect = (part) => {
        const currentLevel = selectedPartsMap[part] || 0;
        const nextLevel = (currentLevel + 1) % 4; // Cycle 0->1->2->3->0

        const newMap = { ...selectedPartsMap };
        if (nextLevel === 0) {
            delete newMap[part];
        } else {
            newMap[part] = nextLevel;
        }

        onPartSelect(newMap);
    };

    return (
        <div className="flex flex-col h-full w-full relative bg-slate-900">
            <Canvas camera={{ position: [0, 0, 16], fov: 35 }} shadows className="w-full h-full">
                <Suspense fallback={<Html center><span className="text-white font-bold tracking-widest text-lg animate-pulse">GENERATING HUMAN...</span></Html>}>

                    {/* Lighting designed to make smooth shapes look defined */}
                    <ambientLight intensity={0.5} color="#ffffff" />
                    <spotLight position={[5, 10, 8]} angle={0.4} penumbra={0.5} intensity={1.5} color="#fff0e0" castShadow />
                    <pointLight position={[-8, 0, 5]} intensity={0.8} color="#dbeafe" />
                    <spotLight position={[0, 5, -10]} intensity={1.5} color="#ffffff" />
                    <Environment preset="city" />

                    <OrganicBody onSelectPart={handleSelect} selectedPartsMap={selectedPartsMap} />

                    {/* Floating Labels for Severe Pain */}
                    {/* Floating Labels for Severe Pain */}
                    {Object.entries(selectedPartsMap).map(([part, level]) => {
                        if (level < 3) return null; // Only show strict label for severe/pain detected
                        const pos = PART_CENTERS[part] || [0, 0, 0];
                        return (
                            <Html position={pos} key={part} center zIndexRange={[100, 0]}>
                                <div className="pointer-events-none w-32 flex justify-center">
                                    <div className="bg-red-600/90 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg border border-white/20 animate-bounce whitespace-nowrap">
                                        ⚠️ Pain Detected
                                    </div>
                                </div>
                            </Html>
                        );
                    })}

                    <OrbitControls
                        ref={controlsRef}
                        enablePan={true}
                        enableZoom={true}
                        minDistance={4}
                        maxDistance={25}
                        target={[0, 0, 0]}
                    />

                    <ContactShadows resolution={1024} scale={50} blur={2.5} opacity={0.5} far={10} color="#000000" />
                </Suspense>
            </Canvas>

            {/* Guide Overlay */}
            <div className="absolute top-6 left-6 pointer-events-none opacity-80 hover:opacity-100 transition-opacity">
                <div className="bg-black/50 backdrop-blur-md p-3 rounded-lg border border-white/10">
                    <p className="text-slate-300 text-xs font-mono mb-1">Interactive Body Map</p>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-xs text-slate-400">Select area to log symptoms</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
