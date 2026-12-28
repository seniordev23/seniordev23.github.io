import { cache } from "react";
import { database, defaults, readContent } from "@/lib/server";
import { publicCopy } from "@/lib/model.mjs";
import Site from "@/components/site";
export const dynamic = "force-dynamic";
const content = cache(async () => {
  try {
    return publicCopy((await readContent(database())).document);
  } catch {
    return publicCopy(defaults);
  }
});
export async function generateMetadata() {
  const { seo } = await content();
  return {
    ...seo,
    alternates: {
      canonical: process.env.SITE_URL || "https://chenggong.netlify.app",
    },
    openGraph: { ...seo, type: "website" },
  };
}
export default async function Home() {
  return <Site content={await content()} connected={!!database()} />;
}
