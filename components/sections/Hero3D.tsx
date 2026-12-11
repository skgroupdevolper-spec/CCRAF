"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, Torus, Icosahedron } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group } from "three";

function readVar(n: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fallback;
}

function Scene() {
  const g = useRef<Group>(null);
  const c = useMemo(() => ({
    p: readVar("--c-primary", "#f97316"), s: readVar("--c-secondary", "#0d9488"),
    a: readVar("--c-accent", "#db2777"), h: readVar("--c-highlight", "#7c3aed"),
  }), []);
  useFrame((state) => {
    if (!g.current) return;
    const { x, y } = state.pointer;
    g.current.rotation.y += (x * 0.35 - g.current.rotation.y) * 0.04;
    g.current.rotation.x += (-y * 0.2 - g.current.rotation.x) * 0.04;
  });
  return (
    <group ref={g}>
      <Float speed={1.6} rotationIntensity={0.6} floatIntensity={1.2}>
        <Sphere args={[0.62, 96, 96]} position={[-1.75, -1.25, 0.6]}>
          <MeshDistortMaterial color={c.p} distort={0.42} speed={1.8} roughness={0.15} metalness={0.15} />
        </Sphere>
      </Float>
      <Float speed={2.2} rotationIntensity={1.4} floatIntensity={1.6}>
        <Torus args={[0.55, 0.18, 32, 96]} position={[1.9, 1.1, -0.4]} rotation={[0.8, 0.3, 0]}>
          <meshStandardMaterial color={c.s} roughness={0.25} metalness={0.3} />
        </Torus>
      </Float>
      <Float speed={2.6} rotationIntensity={2} floatIntensity={2}>
        <Icosahedron args={[0.42, 0]} position={[-1.95, -0.9, 0.3]}>
          <meshStandardMaterial color={c.a} roughness={0.3} flatShading />
        </Icosahedron>
      </Float>
      <Float speed={3} floatIntensity={2.4}>
        <Sphere args={[0.24, 32, 32]} position={[-1.5, 1.35, 0.6]}>
          <meshStandardMaterial color={c.h} roughness={0.1} metalness={0.5} />
        </Sphere>
      </Float>
      <Float speed={2} floatIntensity={2}>
        <Sphere args={[0.16, 32, 32]} position={[1.6, -1.3, 0.8]}>
          <meshStandardMaterial color="#facc15" roughness={0.2} />
        </Sphere>
      </Float>
    </group>
  );
}

export default function Hero3D() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 5.2], fov: 45 }} gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-4, -2, 3]} intensity={1.2} color="#ffffff" />
      <Scene />
    </Canvas>
  );
}
