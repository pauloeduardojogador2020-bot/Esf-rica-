import React, { useState } from 'react';
import { Code2 } from 'lucide-react';

const MATH_CARDS = [
  {
    index: '01.',
    title: 'Projeção Esférica Inclinada',
    formula: 'yVal = sin(t) * sin(d)',
    description:
      'Mapeia a latitude (t) e a longitude (d) para uma esfera unitária. O fator 0.7 em yPos inclina os polos em cerca de 45 graus para exibir os dois anéis polares ao mesmo tempo.',
  },
  {
    index: '02.',
    title: 'Perspectiva de Profundidade',
    formula: 'circleSize = 5 + 4 * yVal',
    description:
      'Como yVal varia de -1 (fundo) a +1 (frente), cada ponto cresce até 9 px quando passa pela frente da esfera e encolhe para 1 px atrás, criando volume 3D sem motor 3D.',
  },
  {
    index: '03.',
    title: 'Cores por Máscara Bitwise',
    formula: 'r = c % 255 · g = (2*c) & 255 · b = (3*c) & 255',
    description:
      'Em Python e JavaScript, o operador & 255 mantém apenas os 8 bits inferiores. Multiplicar c por 1x, 2x e 3x faz cada canal RGB ciclar em velocidades diferentes.',
  },
];

export const MathBreakdown: React.FC = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="space-y-10">
      <section id="matematica" className="space-y-5 scroll-mt-20">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold text-slate-100 tracking-tight">
            Como a matemática funciona no Python
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Tradução direta das linhas 1 a 13 do código p5.js da imagem para a biblioteca padrão do Python, preservando o comportamento de módulo e máscara bitwise.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MATH_CARDS.map((item) => (
            <div
              key={item.index}
              className="rounded-xl border border-slate-800/90 bg-[#111622] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-slate-100">
                  {item.index} {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 font-mono text-xs text-sky-300 overflow-x-auto whitespace-nowrap">
                {item.formula}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="referencia" className="scroll-mt-20">
        <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-4 flex items-center justify-center">
            {!imgError ? (
              <div className="w-full max-w-[260px] rounded-lg overflow-hidden border border-slate-800 bg-black">
                <img
                  src="/assets/aistudio/IMG_3928_6fd507bd.png"
                  alt="Captura original enviada pelo usuário mostrando a animação Xmas Light Ball e código JavaScript"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-auto object-cover block"
                />
              </div>
            ) : (
              <div className="w-full max-w-[260px] aspect-[9/16] rounded-lg border border-slate-800 bg-gradient-to-b from-slate-900 to-black flex flex-col items-center justify-center p-6 text-center gap-3">
                <Code2 className="w-8 h-8 text-sky-400" aria-hidden="true" />
                <span className="text-sm font-medium text-slate-200">
                  Referência Xmas Light Ball
                </span>
                <span className="text-xs text-slate-400">
                  Snippet original em JavaScript (p5.js)
                </span>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-100">
                Diferenças entre JavaScript (p5.js) e Python
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                Na imagem original, <code className="text-sky-300">circle(xPos, yPos, circleSize)</code> recebe o diâmetro do círculo e <code className="text-sky-300">(2 * c) &amp; B</code> converte números decimais para inteiro automaticamente no JavaScript. Em Python, o operador <code className="text-sky-300">&amp;</code> exige inteiros explícitos (<code className="text-sky-300">int(2 * c) &amp; B</code>).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg border border-slate-800/80 bg-[#0B0E14] p-4 space-y-1.5">
                <div className="text-xs font-medium text-amber-300">
                  Opção mais simples (Tkinter / Turtle)
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Salve o arquivo <code className="text-slate-200">xmas_light_ball_tkinter.py</code> e rode no terminal. Não precisa instalar nada além do próprio Python 3.
                </p>
                <div className="pt-1 font-mono text-xs text-slate-200">
                  python xmas_light_ball_tkinter.py
                </div>
              </div>

              <div className="rounded-lg border border-slate-800/80 bg-[#0B0E14] p-4 space-y-1.5">
                <div className="text-xs font-medium text-sky-300">
                  Opção de alto desempenho (Pygame)
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ideal para 60 FPS suaves em tela cheia ou gravação de vídeo. Instale o pacote uma única vez e execute o script.
                </p>
                <div className="pt-1 font-mono text-xs text-slate-200">
                  pip install pygame &amp;&amp; python xmas_light_ball_pygame.py
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
