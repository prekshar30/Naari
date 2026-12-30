import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Canvas3DTheme = 'landing' | 'cycle' | 'pcos' | 'sleep' | 'vitality' | 'clinical';

interface Floating3DCanvasProps {
  theme?: Canvas3DTheme;
  className?: string;
  intensity?: 'subtle' | 'medium' | 'vibrant';
  interactive?: boolean;
}

export const Floating3DCanvas: React.FC<Floating3DCanvasProps> = ({
  theme = 'landing',
  className = '',
  intensity = 'medium',
  interactive = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check prefers-reduced-motion
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let animationFrameId: number;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 24;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 2. Lights based on theme
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xd8b4fe, 1.4); // Lavender
    dirLight1.position.set(10, 15, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf472b6, 1.0); // Blush Pink
    dirLight2.position.set(-10, -10, 8);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xfef08a, 1.2, 50); // Soft Butter Yellow
    pointLight.position.set(0, 5, 5);
    scene.add(pointLight);

    // 3. Theme-specific Color Palettes
    let primaryColor = 0xa78bfa; // Lavender
    let secondaryColor = 0xf472b6; // Pink
    let accentColor = 0xfde047; // Butter Yellow

    if (theme === 'sleep') {
      primaryColor = 0x6366f1; // Indigo / Night
      secondaryColor = 0x8b5cf6; // Deep Lavender
      accentColor = 0xc4b5fd; // Starlight Lilac
    } else if (theme === 'pcos') {
      primaryColor = 0xec4899; // Rose
      secondaryColor = 0xa855f7; // Purple
      accentColor = 0xf59e0b; // Metabolic Amber
    } else if (theme === 'cycle') {
      primaryColor = 0xd946ef; // Orchid Fuchsia
      secondaryColor = 0x8b5cf6; // Lavender
      accentColor = 0xf43f5e; // Rose Red
    } else if (theme === 'clinical') {
      primaryColor = 0x818cf8; // Soft Periwinkle
      secondaryColor = 0xc084fc; // Soft Lilac
      accentColor = 0x34d399; // Emerald / Vitality
    }

    // 4. Procedural 3D Petals & Geometric Blooms
    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);

    // Create organic curved petal geometry
    const createPetalGeometry = () => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.bezierCurveTo(0.6, 0.8, 0.8, 1.8, 0, 2.8);
      shape.bezierCurveTo(-0.8, 1.8, -0.6, 0.8, 0, 0);

      const extrudeSettings = {
        depth: 0.12,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.08,
        bevelThickness: 0.08,
      };
      return new THREE.ExtrudeGeometry(shape, extrudeSettings);
    };

    const petalGeo = createPetalGeometry();
    const sphereGeo = new THREE.SphereGeometry(0.7, 32, 32);
    const torusGeo = new THREE.TorusGeometry(1.2, 0.25, 16, 48);

    const petalCount = intensity === 'vibrant' ? 24 : intensity === 'medium' ? 16 : 10;
    const floatingElements: {
      mesh: THREE.Mesh;
      rotSpeedX: number;
      rotSpeedY: number;
      rotSpeedZ: number;
      floatSpeed: number;
      floatOffset: number;
      originalY: number;
      originalX: number;
    }[] = [];

    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: primaryColor,
        roughness: 0.2,
        metalness: 0.1,
        transmission: 0.6,
        thickness: 0.8,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
        transparent: true,
        opacity: 0.88,
      }),
      new THREE.MeshPhysicalMaterial({
        color: secondaryColor,
        roughness: 0.25,
        metalness: 0.05,
        transmission: 0.65,
        thickness: 0.7,
        clearcoat: 0.9,
        transparent: true,
        opacity: 0.85,
      }),
      new THREE.MeshPhysicalMaterial({
        color: accentColor,
        roughness: 0.18,
        metalness: 0.2,
        transmission: 0.55,
        thickness: 0.9,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.9,
      }),
    ];

    for (let i = 0; i < petalCount; i++) {
      let geo: THREE.BufferGeometry = petalGeo;
      if (i % 4 === 1) geo = sphereGeo;
      if (i % 4 === 3) geo = torusGeo;

      const mat = materials[i % materials.length];
      const mesh = new THREE.Mesh(geo, mat);

      const spreadX = 22;
      const spreadY = 16;
      const spreadZ = 12;

      mesh.position.set(
        (Math.random() - 0.5) * spreadX,
        (Math.random() - 0.5) * spreadY,
        (Math.random() - 0.5) * spreadZ - 2
      );

      const scale = 0.6 + Math.random() * 0.9;
      mesh.scale.set(scale, scale, scale);

      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      objectsGroup.add(mesh);

      floatingElements.push({
        mesh,
        rotSpeedX: (Math.random() - 0.5) * 0.015,
        rotSpeedY: (Math.random() - 0.5) * 0.018,
        rotSpeedZ: (Math.random() - 0.5) * 0.012,
        floatSpeed: 0.0012 + Math.random() * 0.0015,
        floatOffset: Math.random() * Math.PI * 2,
        originalY: mesh.position.y,
        originalX: mesh.position.x,
      });
    }

    // 5. Ambient Stardust Particles
    const particleCount = intensity === 'vibrant' ? 120 : 70;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 35;
      particlePositions[i + 1] = (Math.random() - 0.5) * 25;
      particlePositions[i + 2] = (Math.random() - 0.5) * 20;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 6. Mouse parallax tracking
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation loop
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse damping
      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;

      objectsGroup.rotation.y = currentMouseX * 0.35 + elapsedTime * 0.03;
      objectsGroup.rotation.x = currentMouseY * 0.25;

      particles.rotation.y = elapsedTime * 0.015;

      // Animate floating elements
      for (let i = 0; i < floatingElements.length; i++) {
        const item = floatingElements[i];
        item.mesh.rotation.x += item.rotSpeedX;
        item.mesh.rotation.y += item.rotSpeedY;
        item.mesh.rotation.z += item.rotSpeedZ;

        item.mesh.position.y =
          item.originalY + Math.sin(elapsedTime * 1.5 + item.floatOffset) * 0.9;
        item.mesh.position.x =
          item.originalX + Math.cos(elapsedTime * 0.8 + item.floatOffset) * 0.4;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      // Cleanup WebGL resources
      renderer.dispose();
      petalGeo.dispose();
      sphereGeo.dispose();
      torusGeo.dispose();
      particleGeometry.dispose();
      materials.forEach(m => m.dispose());
      particleMaterial.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme, intensity, interactive]);

  return (
    <div
      ref={mountRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
};
