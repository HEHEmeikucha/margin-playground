"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { animatePrintHeading } from "./site-motion";

export function SurpriseButton({ publishedHrefs }: { publishedHrefs: string[] }) {
  const router = useRouter();
  const helpId = useId();
  const isEmpty = publishedHrefs.length === 0;

  function openRandomExperiment() {
    const href = publishedHrefs[Math.floor(Math.random() * publishedHrefs.length)];
    if (href) {
      animatePrintHeading("out");
      router.push(href);
    }
  }

  return (
    <div className="surprise-control">
      <button
        className="button button-quiet"
        onClick={openRandomExperiment}
        type="button"
        disabled={isEmpty}
        aria-describedby={isEmpty ? helpId : undefined}
      >
        <Shuffle size={15} /> Surprise me
      </button>
      {isEmpty && <small id={helpId}>No published works yet.</small>}
    </div>
  );
}
