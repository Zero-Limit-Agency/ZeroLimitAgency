import { rssFeed } from "@/lib/seo/rss";
export const dynamic = "force-dynamic";
export function GET() {
  return rssFeed("en");
}
