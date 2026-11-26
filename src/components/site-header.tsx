import Link from "next/link";

const navigation = [
  { href: "/play", label: "PLAYGROUND" },
  { href: "/lab", label: "LAB" },
  { href: "/ideas", label: "IDEA DESK" },
  { href: "/about", label: "ABOUT" }
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="MARGIN home">
          MARGIN<span>.</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="header-side-link" href="/ideas">
          HAVE AN IDEA? <span>↗</span>
        </Link>
      </div>
    </header>
  );
}
