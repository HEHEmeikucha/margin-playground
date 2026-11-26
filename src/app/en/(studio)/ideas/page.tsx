import { IdeasPage, ideasMetadata } from "@/components/studio/ideas-page";

export const metadata = ideasMetadata("en");
export default function Page() { return <IdeasPage locale="en" />; }
