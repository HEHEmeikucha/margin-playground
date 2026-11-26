import { notFound } from "next/navigation";
import { getLabExperiments, getPublishedExperiments } from "@/lib/experiments";
import { editionMetadata, type Locale } from "@/lib/locale";
import { ExperimentDetail } from "./experiment-detail";

export type ExperimentRouteProps = { params: Promise<{ slug: string }> };

export function experimentRoute(locale: Locale, section: "play" | "lab") {
  const experiments = (section === "play" ? getPublishedExperiments : getLabExperiments)(locale);
  const find = (slug: string) => experiments.find(experiment => experiment.slug === slug) ?? notFound();

  return {
    generateStaticParams: () => experiments.map(({ slug }) => ({ slug })),
    async generateMetadata({ params }: ExperimentRouteProps) {
      const experiment = find((await params).slug);
      return editionMetadata(locale, `/${section}/${experiment.slug}`, experiment.title, experiment.description);
    },
    async Page({ params }: ExperimentRouteProps) {
      return <ExperimentDetail experiment={find((await params).slug)} locale={locale} />;
    }
  };
}
