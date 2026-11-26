import { documentMetadata, EditionDocument } from "../edition-document";

export const metadata = documentMetadata("zh-CN");

export default function ChineseLayout({ children }: { children: React.ReactNode }) {
  return <EditionDocument locale="zh-CN">{children}</EditionDocument>;
}
