import { useEffect, useRef, useState } from 'react';

interface HotSpot {
  id: string;
  lat: number;
  lng: number;
  intensity: number;  // 0-1
  label: string;
  txCount: number;
}

interface Arc {
  from: { lat: number; lng: number };
  to: { lat: number; lng: number };
  intensity: number;
}

// Static seed data — replace with API when available
const SEED_HOTSPOTS: HotSpot[] = [
  { id: 'us-east', lat: 40.7, lng: -74.0, intensity: 0.9, label: 'US-EAST', txCount: 42301 },
  { id: 'london', lat: 51.5, lng: -0.1, intensity: 0.75, label: 'LONDON', txCount: 31200 },
  { id: 'singapore', lat: 1.35, lng: 103.8, intensity: 0.85, label: 'SINGAPORE', txCount: 38900 },
  { id: 'tokyo', lat: 35.6, lng: 139.7, intensity: 0.6, label: 'TOKYO', txCount: 24100 },
  { id: 'dubai', lat: 25.2, lng: 55.3, intensity: 0.7, label: 'DUBAI', txCount: 28800 },
  { id: 'zurich', lat: 47.4, lng: 8.5, intensity: 0.5, label: 'ZURICH', txCount: 19400 },
  { id: 'hk', lat: 22.3, lng: 114.2, intensity: 0.65, label: 'HONG KONG', txCount: 26700 },
  { id: 'moscow', lat: 55.7, lng: 37.6, intensity: 0.45, label: 'MOSCOW', txCount: 15200 },
];

export default function GeoPropagationMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const [hoveredSpot, setHoveredSpot] = useState<HotSpot | null>(null);
  const tickRef = useRef(0);

  // Convert lat/lng to canvas x/y (simple equirectangular projection)
  const project = (lat: number, lng: number, w: number, h: number) => ({
    x: ((lng + 180) / 360) * w,
    y: ((90 - lat) / 180) * h,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    canvas.width = W;
    canvas.height = H;

    // Pulsing rings state per hotspot
    const rings: Map<string, { radius: number; alpha: number }[]> = new Map(
      SEED_HOTSPOTS.map(s => [s.id, []])
    );

    function drawFrame() {
      tickRef.current++;
      ctx!.clearRect(0, 0, W, H);

      // ── Background world map (simplified SVG-path style continent outlines)
      // Draw a minimal grid to represent the globe
      ctx!.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx!.lineWidth = 0.5;
      // Longitude lines
      for (let lng = -180; lng <= 180; lng += 30) {
        const x = ((lng + 180) / 360) * W;
        ctx!.beginPath();
        ctx!.moveTo(x, 0);
        ctx!.lineTo(x, H);
        ctx!.stroke();
      }
      // Latitude lines
      for (let lat = -90; lat <= 90; lat += 30) {
        const y = ((90 - lat) / 180) * H;
        ctx!.beginPath();
        ctx!.moveTo(0, y);
        ctx!.lineTo(W, y);
        ctx!.stroke();
      }

      // ── Propagation arcs between hotspots
      const arcPairs: [number, number][] = [
        [0, 1], [0, 2], [1, 2], [2, 3], [2, 6], [0, 4], [1, 5], [3, 6]
      ];
      arcPairs.forEach(([fromIdx, toIdx]) => {
        const from = project(SEED_HOTSPOTS[fromIdx].lat, SEED_HOTSPOTS[fromIdx].lng, W, H);
        const to = project(SEED_HOTSPOTS[toIdx].lat, SEED_HOTSPOTS[toIdx].lng, W, H);
        const progress = ((tickRef.current * 0.5 + fromIdx * 40) % 100) / 100;
        
        const cpX = (from.x + to.x) / 2;
        const cpY = Math.min(from.y, to.y) - 40;

        // Static arc line
        ctx!.beginPath();
        ctx!.moveTo(from.x, from.y);
        ctx!.quadraticCurveTo(cpX, cpY, to.x, to.y);
        ctx!.strokeStyle = 'rgba(16, 185, 129, 0.12)';
        ctx!.lineWidth = 1;
        ctx!.stroke();

        // Moving pulse dot along arc
        const t = progress;
        const px = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * cpX + t * t * to.x;
        const py = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * cpY + t * t * to.y;
        
        ctx!.beginPath();
        ctx!.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx!.fillStyle = '#10b981';
        ctx!.fill();
      });

      // ── Hotspot nodes
      SEED_HOTSPOTS.forEach((spot) => {
        const { x, y } = project(spot.lat, spot.lng, W, H);
        const r = 4 + spot.intensity * 4;

        // Add new ring every 60 frames
        if (tickRef.current % 60 === SEED_HOTSPOTS.indexOf(spot) * 8) {
          const spotRings = rings.get(spot.id)!;
          spotRings.push({ radius: r, alpha: 0.8 });
          if (spotRings.length > 4) spotRings.shift();
        }

        // Draw expanding rings
        const spotRings = rings.get(spot.id)!;
        spotRings.forEach(ring => {
          ring.radius += 0.4;
          ring.alpha *= 0.97;
          ctx!.beginPath();
          ctx!.arc(x, y, ring.radius, 0, Math.PI * 2);
          ctx!.strokeStyle = `rgba(16, 185, 129, ${ring.alpha * spot.intensity})`;
          ctx!.lineWidth = 1;
          ctx!.stroke();
        });

        // Core glow
        const gradient = ctx!.createRadialGradient(x, y, 0, x, y, r * 3);
        gradient.addColorStop(0, `rgba(16, 185, 129, ${0.6 * spot.intensity})`);
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx!.beginPath();
        ctx!.arc(x, y, r * 3, 0, Math.PI * 2);
        ctx!.fillStyle = gradient;
        ctx!.fill();

        // Core dot
        ctx!.beginPath();
        ctx!.arc(x, y, r * 0.6, 0, Math.PI * 2);
        ctx!.fillStyle = '#10b981';
        ctx!.fill();

        // Label
        ctx!.fillStyle = 'rgba(16, 185, 129, 0.7)';
        ctx!.font = '9px monospace';
        ctx!.fillText(spot.label, x + r + 4, y + 3);
      });

      animFrameRef.current = requestAnimationFrame(drawFrame);
    }

    drawFrame();
    return () => cancelAnimationFrame(animFrameRef.current);
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: 260 }}>
      <canvas
        ref={canvasRef}
        style={{ 
          width: '100%', 
          height: '100%',
          borderRadius: 6,
          background: 'linear-gradient(180deg, #060d14 0%, #040a10 100%)',
        }}
      />
      {hoveredSpot && (
        <div style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          background: 'rgba(10, 20, 30, 0.9)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: 4,
          padding: '6px 10px',
          fontSize: 11,
          color: '#e2e8f0',
          letterSpacing: '0.05em',
        }}>
          <span style={{ color: '#10b981' }}>{hoveredSpot.label}</span>
          {' — '}
          {hoveredSpot.txCount.toLocaleString()} TX
        </div>
      )}
    </div>
  );
}
