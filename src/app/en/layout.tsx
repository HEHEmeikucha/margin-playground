import { documentMetadata, EditionDocument } from "../edition-document";

export const metadata = documentMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <EditionDocument locale="en">{children}</EditionDocument>;
}
