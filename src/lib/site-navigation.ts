const playground = { href: "/play", label: "Playground", zh: "游乐场" };
const lab = { href: "/lab", label: "Lab", zh: "实验室" };
const ideas = { href: "/ideas", label: "Idea Desk", zh: "灵感便签" };
const about = { href: "/about", label: "About", zh: "关于 MARGIN" };

export const footerNavigation = [lab, ideas, about];
export const siteNavigation = [playground, ...footerNavigation];
export const issue = { volume: "VOL.001", year: 2026 };

export function currentLocation(pathname: string, href: string) {
  if (pathname === href) return "page";
  if (href !== "/" && pathname.startsWith(`${href}/`)) return "location";
}
