import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "pt", "es", "fr"],
  defaultLocale: "en",
  localePrefix: "always",
  pathnames: {
    "/": "/",
    "/scholarships": {
      en: "/scholarships",
      pt: "/bolsas-de-estudo",
      es: "/becas",
      fr: "/bourses",
    },
    "/mentors": {
      en: "/mentors",
      pt: "/mentores",
      es: "/mentores",
      fr: "/mentors",
    },
    "/how-it-works": {
      en: "/how-it-works",
      pt: "/como-funciona",
      es: "/como-funciona",
      fr: "/comment-ca-marche",
    },
    "/about": {
      en: "/about",
      pt: "/sobre",
      es: "/acerca-de",
      fr: "/a-propos",
    },
    "/for-providers": {
      en: "/for-providers",
      pt: "/para-provedores",
      es: "/para-proveedores",
      fr: "/pour-les-fournisseurs",
    },
    "/login": {
      en: "/login",
      pt: "/entrar",
      es: "/iniciar-sesion",
      fr: "/connexion",
    },
    "/register": {
      en: "/register",
      pt: "/registo",
      es: "/registro",
      fr: "/inscription",
    },
    "/dashboard": "/dashboard",
    "/admin": "/admin",
    "/mentor": "/mentor",
    "/provider": "/provider",
    "/privacy": {
      en: "/privacy",
      pt: "/privacidade",
      es: "/privacidad",
      fr: "/confidentialite",
    },
    "/terms": {
      en: "/terms",
      pt: "/termos",
      es: "/terminos",
      fr: "/conditions",
    },
    "/safeguarding": {
      en: "/safeguarding",
      pt: "/protecao",
      es: "/proteccion",
      fr: "/protection",
    },
    "/joblift": {
      en: "/joblift",
      pt: "/joblift",
      es: "/joblift",
      fr: "/joblift",
    },
    "/joblift/jobs": {
      en: "/joblift/jobs",
      pt: "/joblift/vagas",
      es: "/joblift/empleos",
      fr: "/joblift/emplois",
    },
    "/joblift/for-seekers": {
      en: "/joblift/for-seekers",
      pt: "/joblift/para-candidatos",
      es: "/joblift/para-candidatos",
      fr: "/joblift/pour-candidats",
    },
    "/joblift/for-businesses": {
      en: "/joblift/for-businesses",
      pt: "/joblift/para-empresas",
      es: "/joblift/para-empresas",
      fr: "/joblift/pour-entreprises",
    },
  },
});

export type AppLocale = (typeof routing.locales)[number];
