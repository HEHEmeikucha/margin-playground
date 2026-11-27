import { notFound } from "next/navigation";
import { RuleBreakerPreviewPage } from "@/components/experiments/rule-breaker/preview-page";

export const metadata = { title: "Rule Breaker · Local preview", robots: { index: false, follow: false } };

export default function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <RuleBreakerPreviewPage locale="en" />;
}
