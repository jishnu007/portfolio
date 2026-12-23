import type { Project } from "../types";

/** Projects on the work wall, in order. The first image is the card's cover. */
export const PROJECTS: Project[] = [
  {
    title: "ThoughtSpot",
    summary: "AI-powered analytics",
    images: ["/ts3.webp", "/ts1.webp", "/ts2.webp", "/ts4.webp", "/ts5.webp"],
    trimTop: true,
    highlights: [
      "Built git-style version control for dashboards, answers and worksheets.",
      "Led a frontend team of four that rebuilt the data-connection flow as a micro-frontend.",
      "Helped ship SpotApps, which cut onboarding time by 70%.",
    ],
    tags: ["React", "TypeScript", "Sass", "GraphQL", "Jest", "Playwright"],
    link: "https://www.thoughtspot.com/",
  },
  {
    title: "UtilizeCore",
    summary: "service management",
    images: ["/UtilizeCore-1.webp", "/UtilizeCore-2.webp", "/UtilizeCore-3.webp"],
    highlights: [
      "Moved the old Ruby on Rails screens over to Vue.",
      "Built modules for work orders, invoices and time tracking.",
      "Built the login and sign-up pages.",
    ],
    tags: ["Vue", "Vuetify", "Composition API", "TypeScript", "Sass"],
    link: "https://utilizecore.com/",
  },
  {
    title: "Experience",
    summary: "ratings and reviews",
    images: ["/experianceHome.webp", "/experianceInner.webp"],
    centerCover: true,
    highlights: [
      "Built distance-based search, filters and sorting.",
      "Added the filter for ratings.",
    ],
    tags: ["Next.js", "Node.js", "MongoDB", "Styled Components", "Ant Design"],
    link: "https://pro.experience.com/",
  },
  {
    title: "Security Centric",
    summary: "security training",
    images: ["/Security-Centric-1.webp", "/Security-Centric-2.webp"],
    highlights: [
      "Built the project from scratch.",
      "Handled the complete UI side.",
      "Made an admin dashboard for changing the site’s content.",
    ],
    tags: ["Vue", "Vuetify", "Composition API", "TypeScript", "Sass"],
    // Site is offline, so no "Visit site" button. Was http://www-dev.securitycentric.net/
  },
  {
    title: "BlueOcean",
    summary: "lab supplies store",
    images: [
      "/blue-ocean-2.webp",
      "/blue-ocean-1.webp",
      "/blue-ocean-3.webp",
      "/blue-ocean-4.webp",
      "/blue-ocean-5.webp",
    ],
    highlights: [
      "Built the product order flow.",
      "Integrated Razorpay payments.",
      "Wrote the REST APIs for products and orders.",
    ],
    tags: ["Next.js", "Node.js", "MongoDB", "Ant Design"],
    // Site is offline, so no "Visit site" button. Was http://www.makethisblue.com
  },
  {
    title: "Security CRM",
    summary: "client records",
    images: ["/CRM-3.webp", "/CRM-2.webp", "/CRM-1.webp"],
    highlights: [
      "Built the project from scratch, including the complete UI.",
      "Created the dashboard for groups, members and data entry.",
      "Handled separate flows for admins, power users and normal users.",
    ],
    tags: ["Vue 3", "Quasar", "Node.js", "MongoDB"],
    link: "http://crm-dev.securitycentric.net/",
  },
];
