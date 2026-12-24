/**
 * The site's one true address, used in search results, the sitemap and shared links.
 * Set SITE_URL to change it. A custom domain added in Vercel is picked up by itself.
 */
const own = process.env.VERCEL_PROJECT_PRODUCTION_URL
const url = process.env.SITE_URL || (own && !own.endsWith('.vercel.app') ? own : 'luminaassitapp.vercel.app')

export const SITE_URL = `https://${url.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`
