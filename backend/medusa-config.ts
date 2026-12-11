import { loadEnv, defineConfig, Modules } from '@medusajs/framework/utils'
import { assertTenaxEnvironment } from './src/modules/tenax-promotion/policy'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

const modules: Record<string, unknown>[] = []
if (process.env.TENAX_PROMO_ENABLED === "true") {
  const environment = process.env.RAILWAY_ENVIRONMENT_ID || process.env.ARDMAG_STAGING_ENVIRONMENT_ID
  assertTenaxEnvironment(environment)
  modules.push({key: Modules.PROMOTION, resolve:"./src/modules/tenax-promotion"})
}


// Redis event bus (productie) sau in-memory (dev fara REDIS_URL)
if (process.env.REDIS_URL) {
  modules.push({
    resolve: "@medusajs/medusa/event-bus-redis",
    options: { redisUrl: process.env.REDIS_URL },
  })
  modules.push({
    resolve: "@medusajs/medusa/cache-redis",
    options: { redisUrl: process.env.REDIS_URL, ttl: 30 },
  })
  modules.push({
    resolve: "@medusajs/medusa/workflow-engine-redis",
    options: { redis: { redisUrl: process.env.REDIS_URL } },
  })
}

// File storage: R2 (S3-compatible) daca sunt setate credentialele, altfel local
if (process.env.R2_ACCESS_KEY_ID && process.env.R2_SECRET_ACCESS_KEY) {
  modules.push({
    resolve: "@medusajs/medusa/file",
    options: {
      providers: [
        {
          resolve: "./src/modules/file-r2-variants",
          id: "r2-variants",
          options: {
            file_url: process.env.R2_PUBLIC_URL,
            access_key_id: process.env.R2_ACCESS_KEY_ID,
            secret_access_key: process.env.R2_SECRET_ACCESS_KEY,
            region: "auto",
            bucket: process.env.R2_BUCKET,
            endpoint:
              process.env.R2_ENDPOINT ||
              `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
            cache_control: "public, max-age=31536000, immutable",
          },
        },
      ],
    },
  })
}

const paymentProviders: Record<string, unknown>[] = []
if (process.env.STRIPE_API_KEY) {
  paymentProviders.push({
    resolve: "@medusajs/payment-stripe",
    id: "stripe",
    options: {
      apiKey: process.env.STRIPE_API_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      capture: true,
    },
  })
}
if (paymentProviders.length > 0) {
  modules.push({
    resolve: "@medusajs/medusa/payment",
    options: { providers: paymentProviders },
  })
}

modules.push({
  resolve: "./src/modules/newsletter",
})

modules.push({
  resolve: "@medusajs/medusa/fulfillment",
  options: {
    providers: [
      { resolve: "@medusajs/medusa/fulfillment-manual", id: "manual" },
      { resolve: "./src/modules/fulfillment-fan-courier", id: "fan-courier" },
      ...(process.env.CARGUS_CHECKOUT_ENABLED === "true" ? [{ resolve: "./src/modules/fulfillment-cargus", id: "cargus" }] : []),
    ],
  },
})

if (process.env.SMTP2GO_API_KEY || process.env.SMTP_HOST) {
  modules.push({
    resolve: "@medusajs/medusa/notification",
    options: {
      providers: [
        {
          resolve: "./src/modules/notification-smtp2go",
          id: "smtp2go",
          options: {
            channels: ["email"],
            apiKey: process.env.SMTP2GO_API_KEY,
            smtpHost: process.env.SMTP_HOST,
            smtpPort: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587,
            smtpUser: process.env.SMTP_USERNAME,
            smtpPass: process.env.SMTP_PASSWORD,
            fromEmailTransactional: process.env.SMTP_FROM_TRANSACTIONAL || "comenzi@ardmag.ro",
            fromEmailContact: process.env.SMTP_FROM_CONTACT || "contact@ardmag.ro",
            fromEmailNoreply: process.env.SMTP_FROM_NOREPLY || "office@ardmag.ro",
            replyTo: process.env.SMTP_REPLY_TO || "office@ardmag.ro",
            fromName: "ardmag.ro",
            siteBaseUrl: process.env.SITE_BASE_URL || "https://ardmag.ro",
          },
        },
      ],
    },
  })
}

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    }
  },
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
  },
  modules,
})
