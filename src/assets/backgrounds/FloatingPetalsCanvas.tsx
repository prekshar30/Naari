import React, { useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  z: number; // depth: 0.3 (far) to 1.4 (near)
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotSpeed: number;
  oscillation: number;
  oscSpeed: number;
  color: string;
  opacity: number;
}

/**
 * Real-time Interactive Falling Sakura Petals:
 * 35-40 organic flower petals drifting across the entire viewport.
 * Features 3D tumbling, air current wind sway, depth-of-field scaling, and mouse breeze reaction.
 */
export const FloatingPetalsCanvas: React.FC<{ count?: number; intensity?: 'gentle' | 'normal' | 'lush' }> = ({
  count = 32,
  intensity = 'normal',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse breeze tracking
    let mouseX = width / 2;
    let mouseY = height / 2;
    let mouseBreezeX = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - mouseX;
      mouseBreezeX = Math.max(-1.5, Math.min(1.5, deltaX * 0.05));
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Palette of delicate petals: lavender, blush rose, soft lilac, ivory peach
    const petalColors = [
      'rgba(244, 114, 182, ', // Pink-400
      'rgba(236, 72, 153, ',  // Pink-500
      'rgba(192, 132, 252, ', // Purple-400
      'rgba(232, 121, 249, ', // Fuchsia-400
      'rgba(253, 186, 116, ', // Orange-300 / Peach
      'rgba(254, 240, 138, ', // Butter Yellow
    ];

    const actualCount = intensity === 'lush' ? count * 1.5 : intensity === 'gentle' ? count * 0.7 : count;
    const petals: Petal[] = [];

    const createPetal = (initialY = Math.random() * height): Petal => {
      const z = 0.35 + Math.random() * 0.95; // depth
      return {
        x: Math.random() * width,
        y: initialY,
        z,
        size: (12 + Math.random() * 16) * z,
        speedX: (-0.4 + Math.random() * 0.8) * z,
        speedY: (0.6 + Math.random() * 1.1) * z,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (-0.015 + Math.random() * 0.03) * z,
        oscillation: Math.random() * Math.PI * 2,
        oscSpeed: 0.015 + Math.random() * 0.02,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        opacity: (0.35 + Math.random() * 0.45) * Math.min(1, z * 1.1),
      };
    };

    for (let i = 0; i < actualCount; i++) {
      petals.push(createPetal());
    }

    // Draw single organic curved petal
    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      // Simulate 3D tilt/tumble via non-uniform scale
      const tiltScaleY = Math.sin(p.oscillation) * 0.7 + 0.3;
      ctx.scale(1, Math.max(0.15, Math.abs(tiltScaleY)));

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(p.size * 0.5, -p.size * 0.4, p.size * 0.9, -p.size * 0.2, p.size, 0);
      ctx.bezierCurveTo(p.size * 0.9, p.size * 0.4, p.size * 0.5, p.size * 0.6, 0, p.size * 0.2);
      ctx.bezierCurveTo(-p.size * 0.3, p.size * 0.1, -p.size * 0.2, -p.size * 0.2, 0, 0);

      const grad = ctx.createLinearGradient(0, -p.size * 0.3, p.size, p.size * 0.4);
      grad.addColorStop(0, `${p.color}${p.opacity})`);
      grad.addColorStop(0.6, `${p.color}${p.opacity * 0.85})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${p.opacity * 0.4})`);

      ctx.fillStyle = grad;
      ctx.shadowColor = 'rgba(168, 85, 247, 0.15)';
      ctx.shadowBlur = p.z > 0.9 ? 8 : 2;
      ctx.fill();

      // Delicate center rib / highlight
      ctx.beginPath();
      ctx.moveTo(p.size * 0.15, 0);
      ctx.quadraticCurveTo(p.size * 0.5, p.size * 0.1, p.size * 0.85, 0);
      ctx.strokeStyle = `rgba(255, 255, 255, ${p.opacity * 0.6})`;
      ctx.lineWidth = 0.8 * p.z;
      ctx.stroke();

      ctx.restore();
    };

    let clock = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.01;
      ctx.clearRect(0, 0, width, height);

      // Dampen mouse breeze
      mouseBreezeX *= 0.96;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.oscillation += p.oscSpeed;
        p.rotation += p.rotSpeed;

        // Drift movement (sinusoidal wind flutter + gentle global left-to-right current)
        const windX = Math.sin(p.oscillation) * 0.6 + 0.3 + mouseBreezeX * 0.5;
        p.x += (p.speedX + windX) * (1 + p.z * 0.5);
        p.y += p.speedY;

        // Wrap around horizontally & vertically
        if (p.y > height + p.size * 2) {
          petals[i] = createPetal(-p.size * 2);
        } else if (p.x > width + p.size * 2) {
          p.x = -p.size * 2;
        } else if (p.x < -p.size * 2) {
          p.x = width + p.size * 2;
        }

        drawPetal(p);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [count, intensity]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full"
      style={{ opacity: 0.9 }}
    />
  );
};
