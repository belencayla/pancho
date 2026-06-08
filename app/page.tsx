"use client"

import { useState } from "react"
import type { RsvpData, Screen } from "@/lib/party"
import LockScreen from "@/components/lock-screen"
import GameScreen from "@/components/game-screen"
import InviteScreen from "@/components/invite-screen"
import RsvpScreen from "@/components/rsvp-screen"
import SummaryScreen from "@/components/summary-screen"

export default function Page() {
  const [screen, setScreen] = useState<Screen>("lock")
  const [rsvp, setRsvp] = useState<RsvpData>({
    attending: null,
    pancho_count: "",
    drinks: [],
    toppings: "",
    song: "",
  })

  return (
    <main className="grid-bg relative min-h-dvh w-full overflow-hidden">
      {/* scanline overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-30"
        aria-hidden
      >
        <div
          className="h-24 w-full"
          style={{
            background:
              "linear-gradient(180deg, transparent, rgba(0,245,255,0.06), transparent)",
            animation: "scanline 6s linear infinite",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-dvh w-full items-center justify-center px-4 py-10">
        {screen === "lock" && <LockScreen onStart={() => setScreen("game")} />}
        {screen === "game" && <GameScreen onWin={() => setScreen("invite")} />}
        {screen === "invite" && (
          <InviteScreen onConfirm={() => setScreen("rsvp")} />
        )}
        {screen === "rsvp" && (
          <RsvpScreen
            data={rsvp}
            setData={setRsvp}
            onComplete={() => setScreen("summary")}
          />
        )}
        {screen === "summary" && <SummaryScreen data={rsvp} />}
      </div>
    </main>
  )
}
