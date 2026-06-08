"use client"

import useSWR from "swr"
import type { RsvpData, Stats } from "@/lib/party"
import { PANCHO_MAP } from "@/lib/party"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function SummaryScreen({ data }: { data: RsvpData }) {
  const { data: stats, isLoading } = useSWR<Stats>("/api/stats", fetcher, {
    refreshInterval: 8000,
  })

  const myPanchos = data.attending ? (PANCHO_MAP[data.pancho_count] ?? 0) : 0
  const attendPct =
    stats && stats.total > 0
      ? Math.round((stats.attending / stats.total) * 100)
      : 0

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-5">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-neon-green/50 bg-neon-green/10 px-4 py-1.5 font-mono text-xs font-bold tracking-widest text-neon-green text-glow-green">
          ✓ CONFIRMADO
        </div>
      </div>

      {/* Card 1 — personal summary */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-surface">
        <div className="border-b border-white/10 bg-neon-yellow/10 px-5 py-3">
          <h2 className="font-mono text-sm font-bold tracking-widest text-neon-yellow">
            TU RESUMEN
          </h2>
        </div>
        <div className="flex flex-col divide-y divide-white/5">
          <SummaryRow label="Nombre" value={data.name || "—"} />
          <SummaryRow
            label="Asistencia"
            value={data.attending ? "¡Voy! 🎉" : "No puedo 😢"}
          />
          <SummaryRow
            label="Panchos estimados"
            value={data.attending ? `${data.pancho_count || "—"} 🌭` : "—"}
          />
          <SummaryRow
            label="Bebidas favoritas"
            value={data.drinks.length ? data.drinks.join(", ") : "—"}
          />
          <SummaryRow label="Toppings" value={data.toppings || "—"} />
          <SummaryRow label="Canción pedida" value={data.song || "—"} />
        </div>
      </div>

      {/* Card 2 — global stats */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-surface">
        <div className="flex items-center gap-2 border-b border-white/10 bg-surface-2 px-5 py-3">
          <span className="h-2 w-2 animate-blink rounded-full bg-neon-green glow-green" />
          <h2 className="font-mono text-sm font-bold tracking-widest text-foreground">
            ESTADÍSTICAS EN TIEMPO REAL
          </h2>
        </div>

        <div className="flex flex-col gap-5 px-5 py-5">
          {isLoading || !stats ? (
            <p className="font-mono text-sm text-foreground/50">Cargando...</p>
          ) : (
            <>
              {/* confirmed bar */}
              <div>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-foreground/60">Confirmados</span>
                  <span className="text-neon-green">
                    {stats.attending}/{stats.total}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-neon-green glow-green transition-[width] duration-500"
                    style={{ width: `${attendPct}%` }}
                  />
                </div>
              </div>

              {/* total panchos */}
              <div className="rounded-lg border border-neon-yellow/30 bg-neon-yellow/5 px-4 py-4 text-center">
                <div className="font-mono text-4xl font-bold text-neon-yellow text-glow-yellow">
                  {stats.totalPanchos}
                </div>
                <div className="mt-1 font-mono text-[10px] tracking-widest text-foreground/50">
                  PANCHOS ESTIMADOS EN TOTAL 🌭
                </div>
              </div>

              {/* top drinks */}
              <div>
                <h3 className="mb-2 font-mono text-[10px] tracking-widest text-foreground/50">
                  TOP BEBIDAS
                </h3>
                {stats.topDrinks.length ? (
                  <div className="flex flex-col gap-2">
                    {stats.topDrinks.map((d, i) => (
                      <div
                        key={d.name}
                        className="flex items-center justify-between rounded-md border border-white/10 bg-surface-2 px-3 py-2"
                      >
                        <span className="font-mono text-sm text-foreground">
                          <span className="text-neon-cyan">#{i + 1}</span>{" "}
                          {d.name}
                        </span>
                        <span className="font-mono text-sm font-bold text-neon-cyan">
                          {d.count}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-foreground/40">
                    Sin datos aún
                  </p>
                )}
              </div>

              {/* top toppings */}
              <div>
                <h3 className="mb-2 font-mono text-[10px] tracking-widest text-foreground/50">
                  TOPPINGS POPULARES
                </h3>
                {stats.topToppings.length ? (
                  <div className="flex flex-wrap gap-2">
                    {stats.topToppings.map((t) => (
                      <span
                        key={t.name}
                        className="rounded-full border border-neon-pink/40 bg-neon-pink/10 px-3 py-1 font-mono text-xs text-neon-pink"
                      >
                        {t.name} · {t.count}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="font-mono text-xs text-foreground/40">
                    Sin datos aún
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <p className="text-center font-mono text-xs text-foreground/40">
        ¡Nos vemos en el cumple! 🌭⚡
      </p>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 py-3">
      <span className="font-mono text-xs text-foreground/50">{label}</span>
      <span className="text-right font-mono text-sm font-bold text-foreground">
        {value}
      </span>
    </div>
  )
}
