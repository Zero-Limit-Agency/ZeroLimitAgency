import { ArticlePage, articleMetadata } from "@/components/site/resources";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  return articleMetadata("en", (await params).slug);
}
export default async function Page({ params }) {
  return <ArticlePage lang="en" slug={(await params).slug} />;
}
