import Link from "next/link";
import Header from "../components/Header";
import Footer from "../components/Footer";
import BusinessDirectory from "../components/BusinessDirectory";
import { BUSINESSES } from "../data/ads";

export const metadata = { title: "Local Business Directory" };

// Same office-data call as the other pages (used for the header)
async function getOfficeData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 1000 },
    });
    if (!res.ok) return null;
    return (await res.json())?.data ?? null;
  } catch {
    return null;
  }
}

export default async function LocalBusinessDirectoryPage() {
  const office = await getOfficeData();

  return (
    <>
      <Header data={office} />

      <main className="bdp">
        <style dangerouslySetInnerHTML={{ __html: css }} />

        {/* ===== Banner ===== */}
        <section className="bdp__hero">
          <div className="bdp__inner">
            <Link href="/" className="bdp__back">
              ← Back to Home
            </Link>
            <span className="bdp__kicker">Support Local</span>
            <h1 className="bdp__title">
              Local Business <span>Directory</span>
            </h1>
            <p className="bdp__sub">
              Shops, services and businesses of our village in one place. Find a business, call it
              or get directions.
            </p>
            <span className="bdp__count">{BUSINESSES.length} businesses</span>
          </div>
        </section>

        {/* ===== Directory: search, category filters, business cards ===== */}
        <BusinessDirectory businesses={BUSINESSES} />

        
      </main>

      <Footer data={office} />
    </>
  );
}

const css = `
.bdp { background: #fff6ec; }
.bdp__hero { position: relative; padding: 56px 20px 48px; background: radial-gradient(ellipse at 100% 0%, #bc672e 0%, transparent 55%), linear-gradient(125deg, #70291c, #993b14 62%, #69251d); color: #fff; }
.bdp__inner { max-width: 1240px; margin: 0 auto; }
.bdp__back { display: inline-block; margin-bottom: 22px; color: #ffc27d; font-size: 0.85rem; font-weight: 700; text-decoration: none; }
.bdp__back:hover { text-decoration: underline; }
.bdp__kicker { display: block; width: fit-content; padding: 5px 14px; border: 1px solid rgba(255,255,255,0.3); border-radius: 999px; color: #ffc27d; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
.bdp__title { margin: 14px 0 10px; font-family: "Anton", "Impact", sans-serif; font-weight: 400; font-size: clamp(2.2rem, 5vw, 3.6rem); line-height: 1.02; text-transform: uppercase; color: #fff; }
.bdp__title span { color: #ff9a3c; }
.bdp__sub { max-width: 600px; margin: 0 0 18px; color: rgba(255,255,255,0.78); line-height: 1.7; }
.bdp__count { display: inline-block; padding: 6px 16px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }

.bdp__cta { padding: 0 20px 64px; }
.bdp__cta-inner { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 28px; max-width: 1240px; margin: 0 auto; padding: 26px 30px; border-radius: 18px; background: linear-gradient(110deg, #4d1326, #701f37); color: #fff; }
.bdp__cta-inner h2 { margin: 0 0 4px; font-family: "Anton", "Impact", sans-serif; font-weight: 400; font-size: 1.7rem; text-transform: uppercase; }
.bdp__cta-inner p { margin: 0; color: rgba(255,255,255,0.85); }
.bdp__cta-btn { padding: 13px 28px; border-radius: 999px; background: #e65100; color: #fff; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-decoration: none; text-transform: uppercase; transition: background 0.2s ease; }
.bdp__cta-btn:hover { background: #fff; color: #640d24; }

@media (max-width: 520px) { .bdp__hero { padding: 40px 16px 36px; } .bdp__cta { padding: 0 16px 48px; } }
`;