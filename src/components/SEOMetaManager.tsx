import { Helmet } from 'react-helmet-async';

/**
 * Interface for SEO metadata properties
 */
interface SEOMetaProps {
  title: string;
  description: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'game' | 'article';
  structuredData?: object;
}

/**
 * Interface for page-based SEO component
 */
interface PageSEOProps {
  pageType: 'home' | 'game' | 'shop' | 'stats';
}

/**
 * SEO Meta Manager Component
 * Handles dynamic meta tags, Open Graph, Twitter Cards, and structured data
 */
function SEOMetaManagerBase({
  title,
  description,
  keywords = 'pixel game, mining game, browser game, pixel art, web game',
  image = '/seo/og-image-home.jpg',
  url = window.location.href,
  type = 'website',
  structuredData
}: SEOMetaProps) {
  const fullTitle = `${title} | Pixel Mining Game`;
  const baseUrl = window.location.origin;
  const fullImageUrl = image.startsWith('http') ? image : `${baseUrl}${image}`;
  const canonicalUrl = url.startsWith('http') ? url : `${baseUrl}${url}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Diglot Game Studio" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph Tags */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImageUrl} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content="Pixel Mining Game" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImageUrl} />
      <meta name="twitter:image:alt" content={title} />
      <meta name="twitter:creator" content="@PixelMiningGame" />
      <meta name="twitter:site" content="@PixelMiningGame" />

      {/* Additional Meta Tags for Games */}
      <meta name="application-name" content="Pixel Mining Game" />
      <meta name="theme-color" content="#2D5A27" />
      <meta name="msapplication-TileColor" content="#2D5A27" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Pixel Mining Game" />

      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}

/**
 * Default structured data for the game
 */
export const defaultGameStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Pixel Mining Game",
  "description": "Experience the ultimate pixel mining adventure. Explore, collect resources, and build your empire in this colorful 2D pixel world.",
  "url": window.location.origin,
  "applicationCategory": "Game",
  "operatingSystem": "Web Browser",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  },
  "genre": ["Simulation", "Strategy", "Pixel Art"],
  "gamePlatform": "Web Browser",
  "playMode": "SinglePlayer",
  "author": {
    "@type": "Organization",
    "name": "Pixel Mining Game Studio"
  },
  "datePublished": "2025-01-01",
  "inLanguage": "en-US",
  "isAccessibleForFree": true
};

/**
 * SEO configurations for different pages
 */
export const seoConfigs = {
  home: {
    title: "Explore the Pixel Mining World",
    description: "Experience the ultimate pixel mining adventure. Explore, collect resources, and build your empire in this colorful 2D pixel world.",
    keywords: "pixel game, mining game, browser game, pixel art, web game, mining adventure",
    image: "/seo/og-image-home.svg",
    type: "website" as const
  },
  game: {
    title: "Play Pixel Mining Game",
    description: "Start your mining adventure! Explore different biomes, collect rare resources, and upgrade your tools in this engaging 2D pixel game.",
    keywords: "pixel mining, game play, browser game, pixel adventure, mining simulation",
    image: "/seo/og-image-game.svg",
    type: "game" as const
  },
  shop: {
    title: "Game Shop - Buy Items & Upgrades",
    description: "Upgrade your tools and buy items in the game shop. Find rare items and powerful tools to increase your mining efficiency.",
    keywords: "game shop, items, tools, upgrades, pixel game store",
    image: "/seo/og-image-shop.svg",
    type: "website" as const
  },
  stats: {
    title: "Game Statistics - Player Progress",
    description: "View detailed statistics about your game progress. Track achievements, scores, and compare with other players on the leaderboard.",
    keywords: "game stats, achievements, leaderboard, progress tracking, pixel game statistics",
    image: "/seo/og-image-stats.svg",
    type: "website" as const
  }
};

/**
 * Page-based SEO Meta Manager Component
 * Accepts a pageType and automatically applies the correct SEO configuration
 */
export function SEOMetaManager({ pageType }: PageSEOProps) {
  const config = seoConfigs[pageType];
  const structuredData = pageType === 'home' ? defaultGameStructuredData : undefined;
  
  return (
    <SEOMetaManagerBase
      title={config.title}
      description={config.description}
      keywords={config.keywords}
      image={config.image}
      type={config.type}
      structuredData={structuredData}
    />
  );
}