import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Maximize2,
  Minimize2,
  Pencil,
  RotateCcw,
  Share2,
  X,
} from 'lucide-react';

interface MaryahPhoto {
  id: string;
  src: string;
  caption: string;
  rotateNeg90?: boolean;
}

const MARYAH_PHOTOS: MaryahPhoto[] = [
  {
    id: 'p1',
    src: '/assets/aistudio/IMG_3939_fb6c19b2.jpeg',
    caption: 'Seu sorriso que ilumina tudo',
  },
  {
    id: 'p2',
    src: '/assets/aistudio/IMG_3938_0dccd1c7.jpeg',
    caption: 'Beleza que encanta em cada detalhe',
    rotateNeg90: true,
  },
  {
    id: 'p3',
    src: '/assets/aistudio/IMG_3937_67b49e3d.jpeg',
    caption: 'Cheia de estilo e personalidade',
  },
  {
    id: 'p4',
    src: '/assets/aistudio/IMG_3935_102cd72c.jpeg',
    caption: 'Olhar que conquista todos os dias',
    rotateNeg90: true,
  },
  {
    id: 'p5',
    src: '/assets/aistudio/IMG_3934_7d363827.jpeg',
    caption: 'Cada versão sua é minha favorita',
    rotateNeg90: true,
  },
  {
    id: 'p6',
    src: '/assets/aistudio/IMG_3936_b9cb3465.jpeg',
    caption: 'Sempre linda, por dentro e por fora',
  },
];

const DEFAULT_DECLARATION =
  'Entre todos os momentos e caminhos da vida, você é a luz mais bonita que já apareceu no meu mundo. Cada sorriso seu ilumina os meus dias e cada detalhe seu faz meu coração bater mais forte. Fiz essa surpresa para te lembrar do quanto você é única, especial e amada por mim — hoje e sempre.';

interface HeartParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  alpha: number;
  decay: number;
  color: string;
}

const HEART_COLORS = ['#f43f5e', '#fb7185', '#ec4899', '#fda4af', '#fbbf24', '#e11d48'];

function drawHeartShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(0, -s * 0.1, -s, -s * 0.1, -s, s * 0.45);
  ctx.bezierCurveTo(-s, s * 0.95, 0, s * 1.25, 0, s * 1.55);
  ctx.bezierCurveTo(0, s * 1.25, s, s * 0.95, s, s * 0.45);
  ctx.bezierCurveTo(s, -s * 0.1, 0, -s * 0.1, 0, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

interface SurprisePhotoCardProps {
  photo: MaryahPhoto;
  index: number;
  onClick: () => void;
}

const SurprisePhotoCard: React.FC<SurprisePhotoCardProps> = ({ photo, index, onClick }) => {
  const [failed, setFailed] = useState(false);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 24, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.45,
        delay: 0.25 + index * 0.09,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group text-left rounded-xl border border-rose-500/20 bg-[#14111D] p-2.5 hover:border-rose-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
    >
      <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden bg-[#0B0911]">
        {failed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-gradient-to-b from-rose-950/40 to-black">
            <Heart className="w-7 h-7 text-rose-400" aria-hidden="true" />
            <span className="text-xs text-rose-200">{photo.caption}</span>
          </div>
        ) : photo.rotateNeg90 ? (
          <img
            src={photo.src}
            alt={`Foto de Maryah: ${photo.caption}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={{
              width: '125%',
              height: '80%',
              transform: 'translate(-50%, -50%) rotate(-90deg)',
            }}
            className="absolute top-1/2 left-1/2 object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <img
            src={photo.src}
            alt={`Foto de Maryah: ${photo.caption}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>
      <p className="mt-2.5 px-1 text-xs text-slate-300 line-clamp-1">{photo.caption}</p>
    </motion.button>
  );
};

interface SurpriseBoxProps {
  fullscreenMode?: boolean;
  onToggleFullscreen?: () => void;
}

export const SurpriseBox: React.FC<SurpriseBoxProps> = ({
  fullscreenMode = false,
  onToggleFullscreen,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [declaration, setDeclaration] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_DECLARATION;
    return localStorage.getItem('maryah_declaration') || DEFAULT_DECLARATION;
  });
  const [senderName, setSenderName] = useState<string>(() => {
    if (typeof window === 'undefined') return 'Com todo meu carinho';
    return localStorage.getItem('maryah_sender') || 'Com todo meu carinho';
  });
  const [isEditingMessage, setIsEditingMessage] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<HeartParticle[]>([]);
  const rafRef = useRef<number>(0);

  const spawnHeartExplosion = (burstCount = 95) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    const originX = width / 2;
    const originY = Math.min(height * 0.42, 240);

    const newParticles: HeartParticle[] = [];
    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 10.5;
      newParticles.push({
        x: originX + (Math.random() - 0.5) * 32,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        size: 10 + Math.random() * 16,
        rotation: (Math.random() - 0.5) * 0.8,
        vRot: (Math.random() - 0.5) * 0.08,
        alpha: 1,
        decay: 0.0055 + Math.random() * 0.0065,
        color: HEART_COLORS[i % HEART_COLORS.length],
      });
    }
    particlesRef.current = [...particlesRef.current, ...newParticles];
  };

  // ResizeObserver for crisp heart explosion canvas
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(300, Math.floor(rect.width)) * dpr;
      canvas.height = Math.max(300, Math.floor(rect.height)) * dpr;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [isOpen]);

  // Particle animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const next: HeartParticle[] = [];
      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.13;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha > 0.02 && p.y < height + 40) {
          drawHeartShape(ctx, p.x, p.y, p.size, p.rotation, p.color, p.alpha);
          next.push(p);
        }
      }
      particlesRef.current = next;
      ctx.restore();

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const handleOpenBox = () => {
    setIsOpen(true);
    requestAnimationFrame(() => {
      spawnHeartExplosion(110);
    });
  };

  const handleReplay = () => {
    particlesRef.current = [];
    setIsOpen(false);
  };

  const handleSaveMessage = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('maryah_declaration', declaration);
      localStorage.setItem('maryah_sender', senderName);
    }
    setIsEditingMessage(false);
  };

  const handleCopySurpriseLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('desenho');
    url.searchParams.set('surpresa', '1');
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url.toString();
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 1800);
  };

  return (
    <section
      id="surpresa"
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-rose-500/25 bg-gradient-to-b from-[#170F1B] via-[#100D17] to-[#0B0E14] p-6 sm:p-8 scroll-mt-20 ${
        fullscreenMode ? 'w-full max-w-5xl mx-auto my-auto' : ''
      }`}
    >
      {/* Heart Explosion Overlay Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-20"
      />

      {/* Section Top Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-rose-500/15">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-rose-300/80">
            <span>Para Maryah</span>
            <span aria-hidden="true">·</span>
            <span>Caixa Surpresa</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-slate-50 tracking-tight">
            {isOpen ? 'Para você, Maryah' : 'Uma surpresa especial para Maryah'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOpen && (
            <>
              <button
                type="button"
                onClick={() => spawnHeartExplosion(90)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-rose-500 text-white hover:bg-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Explodir corações</span>
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fechar caixa</span>
              </button>
            </>
          )}

          {!fullscreenMode && (
            <button
              type="button"
              onClick={() => setIsEditingMessage((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0 min-h-[38px]"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isEditingMessage ? 'Cancelar edição' : 'Editar texto'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopySurpriseLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-rose-500/30 bg-rose-950/40 text-rose-200 hover:bg-rose-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0 min-h-[38px]"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Link copiado</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiar link da surpresa</span>
              </>
            )}
          </button>

          {onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700/80 bg-slate-900/80 text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {fullscreenMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Voltar ao estúdio</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Só surpresa</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Optional Message Editor */}
      {isEditingMessage && (
        <div className="relative z-10 mt-6 rounded-xl border border-rose-500/30 bg-[#0B0E14]/90 p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="declaration-input" className="block text-xs font-medium text-slate-300">
              Declaração para Maryah
            </label>
            <textarea
              id="declaration-input"
              rows={3}
              value={declaration}
              onChange={(e) => setDeclaration(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#111622] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <label htmlFor="sender-input" className="block text-xs font-medium text-slate-300">
                Assinatura
              </label>
              <input
                id="sender-input"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#111622] px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveMessage}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-rose-500 text-white hover:bg-rose-400 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              Salvar declaração
            </button>
          </div>
        </div>
      )}

      {/* Closed Gift Box OR Opened Declaration + Photos */}
      <div className="relative z-10 pt-8">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-box"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08, y: -12 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center py-8 sm:py-12 text-center gap-6"
            >
              <motion.button
                type="button"
                onClick={handleOpenBox}
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.96 }}
                aria-label="Abrir caixa surpresa para Maryah"
                className="group relative flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded-2xl p-4 cursor-pointer"
              >
                {/* Illustrated Gift Box */}
                <div className="relative w-44 h-44 flex items-center justify-center">
                  {/* Soft ambient glow */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full bg-rose-500/20 blur-2xl group-hover:bg-rose-500/35 transition-colors"
                  />

                  {/* Box Lid */}
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                    className="absolute top-6 w-40 h-11 rounded-lg bg-gradient-to-b from-rose-500 to-rose-600 border border-rose-300/30 shadow-lg z-10 flex items-center justify-center"
                  >
                    {/* Top Ribbon Bow */}
                    <div className="absolute -top-6 flex items-center justify-center">
                      <div className="w-7 h-7 rounded-full border-4 border-amber-300 -mr-2 rotate-12" />
                      <div className="w-7 h-7 rounded-full border-4 border-amber-300 -ml-2 -rotate-12" />
                      <div className="absolute w-3.5 h-3.5 rounded-full bg-amber-300" />
                    </div>
                    <div className="w-7 h-full bg-amber-300/90" />
                  </motion.div>

                  {/* Box Body */}
                  <div className="absolute bottom-5 w-36 h-24 rounded-b-xl bg-gradient-to-b from-rose-600 to-rose-800 border border-rose-400/20 shadow-2xl flex items-center justify-center overflow-hidden">
                    <div className="w-7 h-full bg-amber-300/90" />
                    <div className="absolute inset-x-0 top-0 h-2 bg-black/20" />
                  </div>
                </div>
              </motion.button>

              <div className="space-y-3 max-w-md">
                <p className="text-sm sm:text-base text-slate-300">
                  Tem uma declaração e memórias guardadas aqui dentro. Clique na caixa para abrir.
                </p>
                <button
                  type="button"
                  onClick={handleOpenBox}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium bg-rose-500 text-white hover:bg-rose-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 whitespace-nowrap shrink-0"
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Abrir caixa surpresa</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="opened-content"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8"
            >
              {/* Declaration Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-xl border border-rose-500/25 bg-[#15111E]/95 p-6 sm:p-8 text-center space-y-4 max-w-3xl mx-auto"
              >
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-rose-500/15 text-rose-400">
                  <Heart className="w-5 h-5 fill-current" aria-hidden="true" />
                </div>
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed font-normal">
                  “{declaration}”
                </p>
                <div className="text-sm font-medium text-rose-300">
                  — {senderName}
                </div>
              </motion.div>

              {/* Photos Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Nossas fotos</span>
                  <span className="font-mono tabular-nums">{MARYAH_PHOTOS.length} fotos · clique para ampliar</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {MARYAH_PHOTOS.map((photo, index) => (
                    <SurprisePhotoCard
                      key={photo.id}
                      photo={photo}
                      index={index}
                      onClick={() => setLightboxIdx(index)}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lightbox Modal for Large Photo View */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxIdx(null)}
          >
            <div
              className="relative max-w-lg w-full rounded-2xl border border-slate-800 bg-[#120F1A] p-4 space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span className="truncate">{MARYAH_PHOTOS[lightboxIdx].caption}</span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Fechar foto"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden bg-black">
                {MARYAH_PHOTOS[lightboxIdx].rotateNeg90 ? (
                  <img
                    src={MARYAH_PHOTOS[lightboxIdx].src}
                    alt={MARYAH_PHOTOS[lightboxIdx].caption}
                    referrerPolicy="no-referrer"
                    style={{
                      width: '125%',
                      height: '80%',
                      transform: 'translate(-50%, -50%) rotate(-90deg)',
                    }}
                    className="absolute top-1/2 left-1/2 object-cover"
                  />
                ) : (
                  <img
                    src={MARYAH_PHOTOS[lightboxIdx].src}
                    alt={MARYAH_PHOTOS[lightboxIdx].caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null ? 0 : (prev - 1 + MARYAH_PHOTOS.length) % MARYAH_PHOTOS.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700 bg-slate-800/70 text-slate-200 hover:bg-slate-800"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <span className="font-mono tabular-nums text-xs text-slate-400">
                  {lightboxIdx + 1} / {MARYAH_PHOTOS.length}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((prev) =>
                      prev === null ? 0 : (prev + 1) % MARYAH_PHOTOS.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-700 bg-slate-800/70 text-slate-200 hover:bg-slate-800"
                >
                  <span>Próxima</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
