import { ResourcesList, listMetadata } from "@/components/site/resources";
export const dynamic = "force-dynamic";
export const generateMetadata = () => listMetadata("fr");
export default function Page({ searchParams }) {
  return <ResourcesList lang="fr" searchParams={searchParams} />;
}
