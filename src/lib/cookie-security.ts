/** Cookies travel only over HTTPS once the site is served over HTTPS. */
export const secureCookies = (siteUrl = process.env.SITE_URL ?? '') => siteUrl.startsWith('https:');
