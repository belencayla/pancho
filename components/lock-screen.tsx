"use client"

import { useEffect, useState } from "react"

const TERMINAL_TEXT = "ACCESO_DENEGADO://inv_cumple.enc"

export default function LockScreen({ onStart }: { onStart: () => void }) {
  const [typed, setTyped] = useState("")
  const [done, setDone] = useState(false)

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      i++
      setTyped(TERMINAL_TEXT.slice(0, i))
      if (i >= TERMINAL_TEXT.length) {
        clearInterval(interval)
        setTimeout(() => setDone(true), 400)
      }
    }, 55)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full max-w-md mx-auto rounded-lg border border-neon-pink/40 bg-surface glow-pink overflow-hidden">
      {/* OS top bar */}
      <div className="flex items-center gap-2 border-b border-white/10 bg-surface-2 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f56]" aria-hidden />
        <span className="h-3 w-3 rounded-full bg-neon-yellow" aria-hidden />
        <span className="h-3 w-3 rounded-full bg-neon-green" aria-hidden />
        <span className="ml-3 font-mono text-xs tracking-widest text-foreground/60">
          SISTEMA PROTEGIDO v2.0
        </span>
      </div>

      <div className="flex flex-col items-center gap-6 px-6 py-10">
        {/* Lock icon */}
        <div className="animate-float">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-neon-pink glow-pink">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ff2d78"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
        </div>

        {/* Terminal */}
        <div className="w-full rounded-md border border-neon-cyan/30 bg-black/60 px-4 py-3 font-mono text-sm">
          <span className="text-neon-green">$ </span>
          <span className="text-neon-cyan text-glow-cyan">{typed}</span>
          <span className="animate-blink text-neon-cyan">▋</span>
        </div>

        {/* Title */}
        <h1 className="text-center font-mono text-3xl font-bold leading-tight text-balance">
          <span className="text-neon-yellow text-glow-yellow">INVITACIÓN</span>{" "}
          <span className="text-neon-cyan text-glow-cyan">BLOQUEADA</span>
        </h1>

        {/* Stats grid */}
        <div className="grid w-full grid-cols-3 gap-2">
          {[
            { label: "NIVEL", value: "01" },
            { label: "TIEMPO", value: "30s" },
            { label: "META", value: "15 🌭" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-md border border-white/10 bg-surface-2 px-2 py-3 text-center"
            >
              <div className="font-mono text-lg font-bold text-neon-yellow">
                {s.value}
              </div>
              <div className="mt-1 font-mono text-[10px] tracking-widest text-foreground/50">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Start button */}
        {done && (
          <button
            onClick={onStart}
            className="animate-fade-in-up animate-pulse-neon w-full rounded-md bg-neon-yellow px-6 py-4 font-mono text-base font-bold tracking-wide text-black transition-transform hover:scale-[1.02] active:scale-95"
          >
            ⚡ INICIAR DESAFÍO
          </button>
        )}
      </div>
    </div>
  )
}
