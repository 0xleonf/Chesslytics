export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxtjs/tailwindcss'],
  typescript: {
    strict: true,
    typeCheck: true,
  },
  runtimeConfig: {
    // Keep provider credentials server-only; add them here as integrations are introduced.
  },
})
