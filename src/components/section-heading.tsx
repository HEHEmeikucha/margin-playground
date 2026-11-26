import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type SectionHeadingProps = {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
};

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div className="section-heading-main">
        <p className="eyebrow"><span>{index}</span> / {eyebrow}</p>
        <h2>{title}</h2>
        {description ? <p className="section-description">{description}</p> : null}
      </div>
      {action ? (
        <Link className="text-link section-action" href={action.href}>
          {action.label} <ArrowUpRight size={15} />
        </Link>
      ) : null}
    </div>
  );
}
