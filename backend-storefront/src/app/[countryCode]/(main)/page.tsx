import { Metadata } from "next"
import { connection } from "next/server"
import { TruckIcon, ReturnIcon, SecureIcon, SupportIcon } from '@modules/@shared/icons/TrustIcons'
import { TrustBanner } from '@modules/@shared/components/trust-banner'
import { SectionHead } from '@modules/@shared/components/section-head'
import { Hero, HeroRotator, HeroSideReviews, HERO_EXPERIMENT } from '@modules/sections/hero'
import { getHeroFallback } from '@modules/sections/hero/hero-fallback'
import { productToHero } from '@modules/sections/hero/product-to-hero'
import { QuickCategories } from '@modules/sections/quick-categories'
import { SupplierStrip } from '@modules/sections/supplier-strip'
import { ProductGrid } from '@modules/products/product-grid'
import { SiteHeaderShell } from '@modules/layout/site-header'
import { SiteFooter } from '@modules/layout/site-footer'
import { listCategories } from '@lib/data/categories'
import { listProducts } from '@lib/data/products'
import { productToCard } from '@lib/util/adapters/product-to-card'
import { formatCategoryTitle } from '@lib/util/category-title'
import { listArticles } from '@lib/blog'
import { citesteRecenziiGbp } from '@modules/sections/google-reviews/gbp-snapshot'
import { HttpTypes } from '@medusajs/types'

const CAT_IMAGE_MAP: Record<string, string> = {
  'discuri-de-taiere': '/design-temp/cat-discuri-thumb.webp',
  'slefuire-piatra': '/design-temp/cat-slefuire-thumb.webp',
  'mastici-tenax': '/design-temp/cat-mastici-thumb.webp',
  'solutii-pentru-piatra': '/design-temp/cat-solutii-thumb.webp',
  'diverse': '/design-temp/cat-diverse-thumb.webp',
  'abrazivi-si-perii': '/design-temp/cat-abrazivi-perii-thumb.webp',
  'abrazivi-oala': '/design-temp/cat-abrazivi-oala-thumb.webp',
  'seturi-complete': '/design-temp/cat-pachete-thumb.webp',
  'pachete-promotionale': '/design-temp/cat-pachete-thumb.webp',
  'mese-de-taiat': '/design-temp/cat-pachete-thumb.webp',
}

type Props = {
  params: Promise<{ countryCode: string }>
}

export const revalidate = 3600

export const metadata: Metadata = {
  title: "ARDMAG - Experți în piatră de peste 25 de ani",
  description: "Distribuitor autorizat Tenax in Romania. Scule diamantate, mastici, abrazive si consumabile pentru prelucrarea pietrei naturale. Livrare 24-48h in toata tara.",
  alternates: { canonical: "/ro" },
  openGraph: {
    title: "ARDMAG - Experți în piatră de peste 25 de ani",
    description: "Distribuitor autorizat Tenax in Romania. Scule diamantate, mastici si consumabile pentru ateliere de piatra.",
    url: "/ro",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "ARDMAG - Experti in piatra de peste 25 de ani" }],
  },
}

