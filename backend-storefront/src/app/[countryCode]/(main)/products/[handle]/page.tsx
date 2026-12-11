import { Metadata } from "next"
import { notFound } from "next/navigation"
import { SiteHeaderShell } from '@modules/layout/site-header'
import { SiteFooter } from '@modules/layout/site-footer'
import { Breadcrumb } from '@modules/@shared/components/breadcrumb'
import { PDPGallery } from '@modules/product-detail/pdp-gallery'
import { PDPSummary } from '@modules/product-detail/pdp-summary'
import { PDPTabs } from '@modules/product-detail/pdp-tabs'
import { PDPShippingInfo } from '@modules/product-detail/pdp-shipping-info'
import { TruckIcon, ReturnIcon, SecureIcon } from '@modules/@shared/icons/TrustIcons'
import { listProducts } from "@lib/data/products"
import { listRegions } from "@lib/data/regions"
import { productToPdpGallery } from "@lib/util/adapters/product-to-pdp-gallery"
import { productToPdpVariantSelector } from "@lib/util/adapters/product-to-pdp-variant-selector"
import { tenaxPromoOffer } from "@lib/util/adapters/tenax-promo-notice"
import { productToPdpPriceCard } from "@lib/util/adapters/product-to-pdp-price-card"
import { productToCard } from "@lib/util/adapters/product-to-card"
import { HttpTypes } from "@medusajs/types"
import { ProductJsonLd } from "@lib/util/json-ld"
import { ViewContentTracker } from "@modules/analytics/ViewContentTracker"
import { getPdpStockLabel, isProductOutOfStock, isVariantInStock, pickPdpVariant } from "@lib/util/product"
import { splitTechSpecs } from "@lib/util/tech-specs"

export const revalidate = 300

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ v_id?: string }>
}

