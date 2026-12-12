import { useEffect, useState } from 'react';
import { Check, Download, Share2 } from 'lucide-react';
import { LightBallCanvas } from './components/LightBallCanvas';
import { ParameterControls } from './components/ParameterControls';
import { CodeViewer } from './components/CodeViewer';
import { MathBreakdown } from './components/MathBreakdown';
import { SurpriseBox } from './components/SurpriseBox';
import {
  CodeTarget,
  DEFAULT_PARAMS,
  SIMULATION_PRESETS,
  SimulationParams,
} from './types/simulation';
import { generateCode } from './utils/codeGenerator';

export default function App() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [activePresetId, setActivePresetId] = useState<string | null>('classic');
  const [isPlaying, setIsPlaying] = useState(true);
  const [codeTarget, setCodeTarget] = useState<CodeTarget>('tkinter');
  const [syncWithSliders, setSyncWithSliders] = useState(true);
  const [drawingOnly, setDrawingOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('desenho') === '1';
  });
  const [surpriseOnly, setSurpriseOnly] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('surpresa') === '1';
  });
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (drawingOnly) {
      url.searchParams.set('desenho', '1');
      url.searchParams.delete('surpresa');
    } else if (surpriseOnly) {
      url.searchParams.set('surpresa', '1');
      url.searchParams.delete('desenho');
    } else {
      url.searchParams.delete('desenho');
      url.searchParams.delete('surpresa');
    }
    window.history.replaceState({}, '', url.toString());
  }, [drawingOnly, surpriseOnly]);

  const handleParamChange = <K extends keyof SimulationParams>(
    key: K,
    value: SimulationParams[K]
  ) => {
    setParams((prev) => ({ ...prev, [key]: value }));
    setActivePresetId(null);
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = SIMULATION_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setParams(preset.params);
    setActivePresetId(presetId);
  };

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
    setActivePresetId('classic');
  };

  const handleHeaderDownload = () => {
    const targetForDownload: CodeTarget = codeTarget === 'p5js' ? 'tkinter' : codeTarget;
    const generated = generateCode(
      targetForDownload,
      syncWithSliders ? params : DEFAULT_PARAMS
    );
    const blob = new Blob([generated.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = generated.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyDrawingLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('desenho', '1');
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

  if (surpriseOnly) {
    return (
      <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col items-center justify-center px-4 py-6">
        <SurpriseBox
          fullscreenMode
          onToggleFullscreen={() => setSurpriseOnly(false)}
        />
      </div>
    );
  }

  if (drawingOnly) {
    return (
      <div className="min-h-screen bg-black text-slate-100 flex flex-col items-center justify-center px-4 py-6 gap-4">
        <LightBallCanvas
          params={params}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          onReset={handleReset}
          drawingOnly
          onToggleDrawingOnly={() => setDrawingOnly(false)}
        />
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
          <button
            type="button"
            onClick={handleCopyDrawingLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 bg-[#111622] text-slate-200 hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0"
          >
            {linkCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Link copiado</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiar link só do desenho</span>
              </>
            )}
          </button>
          <span>Envie o arquivo GIF ou o link acima para seu amigo ver sem código.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B0E14]/95 backdrop-blur-sm">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#simulacao"
            className="font-display text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            Esfera Cromática
          </a>

          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <a
              href="#surpresa"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Caixa Surpresa
            </a>
            <a
              href="#simulacao"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Simulação
            </a>
            <a
              href="#codigo-python"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Código Python
            </a>
            <a
              href="#matematica"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Matemática
            </a>
          </nav>

          <button
            type="button"
            onClick={handleHeaderDownload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-sky-500 text-slate-950 hover:bg-sky-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Baixar .py</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        {/* Surprise Box for Maryah */}
        <SurpriseBox onToggleFullscreen={() => setSurpriseOnly(true)} />

        {/* Intro Header */}
        <section id="simulacao" className="space-y-2 scroll-mt-20">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Xmas Light Ball</span>
            <span aria-hidden="true">·</span>
            <span>Python 3 (Tkinter, Pygame e Turtle)</span>
            <span aria-hidden="true">·</span>
            <span>Conversão direta de p5.js</span>
          </div>
          <h1
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-50 max-w-3xl"
            style={{ textWrap: 'balance' }}
          >
            Animação 3D em Python fiel ao código da foto
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Teste a esfera de luzes ao vivo no navegador, exporte o desenho animado em GIF ou PNG para enviar aos amigos, e copie ou baixe o script Python.
          </p>
        </section>

        {/* Two-Zone Interactive Sandbox */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: Live Stage + Parameter Controls */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <LightBallCanvas
              params={params}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              onReset={handleReset}
              onToggleDrawingOnly={() => setDrawingOnly(true)}
            />
            <ParameterControls
              params={params}
              activePresetId={activePresetId}
              onChangeParam={handleParamChange}
              onSelectPreset={handleSelectPreset}
            />
          </div>

          {/* Right Zone: Python & JS Code Studio */}
          <div id="codigo-python" className="lg:col-span-6 scroll-mt-20">
            <CodeViewer
              target={codeTarget}
              onSelectTarget={setCodeTarget}
              params={params}
              syncWithSliders={syncWithSliders}
              onToggleSync={() => setSyncWithSliders((prev) => !prev)}
              defaultParams={DEFAULT_PARAMS}
            />
          </div>
        </section>

        {/* Mathematical Explanation & Reference Comparison */}
        <MathBreakdown />
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-800/80 py-6 mt-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Esfera Cromática · Simulador e conversor para Python</span>
          <span>Compatível com Python 3.8+ (Tkinter, Pygame e Turtle)</span>
        </div>
      </footer>
    </div>
  );
}
