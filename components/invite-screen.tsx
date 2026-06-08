"use client"

import { PARTY } from "@/lib/party"

export default function InviteScreen({ onConfirm }: { onConfirm: () => void }) {
  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center gap-5">
      {/* Access badge */}
      <div className="inline-flex items-center gap-2 rounded-full border border-neon-green/50 bg-neon-green/10 px-4 py-1.5 font-mono text-xs font-bold tracking-widest text-neon-green text-glow-green">
        🔓 ACCESO CONCEDIDO
      </div>

      {/* Card */}
      <div className="animate-fade-in-up w-full overflow-hidden rounded-xl border border-white/10 bg-surface">
        {/* top decorative bar */}
        <div
          className="h-1.5 w-full"
          style={{
            background:
              "linear-gradient(90deg, #ff2d78, #ffe500, #00f5ff, #00ff9d)",
          }}
        />

        <div className="flex flex-col gap-5 px-6 py-7">
          <div className="text-center">
            <p className="font-mono text-sm tracking-widest text-neon-yellow text-glow-yellow">
              Te invita a celebrar
            </p>
            <h1
              className="mt-2 font-mono text-5xl font-bold leading-none text-balance"
              style={{
                background: "linear-gradient(90deg, #ffe500, #ff2d78)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {"Belen"}
            </h1>
          </div>

          {/* separator */}
          <div
            className="h-px w-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,229,0,0.6), transparent)",
            }}
          />

          {/* details */}
          <div className="flex flex-col gap-3">
            <DetailRow icon="📅" label="FECHA" value={"27 de junio"} />
            <DetailRow icon="🕗" label="HORA" value={"19:00"} />
            <DetailRow icon="📍" label="LUGAR" value={"Casa de Lucas"} />
          </div>

          {/* dashed box */}
          <div className="rounded-lg border-2 border-dashed border-neon-yellow/60 bg-neon-yellow/5 px-4 py-3 text-center font-mono text-sm text-neon-yellow">
            🌭 A comerse el pancho
          </div>

          {/* bottom decorative bar */}
          <div
            className="h-1.5 w-full rounded-full"
            style={{
              background:
                "linear-gradient(90deg, #00ff9d, #00f5ff, #ffe500, #ff2d78)",
            }}
          />
        </div>
      </div>

      <button
        onClick={onConfirm}
        className="w-full rounded-md bg-neon-yellow px-6 py-4 font-mono text-base font-bold tracking-wide text-black shadow-[0_0_20px_rgba(255,229,0,0.5)] transition-transform hover:scale-[1.02] active:scale-95"
      >
        ¿VENÍS? CONFIRMÁ ACÁ →
      </button>
    </div>
  )
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: string
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-white/10 bg-surface-2 px-4 py-3">
      <span className="text-xl" aria-hidden>
        {icon}
      </span>
      <div className="flex flex-col">
        <span className="font-mono text-[10px] tracking-widest text-foreground/50">
          {label}
        </span>
        <span className="font-mono text-sm font-bold text-foreground">
          {value}
        </span>
      </div>
    </div>
  )
}
