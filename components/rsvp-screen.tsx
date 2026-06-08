"use client"

import { useState } from "react"
import type { RsvpData } from "@/lib/party"
import { DRINK_OPTIONS, PANCHO_OPTIONS } from "@/lib/party"

const TOTAL_STEPS = 5

export default function RsvpScreen({
  data,
  setData,
  onComplete,
}: {
  data: RsvpData
  setData: (d: RsvpData) => void
  onComplete: () => void
}) {
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canProceed =
    step === 1 ? data.attending !== null && data.name.trim().length > 0 : true

  const next = async () => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1)
      return
    }
    // submit
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          attending: data.attending,
          pancho_count: data.pancho_count,
          drinks: data.drinks,
          toppings: data.toppings,
          song: data.song,
        }),
      })
      if (!res.ok) throw new Error("No se pudo enviar")
      onComplete()
    } catch (err) {
      console.log("[v0] RSVP submit error:", err)
      setError("Hubo un error al enviar. Probá de nuevo.")
      setSubmitting(false)
    }
  }

  const back = () => setStep((s) => Math.max(1, s - 1))

  const toggleDrink = (drink: string) => {
    const has = data.drinks.includes(drink)
    setData({
      ...data,
      drinks: has
        ? data.drinks.filter((d) => d !== drink)
        : [...data.drinks, drink],
    })
  }

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-5">
      {/* progress segments */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < step ? "bg-neon-yellow glow-yellow" : "bg-surface-2"
            }`}
          />
        ))}
      </div>
      <p className="font-mono text-xs tracking-widest text-foreground/50">
        PREGUNTA {step} DE {TOTAL_STEPS}
      </p>

      {/* card */}
      <div className="min-h-[20rem] rounded-xl border border-white/10 bg-surface px-6 py-7">
        {step === 1 && (
          <StepShell emoji="🎉" title="¿Vas a venir?">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="guest-name"
                className="font-mono text-xs tracking-widest text-foreground/50"
              >
                TU NOMBRE
              </label>
              <input
                id="guest-name"
                type="text"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Escribí tu nombre..."
                className="w-full rounded-md border border-white/15 bg-surface-2 px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-foreground/30 focus:border-neon-cyan focus:glow-cyan"
              />
            </div>
            <div className="grid grid-cols-1 gap-3">
              <ChoiceButton
                active={data.attending === true}
                activeClass="border-neon-green text-neon-green glow-green"
                onClick={() => setData({ ...data, attending: true })}
              >
                ¡Sí, voy! 🎉
              </ChoiceButton>
              <ChoiceButton
                active={data.attending === false}
                activeClass="border-neon-pink text-neon-pink glow-pink"
                onClick={() => setData({ ...data, attending: false })}
              >
                No puedo 😢
              </ChoiceButton>
            </div>
          </StepShell>
        )}

        {step === 2 && (
          <StepShell emoji="🌭" title="¿Cuántos panchos pensás comer?">
            <div className="grid grid-cols-2 gap-3">
              {PANCHO_OPTIONS.map((opt) => (
                <ChoiceButton
                  key={opt.value}
                  active={data.pancho_count === opt.value}
                  activeClass="border-neon-yellow text-neon-yellow glow-yellow"
                  onClick={() => setData({ ...data, pancho_count: opt.value })}
                >
                  <span className="block text-lg">{opt.emoji}</span>
                  <span className="block text-xs">{opt.label}</span>
                </ChoiceButton>
              ))}
            </div>
          </StepShell>
        )}

        {step === 3 && (
          <StepShell emoji="🥤" title="¿Qué tomás? (elegí las que quieras)">
            <div className="grid grid-cols-2 gap-3">
              {DRINK_OPTIONS.map((drink) => (
                <ChoiceButton
                  key={drink}
                  active={data.drinks.includes(drink)}
                  activeClass="border-neon-cyan text-neon-cyan glow-cyan"
                  onClick={() => toggleDrink(drink)}
                >
                  {drink}
                </ChoiceButton>
              ))}
            </div>
          </StepShell>
        )}

        {step === 4 && (
          <StepShell emoji="🧂" title="¿Toppings favoritos?">
            <textarea
              value={data.toppings}
              onChange={(e) => setData({ ...data, toppings: e.target.value })}
              placeholder="Ej: mostaza, mayonesa, papitas pay..."
              rows={4}
              className="w-full resize-none rounded-md border border-white/15 bg-surface-2 px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-foreground/30 focus:border-neon-cyan focus:glow-cyan"
            />
          </StepShell>
        )}

        {step === 5 && (
          <StepShell emoji="🎵" title="¿Qué canción no puede faltar?">
            <input
              type="text"
              value={data.song}
              onChange={(e) => setData({ ...data, song: e.target.value })}
              placeholder="Nombre de la canción o artista..."
              className="w-full rounded-md border border-white/15 bg-surface-2 px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-foreground/30 focus:border-neon-cyan focus:glow-cyan"
            />
          </StepShell>
        )}
      </div>

      {error && (
        <p className="font-mono text-xs text-neon-pink text-center">{error}</p>
      )}

      {/* nav */}
      <div className="flex items-center gap-3">
        {step > 1 && (
          <button
            onClick={back}
            disabled={submitting}
            className="rounded-md border border-white/20 px-5 py-3 font-mono text-sm font-bold text-foreground/70 transition-colors hover:text-foreground disabled:opacity-40"
          >
            ATRÁS
          </button>
        )}
        <button
          onClick={next}
          disabled={!canProceed || submitting}
          className="flex-1 rounded-md bg-neon-yellow px-5 py-3 font-mono text-sm font-bold text-black transition-transform hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting
            ? "ENVIANDO..."
            : step === TOTAL_STEPS
              ? "CONFIRMAR ✓"
              : "SIGUIENTE →"}
        </button>
      </div>
    </div>
  )
}

function StepShell({
  emoji,
  title,
  children,
}: {
  emoji: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="animate-fade-in-up flex flex-col gap-5">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-4xl" aria-hidden>
          {emoji}
        </span>
        <h2 className="font-mono text-lg font-bold text-balance">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function ChoiceButton({
  active,
  activeClass,
  onClick,
  children,
}: {
  active: boolean
  activeClass: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md border bg-surface-2 px-4 py-4 text-center font-mono text-sm font-bold transition-all ${
        active
          ? activeClass
          : "border-white/15 text-foreground/80 hover:border-white/30"
      }`}
    >
      {children}
    </button>
  )
}
