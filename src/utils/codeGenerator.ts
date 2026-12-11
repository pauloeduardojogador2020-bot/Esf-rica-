import { CodeTarget, ColorPaletteId, SimulationParams } from '../types/simulation';

export interface GeneratedCodeInfo {
  filename: string;
  language: 'python' | 'javascript';
  installHint: string;
  runCommand: string;
  code: string;
}

function parseHexToPythonTuple(hex: string): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `(${r}, ${g}, ${b})`;
}

function pythonColorHelper(palette: ColorPaletteId, customColor: string): string {
  if (palette === 'rainbow') {
    return `def get_color(c):
    r = int(c) % B
    g = int(2 * c) & B
    b = int(3 * c) & B
    return (r, g, b)`;
  }

  if (palette === 'custom') {
    return `BASE_COLOR = ${parseHexToPythonTuple(customColor)}

def get_color(c):
    wave = 0.48 + 0.52 * (0.5 + 0.5 * math.sin(c * 0.08))
    highlight = max(0.0, math.sin(c * 0.04 + 1.1)) * 45.0
    r = min(255, int(BASE_COLOR[0] * wave + highlight))
    g = min(255, int(BASE_COLOR[1] * wave + highlight))
    b = min(255, int(BASE_COLOR[2] * wave + highlight))
    return (r, g, b)`;
  }

  const stopsMap: Record<'christmas' | 'ocean' | 'fire', string> = {
    christmas: '[(255, 42, 59), (25, 230, 107), (255, 212, 59), (241, 245, 249)]',
    ocean: '[(37, 99, 235), (34, 211, 238), (52, 211, 153), (129, 140, 248)]',
    fire: '[(239, 68, 68), (249, 115, 22), (251, 191, 36), (236, 72, 153)]',
  };

  return `PALETTE = ${stopsMap[palette]}

def get_color(c):
    scaled = (c * 0.025) % len(PALETTE)
    idx = int(scaled)
    nxt = (idx + 1) % len(PALETTE)
    frac = scaled - idx
    c1, c2 = PALETTE[idx], PALETTE[nxt]
    r = int(c1[0] + (c2[0] - c1[0]) * frac)
    g = int(c1[1] + (c2[1] - c1[1]) * frac)
    b = int(c1[2] + (c2[2] - c1[2]) * frac)
    return (r, g, b)`;
}

function jsColorHelper(palette: ColorPaletteId, customColor: string): string {
  if (palette === 'rainbow') {
    return `function getColor(c) {
  return [c % B, (2 * c) & B, (3 * c) & B];
}`;
  }

  if (palette === 'custom') {
    return `const BASE_COLOR = ${parseHexToPythonTuple(customColor).replace('(', '[').replace(')', ']')};
function getColor(c) {
  const wave = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(c * 0.08));
  const hi = Math.max(0, Math.sin(c * 0.04 + 1.1)) * 45;
  return [
    Math.min(255, BASE_COLOR[0] * wave + hi),
    Math.min(255, BASE_COLOR[1] * wave + hi),
    Math.min(255, BASE_COLOR[2] * wave + hi),
  ];
}`;
  }

  const stopsMap: Record<'christmas' | 'ocean' | 'fire', string> = {
    christmas: '[[255, 42, 59], [25, 230, 107], [255, 212, 59], [241, 245, 249]]',
    ocean: '[[37, 99, 235], [34, 211, 238], [52, 211, 153], [129, 140, 248]]',
    fire: '[[239, 68, 68], [249, 115, 22], [251, 191, 36], [236, 72, 153]]',
  };

  return `const PALETTE = ${stopsMap[palette]};
function getColor(c) {
  const scaled = (((c * 0.025) % PALETTE.length) + PALETTE.length) % PALETTE.length;
  const idx = Math.floor(scaled);
  const nxt = (idx + 1) % PALETTE.length;
  const f = scaled - idx;
  const c1 = PALETTE[idx], c2 = PALETTE[nxt];
  return [
    c1[0] + (c2[0] - c1[0]) * f,
    c1[1] + (c2[1] - c1[1]) * f,
    c1[2] + (c2[2] - c1[2]) * f,
  ];
}`;
}

