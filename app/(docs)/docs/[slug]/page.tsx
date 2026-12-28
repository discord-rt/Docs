import type { Metadata } from "next";
import { GuidePage } from "@/components/docs/guide-page";
import { readGuide } from "@/lib/content";
import { pages } from "@/lib/navigation";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => pages.filter((it) => it.slug !== "introduction").map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = readGuide((await params).slug);
  return { title, description };
}

export default async function Page({ params }: Props) {
  return <GuidePage slug={(await params).slug} />;
}
