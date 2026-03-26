import type { Metadata } from "next";

export const siteConfig = {
  name: "EliteChain",
  shortName: "EliteChain",
  url: "https://elitechain.app",
  locale: "en_US",
  email: "hello@elitechain.app",
  description:
    "EliteChain turns PDFs into AI-powered study guides with immersive reading, smart slides, audio lessons, adaptive quizzes, and study games.",
  ogImage: "/opengraph-image",
  keywords: [
    "AI learning platform",
    "AI study tool",
    "PDF to study guide",
    "AI study guide generator",
    "AI notes from PDF",
    "AI slides from PDF",
    "audio lessons from PDF",
    "adaptive learning platform",
    "interactive study app",
    "study games",
    "spaced repetition app",
    "quiz generator from PDF",
  ],
} as const;

type CreatePageMetadataInput = {
  title: string;
  description?: string;
  path?: string;
  keywords?: string[];
  image?: string;
  index?: boolean;
  type?: "website" | "article";
};

type FAQItem = {
  q: string;
  a: string;
};

const DEFAULT_IMAGE = {
  url: siteConfig.ogImage,
  width: 1200,
  height: 630,
  alt: "EliteChain",
};

export function absoluteUrl(path = "/") {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return new URL(path, siteConfig.url).toString();
}

function mergeKeywords(keywords: string[] = []) {
  return Array.from(new Set([...siteConfig.keywords, ...keywords]));
}

export function createRobots(index = true): NonNullable<Metadata["robots"]> {
  return {
    index,
    follow: true,
    googleBot: {
      index,
      follow: true,
      maxImagePreview: "large",
      maxSnippet: -1,
      maxVideoPreview: -1,
    },
  };
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path,
  keywords = [],
  image = siteConfig.ogImage,
  index = true,
  type = "website",
}: CreatePageMetadataInput): Metadata {
  return {
    title,
    description,
    keywords: mergeKeywords(keywords),
    alternates: path ? { canonical: path } : undefined,
    openGraph: {
      type,
      title,
      description,
      url: path ? absoluteUrl(path) : siteConfig.url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      images: [
        {
          ...DEFAULT_IMAGE,
          url: image,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: createRobots(index),
  };
}

export function getHomeStructuredData() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
      logo: absoluteUrl("/logo.png"),
      email: siteConfig.email,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
      description: siteConfig.description,
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: siteConfig.name,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      url: siteConfig.url,
      description: siteConfig.description,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Convert PDFs into AI study guides",
        "Generate immersive reading experiences",
        "Create smart slides and audio lessons",
        "Practice with adaptive quizzes and study games",
        "Review with spaced repetition and progress tracking",
      ],
    },
  ];
}

export function getFaqStructuredData(items: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}