export function generateCode(target: CodeTarget, params: SimulationParams): GeneratedCodeInfo {
  const N = Math.round(params.pointsPerRing);
  const rings = Math.round(params.rings);
  const m = Number(params.colorFactor.toFixed(1));
  const speed = Number(params.speed.toFixed(2));
  const tilt = Number(params.tilt.toFixed(2));
  const tiltComplement =
    Math.abs(tilt - 0.7) < 0.01 ? 0.7 : Number(Math.sqrt(Math.max(0.04, 1 - tilt * tilt)).toFixed(2));
  const baseSize = Number(params.baseSize.toFixed(1));
  const radiusScale = Number(params.radiusRatio.toFixed(2));
  const pyColorFn = pythonColorHelper(params.colorPalette, params.customColor);
  const jsColorFn = jsColorHelper(params.colorPalette, params.customColor);

  if (target === 'tkinter') {
    return {
      filename: 'xmas_light_ball_tkinter.py',
      language: 'python',
      installHint: 'Nenhuma biblioteca externa necessária (Tkinter já vem no Python).',
      runCommand: 'python xmas_light_ball_tkinter.py',
      code: `import tkinter as tk
import math

# Configuracao da janela e parametros da esfera
SIZE = 600
W = SIZE / 2
R = W * ${radiusScale}
N = ${N}              # Pontos por anel
RINGS = ${rings}          # Aneis de latitude
M = ${m}            # Ciclo de cores
B = 255
TILT = ${tilt}          # Inclinacao vertical
TILT_Z = ${tiltComplement}
BASE_SIZE = ${baseSize}
SPEED = ${speed}

${pyColorFn}

root = tk.Tk()
root.title("Xmas Light Ball - Python")
canvas = tk.Canvas(root, width=SIZE, height=SIZE, bg="#000000", highlightthickness=0)
canvas.pack()

D = 0.0
f = 0.0

def draw_frame():
    global D, f
    canvas.delete("all")

    dots = []
    k = f

    for ring_idx in range(1, RINGS + 1):
        t = (ring_idx / (RINGS + 1)) * math.pi
        s = math.sin(t)
        cos_t = math.cos(t)
        ring_d = D + ring_idx * 0.12

        d = ring_d - math.pi
        for _ in range(N):
            c = (k * M) / 6.0
            r, g, b = get_color(c)
            color = f"#{r:02x}{g:02x}{b:02x}"

            y_val = s * math.sin(d)
            x_pos = W + R * s * math.cos(d)
            y_pos = W + TILT * R * y_val + TILT_Z * R * cos_t
            circle_size = max(1.0, BASE_SIZE + (BASE_SIZE * 0.65) * y_val)

            dots.append((y_val, x_pos, y_pos, circle_size, color))
            k += 1
            d += math.tau / N

    # Ordena por profundidade para desenhar pontos da frente por cima
    dots.sort(key=lambda item: item[0])

    for _, x_pos, y_pos, circle_size, color in dots:
        rad = max(0.7, (circle_size * (SIZE / 420.0)) / 2.0)
        canvas.create_oval(
            x_pos - rad, y_pos - rad,
            x_pos + rad, y_pos + rad,
            fill=color, outline=""
        )

    D += 0.018 * SPEED
    f += 0.09 * SPEED
    root.after(16, draw_frame)

draw_frame()
root.mainloop()`,
    };
  }

  if (target === 'pygame') {
    return {
      filename: 'xmas_light_ball_pygame.py',
      language: 'python',
      installHint: 'Requer Pygame: pip install pygame',
      runCommand: 'python xmas_light_ball_pygame.py',
      code: `import sys
import math
import pygame

SIZE = 600
W = SIZE / 2
R = W * ${radiusScale}
N = ${N}              # Pontos por anel
RINGS = ${rings}          # Aneis de latitude
M = ${m}            # Ciclo de cores
B = 255
TILT = ${tilt}          # Inclinacao vertical
TILT_Z = ${tiltComplement}
BASE_SIZE = ${baseSize}
SPEED = ${speed}

${pyColorFn}

pygame.init()
screen = pygame.display.set_mode((SIZE, SIZE))
pygame.display.set_caption("Xmas Light Ball - Pygame")
clock = pygame.time.Clock()

D = 0.0
f = 0.0

while True:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            pygame.quit()
            sys.exit()

    screen.fill((0, 0, 0))
    dots = []
    k = f

    for ring_idx in range(1, RINGS + 1):
        t = (ring_idx / (RINGS + 1)) * math.pi
        s = math.sin(t)
        cos_t = math.cos(t)
        ring_d = D + ring_idx * 0.12

        d = ring_d - math.pi
        for _ in range(N):
            c = (k * M) / 6.0
            r, g, b = get_color(c)

            y_val = s * math.sin(d)
            x_pos = W + R * s * math.cos(d)
            y_pos = W + TILT * R * y_val + TILT_Z * R * cos_t
            circle_size = max(1.0, BASE_SIZE + (BASE_SIZE * 0.65) * y_val)

            dots.append((y_val, x_pos, y_pos, circle_size, (r, g, b)))
            k += 1
            d += math.tau / N

    dots.sort(key=lambda item: item[0])

    for _, x_pos, y_pos, circle_size, color in dots:
        rad = max(1, round((circle_size * (SIZE / 420.0)) / 2.0))
        pygame.draw.circle(screen, color, (round(x_pos), round(y_pos)), rad)

    pygame.display.flip()
    D += 0.018 * SPEED
    f += 0.09 * SPEED
    clock.tick(60)`,
    };
  }

  if (target === 'turtle') {
    return {
      filename: 'xmas_light_ball_turtle.py',
      language: 'python',
      installHint: 'Nenhuma biblioteca externa necessária (Turtle já vem no Python).',
      runCommand: 'python xmas_light_ball_turtle.py',
      code: `import turtle
import math

SIZE = 600
R = (SIZE / 2) * ${radiusScale}
N = ${N}
RINGS = ${rings}
M = ${m}
B = 255
TILT = ${tilt}
TILT_Z = ${tiltComplement}
BASE_SIZE = ${baseSize}
SPEED = ${speed}

${pyColorFn}

screen = turtle.Screen()
screen.setup(SIZE, SIZE)
screen.bgcolor("black")
screen.title("Xmas Light Ball - Turtle")
screen.colormode(255)
screen.tracer(0, 0)

pen = turtle.Turtle()
pen.hideturtle()
pen.penup()

D = 0.0
f = 0.0

def animate():
    global D, f
    pen.clear()
    dots = []
    k = f

    for ring_idx in range(1, RINGS + 1):
        t = (ring_idx / (RINGS + 1)) * math.pi
        s = math.sin(t)
        cos_t = math.cos(t)
        ring_d = D + ring_idx * 0.12

        d = ring_d - math.pi
        for _ in range(N):
            c = (k * M) / 6.0
            r, g, b = get_color(c)

            y_val = s * math.sin(d)
            x_pos = R * s * math.cos(d)
            # No Turtle o eixo Y aponta para cima, por isso invertemos o sinal
            y_pos = -(TILT * R * y_val + TILT_Z * R * cos_t)
            circle_size = max(1.5, BASE_SIZE + (BASE_SIZE * 0.65) * y_val)

            dots.append((y_val, x_pos, y_pos, circle_size, (r, g, b)))
            k += 1
            d += math.tau / N

    dots.sort(key=lambda item: item[0])

    for _, x_pos, y_pos, circle_size, color in dots:
        pen.goto(x_pos, y_pos)
        pen.dot(circle_size * (SIZE / 420.0), color)

    screen.update()
    D += 0.025 * SPEED
    f += 0.12 * SPEED
    screen.ontimer(animate, 20)

animate()
turtle.done()`,
    };
  }

  return {
    filename: 'xmas_light_ball.js',
    language: 'javascript',
    installHint: 'Compatível com p5.js (editor.p5js.org).',
    runCommand: 'Cole no editor.p5js.org',
    code: `let D = 0;
let f = 0;
const N = ${N};
const RINGS = ${rings};
const m = ${m};
const B = 255;

${jsColorFn}

function setup() {
  createCanvas(500, 500);
  noStroke();
}

function draw() {
  background(0);
  const w = width / 2;
  const R = w * ${radiusScale};
  let k = f;

  for (let i = 1; i <= RINGS; i++) {
    const t = (i / (RINGS + 1)) * PI;
    const ringD = D + i * 0.12;

    for (let d = ringD - PI; d < ringD + PI; k++, d += TAU / N) {
      const c = (k * m) / 6;
      const [r, g, b] = getColor(c);
      fill(r, g, b);
      const s = Math.sin(t);
      const yVal = s * Math.sin(d);
      const xPos = w + R * s * Math.cos(d);
      const yPos = w + ${tilt} * R * yVal + ${tiltComplement} * R * Math.cos(t);
      const circleSize = Math.max(1.0, ${baseSize} + (${baseSize} * 0.65) * yVal);
      circle(xPos, yPos, circleSize);
    }
  }

  D += 0.018 * ${speed};
  f += 0.09 * ${speed};
}`,
  };
}