export default async function HomePage({ params }: Props) {
  const { countryCode } = await params

  // Varianta 2 a recenziilor, numai unde RECENZII_SURSA=gbp (test.ardmag.ro); altfel ramane Places.
  // connection(): pe aceasta cale pagina se randeaza la cerere, ca recenziile sa nu ramana in
  // HTML-ul static al deployului peste limita de 30 de zile din politica Google.
  let recenziiGbp: Awaited<ReturnType<typeof citesteRecenziiGbp>> | undefined
  if (process.env.RECENZII_SURSA === 'gbp') {
    await connection()
    recenziiGbp = await citesteRecenziiGbp()
  }

  const [categories, allProductsResult, articles] = await Promise.all([
    listCategories(undefined, { staticCache: true }).catch(() => [] as HttpTypes.StoreProductCategory[]),
    listProducts({
      pageParam: 1,
      queryParams: {
        limit: 100,
        fields: '*variants.calculated_price,+variants.inventory_quantity,+metadata,+tags,+images',
      },
      countryCode,
      publicFetch: true,
    }).catch(() => ({ response: { products: [], count: 0 }, nextPage: null })),
    listArticles().catch(() => []),
  ])

  const allProducts = allProductsResult.response.products

  const featuredProduct = allProducts.find((p) =>
    p.tags?.some((t) => t.value === "featured")
  )
  const heroPropsBase = featuredProduct
    ? productToHero(featuredProduct, countryCode)
    : getHeroFallback(countryCode)

  // Override sideCards with the latest published articles (auto-updating).
  // Cu 3+ articole, HeroSideTicker le roteste vertical prin pool (max 6);
  // sub 3, gridul static clasic cu primele 2.
  const articleCards = articles.slice(0, 6).map((a) => ({
    kicker: a.kicker ?? (a.tags?.[0] ?? "Ghid"),
    title: a.title,
    description: a.description,
    image: a.heroImage ?? "/design-temp/hero-ghid.jpg",
    imageAlt: a.title,
    ctaLabel: "Citește articolul →",
    ctaHref: `/blog/${a.slug}`,
  }))
  const heroProps = articleCards.length >= 2
    ? { ...heroPropsBase, sideCards: articleCards.slice(0, 2) }
    : heroPropsBase

  const promoProducts = allProducts
    .filter((p) =>
      (p.variants ?? []).some((v: any) => {
        const cp = v.calculated_price
        return cp?.original_amount != null && cp.original_amount > cp.calculated_amount
      })
    )
    .slice(0, 8)

  const newProducts = [...allProducts]
    .sort((a, b) => {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0
      return bTime - aTime
    })
    .slice(0, 4)

  const quickCatItems = categories
    .filter((c) => c.handle !== 'mese-de-taiat')
    .slice(0, 8)
    .map((cat) => ({
      href: `/categories/${cat.handle}`,
      image: CAT_IMAGE_MAP[cat.handle ?? ''] ?? '/design-temp/cat-seturi-thumb.webp',
      imageAlt: formatCategoryTitle(cat.name ?? ''),
      label: formatCategoryTitle(cat.name ?? ''),
      count: (cat as any).products?.length ?? 0,
    }))

  return (
    <>
      <SiteHeaderShell countryCode={countryCode} />

      <main className="page-inner">

        {/* V2: pe telefon categoriile (si linkul spre catalog) urca inaintea
            hero-ului prin `order` in CSS; in DOM raman dupa hero, o singura data */}
        <div className="home-top">
          {/* HERO -- experiment A/B hero_tenax30_v1 (rotatie client-side, 4 variante);
              kill-switch: goleste HERO_EXPERIMENT.variants pentru a reveni la Hero clasic.
              V2: cifrele si al doilea buton sunt ascunse din CSS (.home-top), nu scoase din date */}
          {HERO_EXPERIMENT.variants.length > 0 ? (
            <div className="hero">
              <HeroRotator
                experiment={HERO_EXPERIMENT.name}
                rotateMs={HERO_EXPERIMENT.rotateMs}
                variants={HERO_EXPERIMENT.variants}
              />
              {/* dreapta: sus articolul in rotatie, jos recenziile Google;
                  fara recenzii revine la 2 articole (ticker la 3+, altfel static) */}
              <HeroSideReviews cards={articleCards.length >= 2 ? articleCards : heroProps.sideCards} gbp={recenziiGbp} />
            </div>
          ) : (
            <Hero {...heroProps} headingLevel="h1" />
          )}

          {/* Quick categories -- real Medusa categories, ordered by admin rank */}
          <QuickCategories items={quickCatItems} />
          <a className="home-all-link" href="/produse">Toate produsele →</a>
        </div>

        {/* Promo products -- real data with promo:30 tag */}
        {promoProducts.length > 0 && (
          <>
            <SectionHead
              title="La reducere"
              seeAllHref={`/promotii`}
              seeAllLabel="Toate promoțiile →"
            />
            {/* pe telefon se vad numai primele 4 (CSS .home-promo) */}
            <div className="home-promo">
            <ProductGrid
              variant="mini"
              products={promoProducts.map((p) => productToCard(p, countryCode))}
              countryCode={countryCode}
              priorityCount={2}
            />
            </div>
          </>
        )}

        {/* Trust banner */}
        <TrustBanner variant="banner" items={[
          { icon: <TruckIcon fill="none" strokeLinecap="round" />, title: "Livrare 24-48h", subtitle: "țara întreagă" },
          { icon: <ReturnIcon fill="none" strokeLinecap="round" />, title: "14 zile retur", subtitle: "fără întrebări" },
          { icon: <SecureIcon fill="none" strokeLinecap="round" />, title: "Distribuitor autorizat", subtitle: "Tenax · Sait · Delta" },
          { icon: <SupportIcon fill="none" strokeLinecap="round" />, title: "Suport tehnic", subtitle: "L-V 08-16 · RO" },
        ]} />

        {/* Supplier strip */}
        <SupplierStrip
          heading="Distribuitor autorizat pentru"
          allHref="/produse"
          allLabel="Vezi toți partenerii →"
          suppliers={[
            { href: "/produse?brand=tenax", image: "/design-temp/dist-tenax.webp", imageAlt: "Tenax", sub: "Italia · 1960" },
            { href: "/produse?brand=sait", image: "/design-temp/dist-sait.webp", imageAlt: "Sait", sub: "Italia · 1953" },
            { href: "/produse?brand=woosuk", image: "/design-temp/dist-woosuk.webp", imageAlt: "Woosuk", sub: "Korea" },
            { href: "/produse?brand=diatex", image: "/design-temp/dist-diatex.webp", imageAlt: "Diatex", sub: "Franța" },
            { href: "/produse?brand=fox-ironstone", image: "/design-temp/dist-fox.webp", imageAlt: "Fox Ironstone", sub: "Italia" },
            { href: "/produse?brand=vbt", image: "/design-temp/dist-vbt.webp", imageAlt: "VBT", sub: "Italia" },
            { href: "/produse?brand=delta-research", image: "/design-temp/dist-delta.webp", imageAlt: "Delta Research", sub: "Cluj-Napoca" },
          ]}
        />

        {/* New arrivals -- newest products by created_at */}
        {newProducts.length > 0 && (
          <>
            <SectionHead
              title="Produse noi în stoc"
              seeAllHref="/produse"
              seeAllLabel="Toate produsele →"
            />
            <ProductGrid
              variant="mini"
              products={newProducts.map((p) => productToCard(p, countryCode))}
              countryCode={countryCode}
            />
          </>
        )}

        <div style={{height:"48px"}}></div>
      </main>

      {/* pe homepage garantiile apar deja in banda de deasupra furnizorilor */}
      <SiteFooter hideTrustStrip />
    </>
  )
}
