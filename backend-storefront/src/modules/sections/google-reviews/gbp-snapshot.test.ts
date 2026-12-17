import { describe, expect, it, vi } from "vitest"
vi.mock("server-only", () => ({}))
import { dinInstantaneu } from "./gbp-snapshot"

const baza = {
  schema: "ardmag-gbp-recenzii-v1",
  preluatLa: "2026-12-17T06:20:00.000Z",
  expiraLa: "2027-01-16T06:20:00.000Z",
  nota: 4.8,
  total: 61,
  recenzii: [
    { autor: "Autor test", poza: "https://lh3.googleusercontent.com/x", text: " Text de test " },
    { autor: "", poza: "", text: "Anonim de test" },
    { autor: "Fara text", poza: "", text: "  " },
  ],
}

describe("instantaneul GBP din hero", () => {
  it("pastreaza nota si totalul Google, scoate recenziile fara text, anonimii devin Client Google", () => {
    const r = dinInstantaneu(baza, new Date("2026-12-18T00:00:00Z"))
    expect(r).toEqual({
      nota: 4.8,
      total: 61,
      recenzii: [
        { autor: "Autor test", poza: "https://lh3.googleusercontent.com/x", text: "Text de test" },
        { autor: "Client Google", poza: undefined, text: "Anonim de test" },
      ],
    })
  })
  it("nu arata un instantaneu mai vechi de 30 de zile, chiar daca expiraLa e mai tarziu", () => {
    expect(dinInstantaneu(baza, new Date("2027-01-16T06:20:01Z"))).toBeNull()
    expect(dinInstantaneu({ ...baza, expiraLa: "2027-12-31T00:00:00Z" }, new Date("2027-01-17T00:00:00Z"))).toBeNull()
  })
  it("refuza alta schema sau date lipsa", () => {
    expect(dinInstantaneu({ ...baza, schema: "alta" }, new Date("2026-12-18T00:00:00Z"))).toBeNull()
    expect(dinInstantaneu({ ...baza, total: null }, new Date("2026-12-18T00:00:00Z"))).toBeNull()
  })
})
