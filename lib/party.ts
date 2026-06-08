export type Screen = "lock" | "game" | "invite" | "rsvp" | "summary"

export type RsvpData = {
  name: string
  attending: boolean | null
  pancho_count: string
  drinks: string[]
  toppings: string
  song: string
}

export type Stats = {
  attending: number
  total: number
  totalPanchos: number
  topDrinks: { name: string; count: number }[]
  topToppings: { name: string; count: number }[]
}

// Detalles del cumple — editá acá
export const PARTY = {
  name: "MARTÍN",
  date: "Sábado 12 de Julio",
  time: "20:30 hs",
  place: "Casa de Martín · Av. Siempreviva 742",
}

export const PANCHO_OPTIONS = [
  { value: "1", label: "1", emoji: "🌭" },
  { value: "2", label: "2", emoji: "🌭🌭" },
  { value: "3", label: "3", emoji: "🌭🌭🌭" },
  { value: "4 o más", label: "4 o +", emoji: "🌭🌭🌭🌭" },
  { value: "Prefiero no limitarme", label: "Sin límite ∞", emoji: "♾️" },
]

export const DRINK_OPTIONS = [
  "Coca-Cola",
  "Sprite",
  "Fanta",
  "Cerveza",
  "Fernet",
  "Vino",
  "Agua",
]

export const PANCHO_MAP: Record<string, number> = {
  "1": 1,
  "2": 2,
  "3": 3,
  "4 o más": 5,
  "Prefiero no limitarme": 8,
}
