import type { Metadata } from "next";
import { GuidePage } from "@/components/docs/guide-page";
import { Breadcrumbs } from "@/components/structured-data";
import { readGuide } from "@/lib/content";
import { guideTitle, pageMetadata } from "@/lib/metadata";
import { hrefOf, pages } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => pages.filter((it) => it.slug !== "introduction").map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = readGuide(slug);
  return pageMetadata({ title: guideTitle(slug, title), description, path: hrefOf(slug) });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return (
    <>
      <Breadcrumbs steps={[{ name: readGuide(slug).title, path: hrefOf(slug) }]} />
      <GuidePage slug={slug} />
    </>
  );
}
