export const SITE_URL = "https://ultimatemarketingsmash.com";

export const SOCIALS = {
  facebook: "https://www.facebook.com/UltimateMarketingSmash/",
  instagram: "https://www.instagram.com/ultimatemarketingsmash/",
  linkedin: "https://www.linkedin.com/company/ultimate-marketing-smash/",
};

export const CONTACT = {
  phoneDisplay: "+27 79 490 5070",
  phoneHref: "tel:+27794905070",
  whatsappHref: "https://wa.me/27794905070",
  email: "Manager@ultimatemarketingsmash.com",
  emailHref: "mailto:Manager@ultimatemarketingsmash.com",
  location: "Pongola, South Africa",
};

export const SERVICES = [
  {
    href: "/marketing",
    label: "Digital marketing",
    blurb: "Social media, promotions, ads and reporting",
  },
  {
    href: "/development",
    label: "Web, app & software",
    blurb: "Secure websites, apps and business software",
  },
  {
    href: "/ai-development",
    label: "AI development",
    blurb: "Claude certified, reviewed by a developer",
  },
  {
    href: "/it-services",
    label: "IT services",
    blurb: "On-site and remote IT support",
    isNew: true,
  },
] as const;
