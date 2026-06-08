import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const PANCHO_MAP: Record<string, number> = {
  "1": 1,
  "2": 2,
  "3": 3,
  "4 o más": 5,
  "Prefiero no limitarme": 8,
}

type RsvpRow = {
  attending: boolean
  pancho_count: string
  drinks: string[]
  toppings: string
}

export async function GET() {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("rsvps")
      .select("attending, pancho_count, drinks, toppings")

    if (error) {
      console.log("[v0] Stats fetch error:", error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const rows = (data ?? []) as RsvpRow[]

    const total = rows.length
    const attending = rows.filter((r) => r.attending).length

    // Total panchos estimados (solo de quienes asisten)
    const totalPanchos = rows
      .filter((r) => r.attending)
      .reduce((sum, r) => sum + (PANCHO_MAP[r.pancho_count] ?? 0), 0)

    // Conteo de bebidas
    const drinkCounts: Record<string, number> = {}
    for (const r of rows) {
      for (const d of r.drinks ?? []) {
        drinkCounts[d] = (drinkCounts[d] ?? 0) + 1
      }
    }
    const topDrinks = Object.entries(drinkCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)

    // Tokenizar toppings por coma/espacio
    const toppingCounts: Record<string, number> = {}
    for (const r of rows) {
      const tokens = (r.toppings ?? "")
        .toLowerCase()
        .split(/[,\s]+/)
        .map((t) => t.trim())
        .filter((t) => t.length > 1)
      for (const t of tokens) {
        toppingCounts[t] = (toppingCounts[t] ?? 0) + 1
      }
    }
    const topToppings = Object.entries(toppingCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)

    return NextResponse.json({
      attending,
      total,
      totalPanchos,
      topDrinks,
      topToppings,
    })
  } catch (err) {
    console.log("[v0] Stats route error:", err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
