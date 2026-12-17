import "server-only"
import { createHash, createHmac } from "node:crypto"
import type { RecenziiHero } from "./HeroReviewCard"

// Varianta 2 a recenziilor din hero (numai test.ardmag.ro, RECENZII_SURSA=gbp): instantaneul
// zilnic din Google Business Profile API, scris de sync-ul de pe vm-aibaza intr-un bucket R2
// cu jurisdictie EU si citit aici, pe server (functiile Vercel ruleaza in fra1), cu o cheie R2
// numai de citire. Politica GBP: continut stocat cel mult 30 de zile, nemodificat si neagregat;
// de aceea afisam nota si totalul exact cum le da Google, iar un instantaneu expirat nu se arata.
// Sursa si regulile: aibaza-paperclip, docs/reparatii/gbp-api-ardmag-20261217/README.md

const ZILE_MAX = 30

type Instantaneu = {
  schema: string
  preluatLa: string
  expiraLa: string
  nota: number | null
  total: number | null
  recenzii: { autor: string; poza: string; text: string }[]
}

const hmac = (k: string | Uint8Array, s: string): Uint8Array => Uint8Array.from(createHmac("sha256", k).update(s).digest())
const sha = (s: string) => createHash("sha256").update(s).digest("hex")

export function antetS3(url: URL, keyId: string, secret: string, acum: Date): Record<string, string> {
  const amz = acum.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
  const zi = amz.slice(0, 8)
  const corp = sha("")
  const canonic = ["GET", url.pathname, "", `host:${url.host}\nx-amz-content-sha256:${corp}\nx-amz-date:${amz}\n`, "host;x-amz-content-sha256;x-amz-date", corp].join("\n")
  const scop = `${zi}/auto/s3/aws4_request`
  const cheie = hmac(hmac(hmac(hmac("AWS4" + secret, zi), "auto"), "s3"), "aws4_request")
  const semnatura = createHmac("sha256", cheie).update(["AWS4-HMAC-SHA256", amz, scop, sha(canonic)].join("\n")).digest("hex")
  return {
    "x-amz-content-sha256": corp,
    "x-amz-date": amz,
    authorization: `AWS4-HMAC-SHA256 Credential=${keyId}/${scop}, SignedHeaders=host;x-amz-content-sha256;x-amz-date, Signature=${semnatura}`,
  }
}

export function dinInstantaneu(j: Instantaneu, acum = new Date()): RecenziiHero | null {
  if (j?.schema !== "ardmag-gbp-recenzii-v1") return null
  const preluat = Date.parse(j.preluatLa)
  const expira = Date.parse(j.expiraLa)
  if (!(preluat > 0) || !(expira > 0)) return null
  if (acum.getTime() > Math.min(expira, preluat + ZILE_MAX * 86400e3)) return null
  const recenzii = (j.recenzii || [])
    .filter((r) => String(r.text || "").trim())
    .map((r) => ({ autor: r.autor || "Client Google", poza: r.poza || undefined, text: String(r.text).trim() }))
  const nota = Number(j.nota)
  const total = Number(j.total)
  if (!recenzii.length || !(nota > 0) || !(total > 0)) return null
  return { nota, total, recenzii }
}

// Intoarce null la orice problema (lipsa configurare, R2 indisponibil, instantaneu expirat):
// hero-ul revine atunci la cele doua articole, ca in varianta 1.
export async function citesteRecenziiGbp(): Promise<RecenziiHero | null> {
  const { GBP_R2_ENDPOINT: endpoint, GBP_R2_BUCKET: bucket, GBP_R2_KEY_ID: keyId, GBP_R2_SECRET: secret } = process.env
  const obiect = process.env.GBP_R2_OBJECT || "recenzii-gbp.json"
  if (!endpoint || !bucket || !keyId || !secret) return null
  // Niciodata la build: continutul ar ramane in artefactele deployului peste 30 de zile.
  if (process.env.NEXT_PHASE === "phase-production-build") return null
  try {
    const url = new URL(`${endpoint.replace(/\/+$/, "")}/${bucket}/${obiect}`)
    if (!/^[0-9a-f]{32}\.eu\.r2\.cloudflarestorage\.com$/.test(url.host)) return null
    const r = await fetch(url, {
      headers: antetS3(url, keyId, secret, new Date()),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
    if (!r.ok) return null
    return dinInstantaneu(await r.json())
  } catch {
    return null
  }
}
