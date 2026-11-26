import { AboutPage, aboutMetadata } from "@/components/studio/about-page";

export const metadata = aboutMetadata("zh-CN");
export default function Page() { return <AboutPage locale="zh-CN" />; }
