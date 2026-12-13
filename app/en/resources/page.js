import { ResourcesList, listMetadata } from "@/components/site/resources";
export const dynamic = "force-dynamic";
export const generateMetadata = () => listMetadata("en");
export default function Page({ searchParams }) {
  return <ResourcesList lang="en" searchParams={searchParams} />;
}
