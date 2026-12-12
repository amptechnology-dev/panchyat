const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

const PREVIEW = 6;

const css = `
.mp { background: #fff6ec; padding: 0 20px 64px; }
.mp__box {
  max-width: 1240px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 28px 32px;
  background: #800020;
  border-radius: 22px;
  color: #fff;
}
.mp__title {
  margin: 0 0 6px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  text-transform: uppercase;
}
.mp__title span { color: #ffc27d; }
.mp__sub { margin: 0; opacity: 0.92; font-size: 0.92rem; }
.mp__faces { display: flex; align-items: center; }
.mp__face {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  margin-left: -12px;
  overflow: hidden;
  border: 3px solid #800020;
  border-radius: 50%;
  background: #fff;
  color: #800020;
  font-size: 0.9rem;
  font-weight: 700;
}
.mp__face:first-child { margin-left: 0; }
.mp__face img { width: 100%; height: 100%; object-fit: cover; }
.mp__face--more { background: #e65100; color: #fff; }
.mp__btn {
  padding: 13px 28px;
  border-radius: 999px;
  background: #fff;
  color: #800020;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  text-transform: uppercase;
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
}
.mp__btn:hover { transform: translateY(-2px); background: #e65100; color: #fff; }
@media (max-width: 640px) { .mp__box { padding: 24px 20px; } }
`;

export default async function MembersPreview() {
  let members = [];
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/people`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (res.ok) members = (await res.json())?.data ?? [];
  } catch (error) {
    console.error("[people]", error.message);
  }
  if (!members.length) return null;

  const shown = members.slice(0, PREVIEW);
  const rest = members.length - shown.length;

  return (
    <section className="mp" aria-label="Panchayat members">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="mp__box">
        <div>
          <h2 className="mp__title">
            Our <span>Members</span>
          </h2>
          <p className="mp__sub">
            Meet the {members.length} office bearers and elected members of the
            Gram Panchayat.
          </p>
        </div>

        <div className="mp__faces" aria-hidden="true">
          {shown.map((m) => (
            <span key={m._id} className="mp__face" title={m.name}>
              {m.image ? (
                <img
                  src={
                    /^https?:/i.test(m.image)
                      ? m.image
                      : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${m.image.replace(/^public\//, "")}`
                  }
                  alt=""
                />
              ) : (
                initials(m.name)
              )}
            </span>
          ))}
          {rest > 0 && <span className="mp__face mp__face--more">+{rest}</span>}
        </div>

        <a href="/members" className="mp__btn">
          View all members
        </a>
      </div>
    </section>
  );
}
