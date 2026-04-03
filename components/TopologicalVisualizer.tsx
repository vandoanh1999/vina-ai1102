import React, { useRef, useEffect } from 'react';
import { Atom } from 'lucide-react';
import { sphereProjection, torusProjection, computeBetti0 } from '../services/math';

export const TopologicalVisualizer = ({ type, data }: { type: 'sphere' | 'torus' | 'tda', data?: any }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let angle = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
      ctx.lineWidth = 1;

      if (type === 'sphere' || type === 'torus') {
        const points = [];
        const steps = 20;
        for (let i = 0; i < steps; i++) {
          for (let j = 0; j < steps; j++) {
            const theta = (i / steps) * Math.PI * 2;
            const phi = (j / steps) * Math.PI;
            const p = type === 'sphere' ? sphereProjection(phi, theta, 60) : torusProjection(theta, phi, 60, 30);
            
            // Rotate
            const x1 = p.x * Math.cos(angle) - p.z * Math.sin(angle);
            const z1 = p.x * Math.sin(angle) + p.z * Math.cos(angle);
            const y1 = p.y * Math.cos(angle * 0.5) - z1 * Math.sin(angle * 0.5);
            
            // Project
            const scale = 200 / (200 + z1);
            points.push({ x: x1 * scale, y: y1 * scale, z: z1 });
          }
        }

        ctx.beginPath();
        points.forEach((p, i) => {
          if (i % steps === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      } else if (type === 'tda' && data?.points) {
        const betti0 = computeBetti0(data.points, 20);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.8)';
        data.points.forEach((p: any) => {
          ctx.beginPath();
          ctx.arc(p[0] - 100, p[1] - 100, 2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = 'white';
        ctx.font = '10px monospace';
        ctx.fillText(`Betti_0: ${betti0}`, -40, 80);
      }

      ctx.restore();
      angle += 0.01;
      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [type, data]);

  return (
    <div className="my-4 border border-emerald-500/20 rounded-2xl bg-black/60 p-4 flex flex-col items-center shadow-2xl shadow-emerald-500/5">
      <div className="w-full flex items-center justify-between mb-4 px-2">
        <div className="flex items-center gap-2">
          <Atom size={12} className="text-emerald-400 animate-spin-slow" />
          <span className="text-[10px] font-mono text-emerald-400/60 uppercase tracking-widest">Topological Projection: {type}</span>
        </div>
        <div className="flex gap-1">
          <div className="w-1 h-1 rounded-full bg-emerald-500/40" />
          <div className="w-1 h-1 rounded-full bg-emerald-500/20" />
        </div>
      </div>
      <canvas ref={canvasRef} width={250} height={200} className="rounded-lg" />
    </div>
  );
};
