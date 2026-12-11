import React, { useEffect, useRef, useState } from 'react';
import { Film, ImageDown, Maximize2, Minimize2, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { SimulationParams } from '../types/simulation';
import { exportLightBallGif } from '../utils/gifEncoder';
import { computeDotColor } from '../utils/colorPalette';

interface LightBallCanvasProps {
  params: SimulationParams;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  drawingOnly?: boolean;
  onToggleDrawingOnly?: () => void;
}

interface ProjectedDot {
  depth: number;
  x: number;
  y: number;
  diameter: number;
  r: number;
  g: number;
  b: number;
}

export const LightBallCanvas: React.FC<LightBallCanvasProps> = ({
  params,
  isPlaying,
  onTogglePlay,
  onReset,
  drawingOnly = false,
  onToggleDrawingOnly,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mutable animation state so slider tweaks never cause canvas flicker
  const animRef = useRef({
    phaseD: 0,
    colorOffsetF: 0,
    dragOffsetD: 0,
    isDragging: false,
    lastPointerX: 0,
  });

  const [reducedMotion, setReducedMotion] = useState(false);
  const [exportingGif, setExportingGif] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const drawFrame = (advanceTime: boolean, dtSeconds: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    if (advanceTime) {
      const rate = reducedMotion ? 0.25 : 1.0;
      animRef.current.phaseD += dtSeconds * 0.9 * params.speed * rate;
      animRef.current.colorOffsetF += dtSeconds * 4.5 * params.speed * rate;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Pure black backdrop matching the Xmas Light Ball canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const w = width / 2;
    const h = height / 2;
    const R = Math.min(w, h) * params.radiusRatio;
    const N = Math.max(4, Math.round(params.pointsPerRing));
    const rings = Math.max(4, Math.round(params.rings));
    const m = params.colorFactor;
    const tilt = params.tilt;
    const tiltComplement = Math.abs(tilt - 0.7) < 0.01 ? 0.7 : Math.sqrt(Math.max(0.04, 1 - tilt * tilt));
    const TAU = Math.PI * 2;
    const D = animRef.current.phaseD + animRef.current.dragOffsetD;

    const dots: ProjectedDot[] = [];
    let k = animRef.current.colorOffsetF;

    for (let ringIdx = 1; ringIdx <= rings; ringIdx++) {
      const t = (ringIdx / (rings + 1)) * Math.PI;
      const s = Math.sin(t);
      const cosT = Math.cos(t);
      // Slight spiral phase twist per ring reproduces the iconic concentric pole spokes
      const ringD = D + ringIdx * 0.12;

      for (let step = 0; step < N; step++) {
        const d = ringD - Math.PI + (step * TAU) / N;
        const c = (k * m) / 6;
        const [r, g, b] = computeDotColor(c, params.colorPalette, params.customColor);

        const yVal = s * Math.sin(d);
        const xPos = w + R * s * Math.cos(d);
        const yPos = h + tilt * R * yVal + tiltComplement * R * cosT;
        const circleSize = Math.max(1.0, params.baseSize + (params.baseSize * 0.65) * yVal);

        dots.push({
          depth: yVal,
          x: xPos,
          y: yPos,
          diameter: circleSize,
          r,
          g,
          b,
        });

        k++;
      }
    }

    // Painter's algorithm: draw back hemisphere dots before front hemisphere dots
    dots.sort((a, b) => a.depth - b.depth);

    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      const radius = (dot.diameter * (Math.min(width, height) / 420)) / 2;
      ctx.fillStyle = `rgb(${dot.r}, ${dot.g}, ${dot.b})`;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, Math.max(0.55, radius), 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  };

  // ResizeObserver keeps canvas razor-sharp on all screens
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(280, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      drawFrame(false, 0);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  });

  // Main animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(isPlaying, dt);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, params, reducedMotion]);

  const handleStepForward = () => {
    drawFrame(true, 1 / 20);
  };

  const handleLocalReset = () => {
    animRef.current.phaseD = 0;
    animRef.current.colorOffsetF = 0;
    animRef.current.dragOffsetD = 0;
    onReset();
    drawFrame(false, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    animRef.current.isDragging = true;
    animRef.current.lastPointerX = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!animRef.current.isDragging) return;
    const deltaX = e.clientX - animRef.current.lastPointerX;
    animRef.current.lastPointerX = e.clientX;
    animRef.current.dragOffsetD += deltaX * 0.008;
    if (!isPlaying) {
      drawFrame(false, 0);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    animRef.current.isDragging = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = 'xmas_light_ball.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadGif = async () => {
    if (exportingGif) return;
    setExportingGif(true);
    try {
      const blob = await exportLightBallGif(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'xmas_light_ball.gif';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setExportingGif(false);
    }
  };

  const totalDots = Math.round(params.pointsPerRing) * Math.round(params.rings);

  return (
    <div
      className={`flex flex-col rounded-xl border border-slate-800/90 bg-[#111622] overflow-hidden ${
        drawingOnly ? 'w-full max-w-[620px] mx-auto' : ''
      }`}
    >
      {/* Canvas Stage */}
      <div
        ref={containerRef}
        className={`relative w-full aspect-square bg-black select-none ${
          drawingOnly ? 'max-h-[72vh]' : 'max-h-[520px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Animação interativa da esfera Xmas Light Ball. Arraste horizontalmente para girar."
          className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
        />
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-400">
          <span>Arraste para girar a esfera</span>
          <span className="font-mono tabular-nums text-slate-300">
            {totalDots} pontos · {Math.round(params.rings)} anéis
          </span>
        </div>
      </div>

      {/* Simulation Playback & Export Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-t border-slate-800/90 bg-[#0E131D]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reproduzir</span>
              </>
            )}
          </button>

          {!drawingOnly && (
            <button
              type="button"
              onClick={handleStepForward}
              disabled={isPlaying}
              title="Avançar um quadro quando pausado"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-800/60 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Avançar</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLocalReset}
            aria-label="Reiniciar animação"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadGif}
            disabled={exportingGif}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Film className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{exportingGif ? 'Gerando GIF...' : 'Baixar GIF'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-800/70 text-slate-100 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ImageDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Baixar PNG</span>
          </button>

          {onToggleDrawingOnly && (
            <button
              type="button"
              onClick={onToggleDrawingOnly}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-900 text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {drawingOnly ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ver código</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Só desenho</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
