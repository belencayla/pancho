import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, attending, pancho_count, drinks, toppings, song } = body

    const supabase = await createClient()

    const { error } = await supabase.from("rsvps").insert({
      guest_name: name ?? "",
      attending: Boolean(attending),
      pancho_count: pancho_count ?? "",
      drinks: Array.isArray(drinks) ? drinks : [],
      toppings: toppings ?? "",
      song: song ?? "",
    })

    if (error) {
      console.log("[v0] RSVP insert error:", error.message)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.log("[v0] RSVP route error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