export async function generateStaticParams() {
  try {
    const regions = await listRegions().catch(() => [] as HttpTypes.StoreRegion[])
    const toateTarile = regions.flatMap((r) => (r.countries ?? []).map((c) => c.iso_2).filter(Boolean))
    // Build-ul pregenerează numai România, și în producție (decizia DC, 11.12.2026). Celelalte țări se randează
    // la prima vizită și apoi stau în cache. Cu toate țările, build-ul de producție cerea ~780 de pagini și
    // încărca backend-ul Medusa live ~12 minute, iar adăugarea în coș ajungea la 15-20 s.
    const countryCodes = toateTarile.includes("ro") ? ["ro"] : toateTarile

    const { response } = await listProducts({
      countryCode: countryCodes[0] ?? "ro",
      queryParams: { limit: 100, fields: "handle" },
    }).catch(() => ({ response: { products: [] as HttpTypes.StoreProduct[] } }))

    return countryCodes.flatMap((cc) =>
      response.products
        .filter((p) => p.handle)
        .map((p) => ({ countryCode: cc, handle: p.handle }))
    )
  } catch {
    return []
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  try {
    const { response } = await listProducts({
      countryCode: params.countryCode,
      queryParams: {
        handle: params.handle,
        fields: '*variants.calculated_price,+variants.inventory_quantity,+metadata,+tags,+images',
      },
    })
    const product = response.products[0]
    if (!product) return {}
    const canonical = `/${params.countryCode}/products/${params.handle}`
    // strip tags inserting a space, so adjacent <p> blocks nu se lipesc ("DETERGENTDE GRAUB...")
    const cleanDesc = (product.description ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    const subtitle = ((product as any).subtitle ?? "").trim()
    const metaTitle = subtitle ? `${product.title} - ${subtitle}` : (product.title ?? params.handle)
    const metaDesc = (subtitle ? `${subtitle}. ${cleanDesc}` : (cleanDesc || product.title || "")).slice(0, 160)
    return {
      title: metaTitle,
      description: metaDesc,
      alternates: { canonical },
      openGraph: {
        title: metaTitle,
        description: metaDesc,
        images: product.thumbnail ? [product.thumbnail] : [],
        url: canonical,
      },
      twitter: {
        card: "summary_large_image",
        title: metaTitle,
        images: product.thumbnail ? [product.thumbnail] : [],
      },
    }
  } catch {
    return {}
  }
}

const PDP_PERKS = [
  { icon: <TruckIcon fill="none" strokeLinecap="round" style={{width:16,height:16}} />, label: "Livrare 24-48h", sub: "toata tara" },
  { icon: <ReturnIcon fill="none" strokeLinecap="round" style={{width:16,height:16}} />, label: "14 zile retur", sub: "fara intrebari" },
  { icon: <SecureIcon fill="none" strokeLinecap="round" style={{width:16,height:16}} />, label: "Distribuitor autorizat", sub: "Tenax · Sait · Delta" },
]

function extractBrand(product: HttpTypes.StoreProduct): { brand: string; brandHref: string } {
  const brandTag = (product.tags ?? []).find((t) => t.value?.startsWith("brand:"))
  if (!brandTag) return { brand: "", brandHref: "#" }
  const slug = brandTag.value.replace("brand:", "")
  const label = slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")
  return { brand: label, brandHref: `/search?brand=${slug}` }
}

export default async function ProductPage(props: Props) {
  const [params, searchParams] = await Promise.all([props.params, props.searchParams])
  const { countryCode, handle } = params
  const selectedVariantId = searchParams.v_id

  const { response } = await listProducts({
    countryCode,
    queryParams: {
      handle,
      fields: '*variants.calculated_price,+variants.inventory_quantity,+metadata,+tags,+images,*categories',
    },
    publicFetch: true,
  }).catch(() => ({ response: { products: [] as HttpTypes.StoreProduct[] } }))

  const product = response.products[0]
  if (!product) notFound()

  // Pick selected variant or first variant
  const variants = product.variants ?? []
  const selectedVariant = pickPdpVariant(variants, selectedVariantId)

  const galleryProps = productToPdpGallery(product)
  const variantGroups = productToPdpVariantSelector(product, selectedVariant?.id)
  const priceCardProps = selectedVariant
    ? productToPdpPriceCard(selectedVariant as HttpTypes.StoreProductVariant, product)
    : { price: "Pret la cerere" }

  const { brand, brandHref } = extractBrand(product)
  const { label: stockLabel, location: stockLocation } = getPdpStockLabel(variants, selectedVariant)

  const firstCategory = (product.categories ?? [])[0]
  const categoryName = firstCategory?.name ?? "Toate produsele"
  const categoryHref = firstCategory?.handle ? `/categories/${firstCategory.handle}` : `/produse`
  const breadcrumbItems = [
    { label: "Acasă", href: `/${countryCode}` },
    { label: categoryName, href: categoryHref },
  ]

  const description = product.description ?? ""
  // „Caracteristici tehnice” devine tabel langa descriere numai cand lista e curata (cheie: valoare);
  // altfel descrierea ramane exact cum e.
  const techSpecs = splitTechSpecs(description)

  const firstVariant = variants[0] ?? { sku: null, ean: null }

  const rawPrice = (selectedVariant as any)?.calculated_price?.calculated_amount ?? undefined
  const contactToOrder = (selectedVariant?.metadata as any)?.contact_to_order === true
  const canAddToCart = isVariantInStock(selectedVariant)

  const viewCurrency = ((selectedVariant as any)?.calculated_price?.currency_code ?? "ron").toUpperCase()

  return (
    <>
      <ViewContentTracker
        id={String(product.id)}
        value={rawPrice}
        currency={viewCurrency}
        name={product.title ?? handle}
      />
      <ProductJsonLd
        name={product.title ?? handle}
        description={product.description?.replace(/<[^>]+>/g, '').slice(0, 300)}
        image={product.thumbnail ?? undefined}
        brand={brand || undefined}
        price={rawPrice}
        inStock={!isProductOutOfStock(product)}
        url={`/products/${handle}`}
      />
      <SiteHeaderShell
        countryCode={countryCode}
        categoriesHref={categoryHref}
        drawerId="mDrawer"
        drawerClosedAttr
      />

      <main className="page-inner">
        <Breadcrumb items={breadcrumbItems} current={product.title ?? handle} />

        <section className="pdp">
          <PDPGallery {...galleryProps} />

          <PDPSummary
            brand={brand}
            brandHref={brandHref}
            title={product.title ?? ""}
            subtitle={(product as any).subtitle ?? ""}
            ean={(firstVariant as any).ean ?? ""}
            rating={{ score: 0, reviewCount: 0 }}
            {...priceCardProps}
            unitPrice={rawPrice}
            currencyCode={viewCurrency}
            promotionOffer={tenaxPromoOffer(product, selectedVariant?.id)}
            variantGroups={variantGroups}
            stockLabel={stockLabel}
            stockLocation={stockLocation}
            addToCartLabel="Adaugă în coș"
            variantId={selectedVariant?.id ?? null}
            countryCode={countryCode}
            canAddToCart={canAddToCart}
            perks={PDP_PERKS}
            contactToOrder={contactToOrder}
          />
        </section>

        <PDPTabs
          tabs={[
            {
              label: "Descriere",
              content: techSpecs ? (
                <div className="pdp-desc-specs">
                  <div
                    className="pdp-description"
                    dangerouslySetInnerHTML={{ __html: techSpecs.rest }}
                  />
                  <aside className="pdp-specs">
                    <h2 className="pdp-specs__title">{techSpecs.heading}</h2>
                    <table>
                      <tbody>
                        {techSpecs.rows.map(([key, value], i) => (
                          <tr key={i}>
                            <th scope="row">{key}</th>
                            <td>{value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </aside>
                </div>
              ) : description ? (
                <div
                  className="pdp-description"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              ) : null,
            },
            { label: "Specificații", content: null },
            { label: "Livrare și garanție", content: <PDPShippingInfo /> },
          ]}
        />
      </main>

      <SiteFooter />
    </>
  )
}
