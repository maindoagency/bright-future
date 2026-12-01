import { absoluteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export function JsonLd({ locale }: { locale: string }) {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${absoluteUrl("/")}/#organization`,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: absoluteUrl("/icon-512.png"),
        description: SITE_TAGLINE,
        sameAs: [],
      },
      {
        "@type": "WebSite",
        "@id": `${absoluteUrl("/")}/#website`,
        url: absoluteUrl("/"),
        name: SITE_NAME,
        description: SITE_TAGLINE,
        publisher: { "@id": `${absoluteUrl("/")}/#organization` },
        inLanguage: ["en", "pt", "es", "fr"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${absoluteUrl(`/${locale}/scholarships`)}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
