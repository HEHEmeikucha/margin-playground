import { experimentRoute } from "@/components/edition-experiment";

const route = experimentRoute("zh-CN", "lab");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
