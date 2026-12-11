"use client";

import { useMemo, useState } from "react";
import { MEMBERS, initials } from "../data/members";

const css = `
.mb { background: #fff6ec; padding: 64px 20px; min-height: 70vh; }
.mb__inner { max-width: 1240px; margin: 0 auto; }
.mb__back { display: inline-flex; gap: 8px; align-items: center; margin-bottom: 18px; color: #800020; font-size: 0.85rem; font-weight: 700; text-decoration: none; }
.mb__back:hover { color: #e65100; }
.mb__title {
  margin: 0 0 8px;
  font-family: "Anton", "Impact", sans-serif;
  font-weight: 400;
  font-size: clamp(2rem, 4.4vw, 3.2rem);
  line-height: 1.05;
  text-transform: uppercase;
  color: #1d1d1b;
}
.mb__title span { color: #e65100; }
.mb__sub { margin: 0 0 24px; color: #5c5c55; }

.mb__bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 24px; }
.mb__search {
  flex: 1 1 260px;
  padding: 12px 18px;
  border: 2px solid #eee5da;
  border-radius: 999px;
  background: #fff;
  font: inherit;
  font-size: 0.9rem;
}
.mb__search:focus { outline: none; border-color: #800020; }
.mb__chips { display: flex; flex-wrap: wrap; gap: 8px; }
.mb__chip {
  padding: 9px 16px;
  border: 2px solid #800020;
  border-radius: 999px;
  background: transparent;
  color: #800020;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
}
.mb__chip[aria-pressed="true"] { background: #800020; color: #fff; }

.mb__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.mb__card {
  --accent: #5c5c55;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 24px 18px 20px;
  text-align: center;
  background: #fff;
  border-top: 4px solid var(--accent);
  border-radius: 18px;
  box-shadow: 0 6px 18px rgba(128, 0, 32, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.mb__card:hover { transform: translateY(-4px); box-shadow: 0 12px 26px rgba(128, 0, 32, 0.14); }
.mb__card[data-role="Pradhan"] { --accent: #e65100; }
.mb__card[data-role="Upa-Pradhan"] { --accent: #800020; }
.mb__card[data-role="Secretary"] { --accent: #800020; }

.mb__avatar {
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  overflow: hidden;
  margin-bottom: 14px;
  border: 4px solid var(--accent);
  border-radius: 50%;
  background: #fff6ec;
  color: var(--accent);
  font-family: "Anton", "Impact", sans-serif;
  font-size: 1.9rem;
}
.mb__avatar img { width: 100%; height: 100%; object-fit: cover; }
.mb__role {
  padding: 3px 12px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.mb__name { margin: 10px 0 2px; font-size: 1rem; font-weight: 700; color: #1d1d1b; }
.mb__sansad { margin: 0 0 10px; color: #5c5c55; font-size: 0.82rem; }
.mb__tel { color: #800020; font-size: 0.82rem; font-weight: 600; text-decoration: none; }
.mb__tel:hover { color: #e65100; }
.mb__empty { padding: 40px 0; text-align: center; color: #5c5c55; }

@media (max-width: 1000px) { .mb__grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 720px) { .mb__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 440px) { .mb { padding: 44px 16px; } .mb__grid { grid-template-columns: 1fr; } }
`;

const ROLES = ["All", ...Array.from(new Set(MEMBERS.map((m) => m.role)))];

export default function MembersGrid() {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("All");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return MEMBERS.filter(
      (m) =>
        (role === "All" || m.role === role) &&
        (!term || `${m.name} ${m.sansad} ${m.role}`.toLowerCase().includes(term))
    );
  }, [q, role]);

  return (
    <main className="mb">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="mb__inner">
        <a href="/" className="mb__back">
          <i className="fas fa-arrow-left" aria-hidden="true"></i> Back to home
        </a>
        <h1 className="mb__title">
          Panchayat <span>Members</span>
        </h1>
        <p className="mb__sub">
          {MEMBERS.length} office bearers and elected members serving our Gram Panchayat.
        </p>

        <div className="mb__bar">
          <input
            type="search"
            className="mb__search"
            placeholder="Search by name or Gram Sansad..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search members"
          />
          <div className="mb__chips">
            {ROLES.map((r) => (
              <button key={r} type="button" className="mb__chip" aria-pressed={role === r} onClick={() => setRole(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <p className="mb__empty">No members match your search.</p>
        ) : (
          <div className="mb__grid">
            {list.map((m) => (
              <article key={m.id} className="mb__card" data-role={m.role}>
                <div className="mb__avatar">
                  {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" /> : initials(m.name)}
                </div>
                <span className="mb__role">{m.role}</span>
                <h2 className="mb__name">{m.name}</h2>
                <p className="mb__sansad">{m.sansad}</p>
                {m.phone && (
                  <a className="mb__tel" href={`tel:${m.phone.replace(/\s/g, "")}`}>
                    <i className="fas fa-phone-alt" aria-hidden="true"></i> {m.phone}
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}