import React from 'react';
import { SIMULATION_PRESETS, SimulationParams } from '../types/simulation';

interface ParameterControlsProps {
  params: SimulationParams;
  activePresetId: string | null;
  onChangeParam: <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) => void;
  onSelectPreset: (presetId: string) => void;
}

interface SliderConfig {
  key: keyof SimulationParams;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}

const SLIDERS: SliderConfig[] = [
  {
    key: 'pointsPerRing',
    label: 'Pontos por anel (N)',
    min: 12,
    max: 48,
    step: 1,
    format: (v) => `${Math.round(v)} pts`,
  },
  {
    key: 'rings',
    label: 'Anéis de latitude',
    min: 10,
    max: 36,
    step: 1,
    format: (v) => `${Math.round(v)} anéis`,
  },
  {
    key: 'colorFactor',
    label: 'Ciclo de cor (m)',
    min: 2,
    max: 60,
    step: 1,
    format: (v) => `${Math.round(v)}`,
  },
  {
    key: 'speed',
    label: 'Velocidade de rotação',
    min: 0,
    max: 3,
    step: 0.1,
    format: (v) => `${v.toFixed(1)}x`,
  },
  {
    key: 'tilt',
    label: 'Inclinação vertical',
    min: 0.2,
    max: 0.95,
    step: 0.05,
    format: (v) => `${v.toFixed(2)}`,
  },
  {
    key: 'baseSize',
    label: 'Tamanho base do ponto',
    min: 2,
    max: 8,
    step: 0.5,
    format: (v) => `${v.toFixed(1)} px`,
  },
];

export const ParameterControls: React.FC<ParameterControlsProps> = ({
  params,
  activePresetId,
  onChangeParam,
  onSelectPreset,
}) => {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-100">
          Parâmetros da Esfera
        </h2>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0B0E14] border border-slate-800/80">
          {SIMULATION_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-slate-800 text-sky-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
        {SLIDERS.map((slider) => {
          const val = params[slider.key];
          return (
            <div key={slider.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor={`slider-${slider.key}`}
                  className="font-medium text-slate-300"
                >
                  {slider.label}
                </label>
                <span className="font-mono tabular-nums text-sky-300">
                  {slider.format(val)}
                </span>
              </div>
              <input
                id={`slider-${slider.key}`}
                type="range"
                min={slider.min}
                max={slider.max}
                step={slider.step}
                value={val}
                onChange={(e) => onChangeParam(slider.key, parseFloat(e.target.value))}
                className="studio-slider w-full h-5"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
