import { useEffect, useRef } from "react";

/**
 * Subtle animated particle/gradient background.
 * Uses a single canvas with floating "stadium light" particles + drifting gradient blobs.
 */
export function AnimatedBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const particles = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      vx: (Math.random() - 0.5) * 0.0006,
      vy: (Math.random() - 0.5) * 0.0006,
      a: Math.random() * 0.5 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
    }));

    const blobs = [
      { x: 0.2, y: 0.3, r: 320, color: "rgba(0, 255, 156, 0.10)", t: 0 },
      { x: 0.8, y: 0.7, r: 380, color: "rgba(255, 215, 0, 0.07)", t: Math.PI / 2 },
      { x: 0.5, y: 0.5, r: 420, color: "rgba(80, 130, 255, 0.10)", t: Math.PI },
    ];

    const tick = (time: number) => {
      ctx.clearRect(0, 0, w, h);

      // Drifting gradient blobs
      blobs.forEach((b) => {
        const dx = b.x * w + Math.sin(time * 0.00015 + b.t) * 60;
        const dy = b.y * h + Math.cos(time * 0.00012 + b.t) * 50;
        const grad = ctx.createRadialGradient(dx, dy, 0, dx, dy, b.r);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      });

      // Particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.twinkle += 0.02;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
        const alpha = p.a * (0.6 + Math.sin(p.twinkle) * 0.4);
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 156, ${alpha})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "rgba(0, 255, 156, 0.6)";
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="absolute inset-0 h-full w-full pointer-events-none"
    />
  );
}
