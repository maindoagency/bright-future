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
  },
});

export type AppLocale = (typeof routing.locales)[number];
