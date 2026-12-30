import React, { useEffect, useRef } from 'react';

/**
 * Animated Translucent Flowing Ribbons Canvas:
 * Silky, undulating pastel ribbons in lavender, soft blush pink, and warm sunlight gold.
 * Creates an ethereal sense of floating silk fabric flowing behind page content.
 */
export const FlowingRibbonsCanvas: React.FC<{ theme?: string }> = ({ theme = 'landing' }) => {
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

    interface RibbonLayer {
      baseY: number;
      amplitude: number;
      frequency: number;
      speed: number;
      phase: number;
      thickness: number;
      colorStart: string;
      colorMid: string;
      colorEnd: string;
      opacity: number;
    }

    const ribbons: RibbonLayer[] = [
      // Top delicate lavender silk wave
      {
        baseY: height * 0.22,
        amplitude: 55,
        frequency: 0.0018,
        speed: 0.008,
        phase: 0,
        thickness: 90,
        colorStart: 'rgba(216, 180, 254, ',
        colorMid: 'rgba(232, 121, 249, ',
        colorEnd: 'rgba(251, 207, 232, ',
        opacity: 0.28,
      },
      // Central blush rose ribbon
      {
        baseY: height * 0.52,
        amplitude: 75,
        frequency: 0.0014,
        speed: -0.006,
        phase: 2.5,
        thickness: 120,
        colorStart: 'rgba(244, 114, 182, ',
        colorMid: 'rgba(192, 132, 252, ',
        colorEnd: 'rgba(254, 240, 138, ',
        opacity: 0.22,
      },
      // Lower butter-yellow & lilac wave
      {
        baseY: height * 0.78,
        amplitude: 60,
        frequency: 0.002,
        speed: 0.009,
        phase: 4.8,
        thickness: 100,
        colorStart: 'rgba(254, 240, 138, ',
        colorMid: 'rgba(244, 114, 182, ',
        colorEnd: 'rgba(192, 132, 252, ',
        opacity: 0.18,
      },
    ];

    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 1;
      ctx.clearRect(0, 0, width, height);

      ribbons.forEach(r => {
        ctx.save();
        ctx.beginPath();

        const grad = ctx.createLinearGradient(0, r.baseY - r.amplitude, width, r.baseY + r.amplitude);
        grad.addColorStop(0, `${r.colorStart}${r.opacity})`);
        grad.addColorStop(0.5, `${r.colorMid}${r.opacity * 1.2})`);
        grad.addColorStop(1, `${r.colorEnd}${r.opacity})`);

        // Draw upper edge
        ctx.moveTo(0, r.baseY + Math.sin(t * r.speed + r.phase) * r.amplitude);
        for (let x = 0; x <= width; x += 15) {
          const y = r.baseY + Math.sin(x * r.frequency + t * r.speed + r.phase) * r.amplitude;
          ctx.lineTo(x, y);
        }

        // Draw lower edge with thickness variation
        for (let x = width; x >= 0; x -= 15) {
          const wave2 = Math.cos(x * r.frequency * 1.3 + t * r.speed * 0.8 + r.phase);
          const y = r.baseY + r.thickness + wave2 * (r.amplitude * 0.7);
          ctx.lineTo(x, y);
        }

        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(168, 85, 247, 0.12)';
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.restore();
      });
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full"
      style={{ opacity: 0.85 }}
    />
  );
};
