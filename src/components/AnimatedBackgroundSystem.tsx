import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface AnimatedBackgroundSystemProps {
  theme?: 'landing' | 'cycle' | 'pcos' | 'sleep' | 'vitality' | 'clinical';
  showParticles?: boolean;
}

/**
 * Unified Animated Background System:
 * - Fluid multi-layered moving gradients (lavender, blush pink, soft butter-yellow)
 * - Hardware-accelerated Three.js WebGL particle field & drifting organic blooms
 * - Responsive mouse parallax tracking
 * - Strictly pointer-events-none -z-10 behind content
 */
export const AnimatedBackgroundSystem: React.FC<AnimatedBackgroundSystemProps> = ({
  theme = 'landing',
  showParticles = true,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showParticles || !canvasRef.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const container = canvasRef.current;
    let animId: number;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // Theme color palettes
    const palette = {
      landing: [0xc084fc, 0xf472b6, 0xfde047, 0xa78bfa],
      cycle: [0xf43f5e, 0xa855f7, 0xfbbf24, 0xec4899],
      pcos: [0xf472b6, 0xa855f7, 0xf59e0b, 0x38bdf8],
      sleep: [0x6366f1, 0x8b5cf6, 0xc4b5fd, 0xe0e7ff],
      vitality: [0x34d399, 0xf59e0b, 0xc084fc, 0xf472b6],
      clinical: [0x818cf8, 0x38bdf8, 0xc084fc, 0x34d399],
    }[theme] || [0xc084fc, 0xf472b6, 0xfde047];

    // Create 35 floating 3D spheres & orbs
    const sphereGroup = new THREE.Group();
    scene.add(sphereGroup);

    const spheres: Array<{ mesh: THREE.Mesh; rotSpeed: number; floatSpeed: number; initialY: number; phase: number }> = [];
    const sphereGeo = new THREE.SphereGeometry(1, 16, 16);

    for (let i = 0; i < 28; i++) {
      const color = palette[i % palette.length];
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.18 + (i % 3) * 0.08,
      });

      const mesh = new THREE.Mesh(sphereGeo, mat);
      const scale = 0.4 + Math.random() * 1.6;
      mesh.scale.set(scale, scale, scale);

      mesh.position.set(
        (Math.random() - 0.5) * 55,
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 20 - 5
      );

      sphereGroup.add(mesh);
      spheres.push({
        mesh,
        rotSpeed: (Math.random() - 0.5) * 0.015,
        floatSpeed: 0.005 + Math.random() * 0.01,
        initialY: mesh.position.y,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Gentle mouse tracking
    let targetX = 0;
    let targetY = 0;
    const handleMouseMove = (e: MouseEvent) => {
      targetX = ((e.clientX / window.innerWidth) - 0.5) * 4;
      targetY = -((e.clientY / window.innerHeight) - 0.5) * 4;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let clock = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.015;

      // Parallax easing
      camera.position.x += (targetX - camera.position.x) * 0.03;
      camera.position.y += (targetY - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      // Sphere float oscillation
      spheres.forEach((s) => {
        s.mesh.position.y = s.initialY + Math.sin(clock * s.floatSpeed * 60 + s.phase) * 2.5;
        s.mesh.rotation.x += s.rotSpeed;
        s.mesh.rotation.y += s.rotSpeed;
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      sphereGeo.dispose();
    };
  }, [theme, showParticles]);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none">
      {/* 1. Fluid Ambient Gradient Blobs */}
      <div className="absolute -top-[25%] -left-[15%] w-[65vw] h-[65vw] max-w-[850px] max-h-[850px] rounded-full bg-gradient-to-br from-purple-200/50 via-pink-100/40 to-transparent blur-[120px] animate-pulse duration-[12000ms]" />
      <div className="absolute top-[25%] -right-[15%] w-[60vw] h-[60vw] max-w-[750px] max-h-[750px] rounded-full bg-gradient-to-bl from-amber-100/45 via-rose-100/40 to-transparent blur-[110px] animate-pulse duration-[10000ms]" />
      <div className="absolute -bottom-[20%] left-[20%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full bg-gradient-to-tr from-fuchsia-100/50 via-purple-100/35 to-transparent blur-[130px] animate-pulse duration-[14000ms]" />

      {/* 2. Three.js WebGL Interactive Particle Canvas */}
      <div ref={canvasRef} className="absolute inset-0 w-full h-full opacity-60" />

      {/* 3. Subtle Frosted Glass Grain Texture Overlay */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
        style={{
          backgroundImage: `radial-gradient(#000 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
        }}
      />
    </div>
  );
};
