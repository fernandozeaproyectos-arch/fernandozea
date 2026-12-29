export const siteUrl = "https://fernandozea.com";
export const personId = siteUrl + "/#fernando-zea";
export const agencyId = siteUrl + "/#agency";

export function publicSeo(path: string, title: string, description: string, type = "website") {
  const url = siteUrl + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: type },
      { property: "og:locale", content: "es_MX" },
      { property: "og:locale:alternate", content: "es_US" },
      { property: "og:locale:alternate", content: "es_ES" },
      { property: "og:url", content: url },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function structuredData(data: object) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
      /</g,
      "\\u003c",
    ),
  };
}
