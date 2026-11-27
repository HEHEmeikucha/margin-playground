import { notFound } from "next/navigation";
import { RuleBreakerVisualStudy } from "@/components/experiments/rule-breaker/visual-study";

export const metadata = { title: "Rule Breaker · Board study", robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <RuleBreakerVisualStudy locale="en" />;
}
