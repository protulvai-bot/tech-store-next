import Link from "next/link";
import { CartProvider, CartCount } from "@/components/CartControls";
import { AccountLink } from "@/components/AccountLink";
import { getPublicSettings } from "@/lib/server/settings";

export const revalidate = 60;
export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const st = await getPublicSettings();
  return (
    <CartProvider>
      <a className="skip" href="#main">Skip to main content</a>
      <header className="hd"><div className="w">
        <Link href="/" className="logo">{st.logoUrl ? <img src={st.logoUrl} alt={st.siteName} style={{ height: 32, width: "auto" }} /> : <>TECH <i>STORE</i></>}</Link>
        <nav className="nav" aria-label="Main"><Link href="/products">Products</Link><Link href="/products?sort=newest">New</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link></nav>
        <span className="sp" />
        <form className="srch" action="/products" role="search"><input name="q" placeholder="Search products" aria-label="Search products" maxLength={80} /><button type="submit">Go</button></form>
        <CartCount /><AccountLink />
      </div></header>
      <main id="main">{children}</main>
      <footer className="ft"><div className="w"><div className="cols">
        <div><b style={{ color: "#fff" }}>TECH STORE</b><p>Digital products by Tech Prothoy. Chattogram, Bangladesh.</p></div>
        <div><Link href="/products">All products</Link><Link href="/about">About</Link><Link href="/faq">FAQ</Link></div>
        <div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund">Refunds</Link></div>
        <div><a href={st.contact.facebook} rel="noopener noreferrer" target="_blank">Facebook</a><a href={st.contact.whatsapp} rel="noopener noreferrer" target="_blank">WhatsApp channel</a><a href={`mailto:${st.contact.email}`}>{st.contact.email}</a></div>
      </div><p style={{ marginTop: 24 }}>© {new Date().getFullYear()} {st.siteName}</p></div></footer>
    </CartProvider>
  );
}
