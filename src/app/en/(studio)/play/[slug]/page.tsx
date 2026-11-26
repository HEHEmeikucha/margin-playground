import { experimentRoute } from "@/components/edition-experiment";

const route = experimentRoute("en", "play");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
