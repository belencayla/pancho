"use client"

import { useCallback, useEffect, useRef, useState } from "react"

const GOAL = 15
const DURATION = 30
const SPAWN_MS = 800

type GameState = "ready" | "playing" | "lost" | "won"

type Hotdog = { x: number; y: number; vy: number; size: number }
type Particle = { x: number; y: number; vx: number; vy: number; life: number }

export default function GameScreen({ onWin }: { onWin: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<GameState>("ready")
  const [caught, setCaught] = useState(0)
  const [missed, setMissed] = useState(0)
  const [timeLeft, setTimeLeft] = useState(DURATION)

  // Mutable game refs (avoid re-renders in the loop)
  const hotdogsRef = useRef<Hotdog[]>([])
  const particlesRef = useRef<Particle[]>([])
  const plateXRef = useRef(0.5) // normalized 0..1
  const rafRef = useRef<number>(0)
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const caughtRef = useRef(0)
  const stateRef = useRef<GameState>("ready")

  const PLATE_W = 0.22 // normalized width
  const PLATE_H = 14
  const HOTDOG_SIZE = 34

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (spawnRef.current) clearInterval(spawnRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  const endGame = useCallback(
    (result: "won" | "lost") => {
      cleanup()
      stateRef.current = result
      setState(result)
    },
    [cleanup],
  )

  const loop = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    // grid backdrop
    ctx.strokeStyle = "rgba(255,255,255,0.05)"
    ctx.lineWidth = 1
    for (let x = 0; x < W; x += 32) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, H)
      ctx.stroke()
    }
    for (let y = 0; y < H; y += 32) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(W, y)
      ctx.stroke()
    }

    const plateW = PLATE_W * W
    const plateX = plateXRef.current * W - plateW / 2
    const plateY = H - 30

    // update + draw hotdogs
    const remaining: Hotdog[] = []
    for (const h of hotdogsRef.current) {
      h.y += h.vy
      // AABB collision with plate
      const hitX = h.x + h.size > plateX && h.x < plateX + plateW
      const hitY = h.y + h.size > plateY && h.y + h.size < plateY + PLATE_H + h.vy + 8
      if (hitX && hitY) {
        caughtRef.current += 1
        setCaught(caughtRef.current)
        // particles
        for (let i = 0; i < 8; i++) {
          particlesRef.current.push({
            x: h.x + h.size / 2,
            y: h.y + h.size / 2,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4 - 1,
            life: 1,
          })
        }
        if (caughtRef.current >= GOAL) {
          endGame("won")
          return
        }
        continue
      }
      if (h.y > H) {
        setMissed((m) => m + 1)
        continue
      }
      remaining.push(h)
      ctx.font = `${h.size}px serif`
      ctx.textBaseline = "top"
      ctx.fillText("🌭", h.x, h.y)
    }
    hotdogsRef.current = remaining

    // particles
    const liveParticles: Particle[] = []
    for (const p of particlesRef.current) {
      p.x += p.vx
      p.y += p.vy
      p.life -= 0.03
      if (p.life > 0) {
        liveParticles.push(p)
        ctx.globalAlpha = Math.max(p.life, 0)
        ctx.font = "16px serif"
        ctx.fillText("✨", p.x, p.y)
        ctx.globalAlpha = 1
      }
    }
    particlesRef.current = liveParticles

    // draw plate
    ctx.fillStyle = "#ffe500"
    ctx.shadowColor = "#ffe500"
    ctx.shadowBlur = 16
    ctx.beginPath()
    ctx.roundRect(plateX, plateY, plateW, PLATE_H, 7)
    ctx.fill()
    ctx.shadowBlur = 0

    rafRef.current = requestAnimationFrame(loop)
  }, [endGame])

  const startGame = useCallback(() => {
    caughtRef.current = 0
    hotdogsRef.current = []
    particlesRef.current = []
    setCaught(0)
    setMissed(0)
    setTimeLeft(DURATION)
    stateRef.current = "playing"
    setState("playing")

    let speed = 1.8
    spawnRef.current = setInterval(() => {
      if (stateRef.current !== "playing") return
      const canvas = canvasRef.current
      if (!canvas) return
      speed += 0.12
      hotdogsRef.current.push({
        x: Math.random() * (canvas.width - HOTDOG_SIZE),
        y: -HOTDOG_SIZE,
        vy: speed,
        size: HOTDOG_SIZE,
      })
    }, SPAWN_MS)

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          if (caughtRef.current < GOAL) endGame("lost")
          return 0
        }
        return t - 1
      })
    }, 1000)

    rafRef.current = requestAnimationFrame(loop)
  }, [loop, endGame])

  useEffect(() => {
    return () => cleanup()
  }, [cleanup])

  // pointer / touch movement
  const handleMove = useCallback((clientX: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const rel = (clientX - rect.left) / rect.width
    plateXRef.current = Math.min(Math.max(rel, 0), 1)
  }, [])

  const timeColor =
    timeLeft > 15
      ? "text-neon-green"
      : timeLeft > 7
        ? "text-neon-yellow"
        : "text-neon-pink"

  const progress = Math.min((caught / GOAL) * 100, 100)

  return (
    <div className="w-full max-w-md mx-auto">
      {/* HUD */}
      <div className="grid grid-cols-3 gap-2">
        <HudCard label="TIEMPO" value={`${timeLeft}s`} valueClass={timeColor} />
        <HudCard
          label="ATRAPADOS"
          value={`${caught}/${GOAL}`}
          valueClass="text-neon-cyan"
        />
        <HudCard label="PERDIDOS" value={`${missed}`} valueClass="text-foreground/70" />
      </div>

      {/* progress bar */}
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-2">
        <div
          className="h-full rounded-full bg-neon-yellow transition-[width] duration-200 glow-yellow"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Canvas */}
      <div className="relative mt-3 overflow-hidden rounded-lg border border-neon-cyan/30 bg-surface glow-cyan">
        <canvas
          ref={canvasRef}
          width={400}
          height={420}
          className="block w-full touch-none"
          style={{ aspectRatio: "400 / 420" }}
          onMouseMove={(e) => handleMove(e.clientX)}
          onTouchMove={(e) => {
            e.preventDefault()
            handleMove(e.touches[0].clientX)
          }}
        />

        {/* Overlays */}
        {state === "ready" && (
          <Overlay>
            <button
              onClick={startGame}
              className="animate-pulse-neon rounded-md bg-neon-yellow px-8 py-4 font-mono text-lg font-bold text-black transition-transform hover:scale-105 active:scale-95"
            >
              ▶ COMENZAR
            </button>
            <p className="mt-4 max-w-[16rem] text-center font-mono text-xs text-foreground/60">
              Mové el plato y atrapá {GOAL} panchos antes de que se acabe el tiempo
            </p>
          </Overlay>
        )}

        {state === "lost" && (
          <Overlay>
            <h2 className="font-mono text-2xl font-bold text-neon-pink text-glow-pink text-balance text-center">
              ¡SE ACABÓ EL TIEMPO!
            </h2>
            <p className="mt-3 font-mono text-sm text-foreground/70">
              Atrapaste {caught} de {GOAL} panchos
            </p>
            <button
              onClick={startGame}
              className="mt-6 rounded-md border border-neon-yellow px-6 py-3 font-mono text-sm font-bold text-neon-yellow transition-transform hover:scale-105 active:scale-95 glow-yellow"
            >
              🔄 REINTENTAR
            </button>
          </Overlay>
        )}

        {state === "won" && (
          <Overlay>
            <div className="animate-float text-5xl">🎉</div>
            <h2 className="mt-3 font-mono text-2xl font-bold text-neon-green text-glow-green text-balance text-center">
              ¡DESAFÍO COMPLETADO!
            </h2>
            <div className="mt-5 h-2 w-48 overflow-hidden rounded-full bg-surface-2">
              <div className="animate-loading-bar h-full rounded-full bg-neon-green glow-green" />
            </div>
            <button
              onClick={onWin}
              className="mt-6 animate-fade-in-up rounded-md bg-neon-green px-6 py-3 font-mono text-sm font-bold text-black transition-transform hover:scale-105 active:scale-95"
              style={{ animationDelay: "1.6s" }}
            >
              VER INVITACIÓN →
            </button>
          </Overlay>
        )}
      </div>
    </div>
  )
}

function HudCard({
  label,
  value,
  valueClass,
}: {
  label: string
  value: string
  valueClass: string
}) {
  return (
    <div className="rounded-md border border-white/10 bg-surface-2 px-2 py-2 text-center">
      <div className={`font-mono text-lg font-bold ${valueClass}`}>{value}</div>
      <div className="mt-0.5 font-mono text-[10px] tracking-widest text-foreground/50">
        {label}
      </div>
    </div>
  )
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 px-4">
      {children}
    </div>
  )
}
