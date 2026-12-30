import React, { useEffect, useRef } from 'react';

interface Bubble {
  x: number;
  y: number;
  radius: number;
  baseRadius: number;
  speedY: number;
  floatOffset: number;
  floatSpeed: number;
  hue: number;
  opacity: number;
}

/**
 * Iridescent Transparent Glass Bubbles & Pearl Orbs Canvas:
 * Floating soap bubbles with prismatic rainbow sheen, specular glass reflections,
 * soft glowing halos, and gentle interactive cursor avoidance.
 */
export const IridescentBubblesCanvas: React.FC<{ count?: number }> = ({ count = 14 }) => {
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

    // Mouse interactive repulsion
    let mouseX = -9999;
    let mouseY = -9999;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const bubbles: Bubble[] = [];
    for (let i = 0; i < count; i++) {
      const radius = 24 + Math.random() * 45;
      bubbles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        baseRadius: radius,
        speedY: -(0.25 + Math.random() * 0.45), // slowly float upwards
        floatOffset: Math.random() * Math.PI * 2,
        floatSpeed: 0.01 + Math.random() * 0.015,
        hue: 260 + Math.random() * 60, // lavender-pink spectrum
        opacity: 0.45 + Math.random() * 0.35,
      });
    }

    const drawBubble = (b: Bubble) => {
      ctx.save();
      ctx.translate(b.x, b.y);

      // 1. Outer Soft Glow Halo
      const haloGrad = ctx.createRadialGradient(0, 0, b.radius * 0.8, 0, 0, b.radius * 1.35);
      haloGrad.addColorStop(0, `hsla(${b.hue}, 80%, 75%, ${b.opacity * 0.25})`);
      haloGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // 2. Translucent Glass Shell with Prismatic Edge Iridescence
      const shellGrad = ctx.createRadialGradient(
        -b.radius * 0.3,
        -b.radius * 0.3,
        b.radius * 0.2,
        0,
        0,
        b.radius
      );
      shellGrad.addColorStop(0, `rgba(255, 255, 255, ${b.opacity * 0.2})`);
      shellGrad.addColorStop(0.65, `hsla(${b.hue + 20}, 85%, 80%, ${b.opacity * 0.15})`);
      shellGrad.addColorStop(0.9, `hsla(${b.hue - 40}, 90%, 75%, ${b.opacity * 0.45})`);
      shellGrad.addColorStop(1, `hsla(${b.hue}, 80%, 65%, ${b.opacity * 0.65})`);

      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = shellGrad;
      ctx.fill();

      // Thin iridescent stroke rim
      ctx.strokeStyle = `hsla(${b.hue + 15}, 90%, 85%, ${b.opacity * 0.6})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 3. Primary Crescent Specular Highlight (Glass Reflection)
      ctx.beginPath();
      ctx.ellipse(-b.radius * 0.35, -b.radius * 0.38, b.radius * 0.32, b.radius * 0.16, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity * 0.85})`;
      ctx.fill();

      // Secondary tiny spark
      ctx.beginPath();
      ctx.arc(-b.radius * 0.52, -b.radius * 0.2, b.radius * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity * 0.9})`;
      ctx.fill();

      // 4. Subtle Opposite Rim Bounce Highlight (Pearl effect)
      ctx.beginPath();
      ctx.ellipse(b.radius * 0.38, b.radius * 0.38, b.radius * 0.25, b.radius * 0.08, Math.PI / 4, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(45, 95%, 75%, ${b.opacity * 0.5})`; // Butter-yellow soft rim reflection
      ctx.fill();

      ctx.restore();
    };

    let clock = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      clock += 0.015;
      ctx.clearRect(0, 0, width, height);

      bubbles.forEach(b => {
        b.floatOffset += b.floatSpeed;

        // Upward drift + horizontal sine bobbing
        b.y += b.speedY;
        b.x += Math.sin(b.floatOffset) * 0.4;

        // Mouse gentle repulsion
        const dx = b.x - mouseX;
        const dy = b.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120;
          b.x += (dx / dist) * force * 3;
          b.y += (dy / dist) * force * 3;
        }

        // Loop bottom when reaches top
        if (b.y < -b.radius * 2) {
          b.y = height + b.radius * 2;
          b.x = Math.random() * width;
        }

        drawBubble(b);
      });
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full"
      style={{ opacity: 0.85 }}
    />
  );
};
