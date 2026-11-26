import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link className="brand footer-brand" href="/">
            MARGIN<span>.</span>
          </Link>
          <p>A little playground for curious minds.</p>
        </div>
        <div className="footer-right">
          <span>GAMES · EXPERIMENTS · IDEAS</span>
          <span>© {new Date().getFullYear()} MARGIN</span>
        </div>
      </div>
    </footer>
  );
}
