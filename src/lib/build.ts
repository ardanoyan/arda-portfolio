/* The build date. Every page is static, so module scope runs at build time:
   this is "Last updated" in the footer and the colophon, and the sitemap's lastModified. */
export const built = new Date();
export const builtIso = built.toISOString().slice(0, 10);
export const builtLabel = built.toLocaleDateString("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
