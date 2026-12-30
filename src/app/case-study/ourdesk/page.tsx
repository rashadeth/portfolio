import CaseStudyPage, { getCaseStudyMetadata } from "@/components/CaseStudyPage";

export const metadata = getCaseStudyMetadata("ourdesk");

export default function Page() {
  return <CaseStudyPage slug="ourdesk" />;
}
