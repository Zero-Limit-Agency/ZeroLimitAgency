import { ArticlePage, articleMetadata } from "@/components/site/resources";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  return articleMetadata("fr", (await params).slug);
}
export default async function Page({ params }) {
  return <ArticlePage lang="fr" slug={(await params).slug} />;
}
