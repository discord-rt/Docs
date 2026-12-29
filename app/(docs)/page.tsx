import { GuidePage } from "@/components/docs/guide-page";
import { SiteName } from "@/components/structured-data";
import { readGuide } from "@/lib/content";
import { guideTitle, pageMetadata } from "@/lib/metadata";

const { title, description } = readGuide("introduction");
export const metadata = pageMetadata({ title: guideTitle("introduction", title), description, path: "/", isWhole: true });

export default function Page() {
  return (
    <>
      <SiteName />
      <GuidePage slug="introduction" />
    </>
  );
}
