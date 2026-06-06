import type { MetadataRoute } from "next";
import { games, gameUrl } from "@/lib/games";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yo-yo-666.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1
    },
    ...games.map(game => ({
      url: gameUrl(game.slug),
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: game.slug === "2048" ? 0.9 : 0.6
    }))
  ];
}
