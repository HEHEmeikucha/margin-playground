"use client";

import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";

const destinations = [
  "word-playground",
  "reaction-lab",
  "cursor-universe",
  "story-machine",
  "color-playground",
  "what-if"
];

export function SurpriseButton() {
  const router = useRouter();

  function openRandomExperiment() {
    const slug = destinations[Math.floor(Math.random() * destinations.length)];
    router.push(`/play/${slug}`);
  }

  return (
    <button className="button button-quiet" onClick={openRandomExperiment} type="button">
      <Shuffle size={15} /> Surprise me
    </button>
  );
}
