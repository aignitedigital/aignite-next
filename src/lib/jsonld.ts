// Structured data (JSON-LD) for search engines
export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "Ruqia Anjum",
      jobTitle: "Front-End Developer",
      email: "aignitedigital3@gmail.com",
      url: "https://aignite-next-three.vercel.app/",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Peshawar",
        addressCountry: "PK",
      },
      sameAs: [
        "https://github.com/aignitedigital",
        "https://www.linkedin.com/in/ruqia-anjum-35531820a/",
        "https://x.com/ruqia_anjum",
      ],
    },
    {
      "@type": "ProfessionalService",
      name: "AIgnite Digital",
      url: "https://aignite-next-three.vercel.app/",
      description:
        "Web development, WordPress, design, AI automation, test automation and SEO services.",
      areaServed: "Worldwide",
      founder: {
        "@type": "Person",
        name: "Ruqia Anjum",
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What services do you offer?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Web development, WordPress, UI development, Canva and graphic design, AI automation, and SEO including AEO and GEO.",
          },
        },
        {
          "@type": "Question",
          name: "How long does a website take?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "A landing page can take a few days; larger sites take several weeks depending on scope.",
          },
        },
        {
          "@type": "Question",
          name: "Do you guarantee search rankings?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Nobody can honestly guarantee rankings. I focus on proven best practices and measurable improvements.",
          },
        },
        {
          "@type": "Question",
          name: "Can I edit the site myself later?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. I can add a CMS or admin dashboard so you manage content yourself.",
          },
        },
      ],
    },
  ],
};
