import Link from "next/link";

import styles from "../styles/desk.module.css";

/* ---------- CONFIG ---------- */
const NEWS_ROUTE = "/activity";
const NOTICE_ROUTE = "/notices";

const NEW_DAYS = 7;
const SCROLL_SECONDS_PER_ITEM = 5;
// 320px box bhorar jonno kom kore 5 ta item lage
const SCROLL_MIN_ITEMS = 5;

async function fetchList(path) {
  try {
    const res = await fetch(process.env.BACKLINK + path, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch {
    return [];
  }
}

/* ---------- HELPERS ---------- */
const getRawDate = (item) => item?.start_date || item?.date || item?.createdAt;

function getDateParts(item) {
  const d = new Date(getRawDate(item));
  if (isNaN(d)) return { day: "--", month: "", year: "" };
  const part = (options) =>
    d.toLocaleString("en-US", { ...options, timeZone: "Asia/Kolkata" });
  return {
    day: part({ day: "2-digit" }),
    month: part({ month: "short" }),
    year: part({ year: "numeric" }),
  };
}

function isNew(item) {
  const d = new Date(getRawDate(item));
  if (isNaN(d)) return false;
  const age = Date.now() - d.getTime();
  return age >= 0 && age <= NEW_DAYS * 86400000;
}

const getTitle = (item) => item?.title || "Untitled";
const getId = (item, i) => item?._id || i;

const getFileUrl = (link) => {
  if (!link || link === "null") return "";
  const path = link.replace(/\\/g, "/");
  if (/^https?:\/\//i.test(path)) return path;
  return `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${path.replace(/^public\//, "")}`;
};

/* ---------- SMALL PIECES ---------- */
function Lotus({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        <path d="M60 8C46 28 46 56 60 78 74 56 74 28 60 8Z" />
        <path d="M34 22C26 42 32 64 52 80 56 58 50 36 34 22Z" />
        <path d="M86 22C94 42 88 64 68 80 64 58 70 36 86 22Z" />
        <path d="M12 46C14 64 30 78 50 84 44 68 32 54 12 46Z" />
        <path d="M108 46C106 64 90 78 70 84 76 68 88 54 108 46Z" />
      </g>
    </svg>
  );
}

function Arrow() {
  return (
    <svg
      className={styles.arrow}
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
    >
      <path
        d="M2 8h11M9 3.5 13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 4 tab er show/hide + active look + NEW badge + auto-scroll
const tabCss = `
.nt-radio { position: absolute; opacity: 0; pointer-events: none; }
.nt-panel { display: none; }
#nt-notice:checked ~ .nt-panels .nt-panel--notice,
#nt-notification:checked ~ .nt-panels .nt-panel--notification,
#nt-announcement:checked ~ .nt-panels .nt-panel--announcement,
#nt-tender:checked ~ .nt-panels .nt-panel--tender { display: block; }

.nt-tablist { display: flex; flex-wrap: wrap; gap: 8px; }
.nt-tablist label { cursor: pointer; }
#nt-notice:checked ~ .nt-tablist label[for="nt-notice"],
#nt-notification:checked ~ .nt-tablist label[for="nt-notification"],
#nt-announcement:checked ~ .nt-tablist label[for="nt-announcement"],
#nt-tender:checked ~ .nt-tablist label[for="nt-tender"] {
  background: #800020;
  color: #fff !important;
  border-color: rgba(128, 0, 32, 0.45);
  box-shadow: 0 10px 18px -12px rgba(128, 0, 32, 0.8);
}
#nt-notice:focus-visible ~ .nt-tablist label[for="nt-notice"],
#nt-notification:focus-visible ~ .nt-tablist label[for="nt-notification"],
#nt-announcement:focus-visible ~ .nt-tablist label[for="nt-announcement"],
#nt-tender:focus-visible ~ .nt-tablist label[for="nt-tender"] {
  outline: 2px solid #800020;
  outline-offset: 2px;
}

/* ----- Date box text ----- */
.nt-panel [class*="noticeDate"],
.nt-panel [class*="noticeDate"] b,
.nt-panel [class*="noticeDate"] small {
  color: #fff !important;
}

/* ----- NEW badge on the selected tab ----- */
#nt-notice:checked ~ .nt-tablist label[for="nt-notice"] .nt-new,
#nt-notification:checked ~ .nt-tablist label[for="nt-notification"] .nt-new,
#nt-announcement:checked ~ .nt-tablist label[for="nt-announcement"] .nt-new,
#nt-tender:checked ~ .nt-tablist label[for="nt-tender"] .nt-new {
  background: #fff;
  color: #d32f2f;
  animation: none;
}

/* ----- NEW badge ----- */
.nt-new {
  display: inline-block;
  margin-left: 8px;
  padding: 1px 7px;
  border-radius: 3px;
  background: #d32f2f;
  color: #fff;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.5;
  vertical-align: middle;
  text-transform: uppercase;
  white-space: nowrap;
  animation: nt-blink 1.6s ease-in-out infinite;
}
@keyframes nt-blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

/* ----- Auto-scroll ----- */
.nt-marquee {
  height: 320px;
  overflow: hidden;
  position: relative;
  -webkit-mask-image: linear-gradient(transparent, #000 6%, #000 94%, transparent);
  mask-image: linear-gradient(transparent, #000 6%, #000 94%, transparent);
}
.nt-marquee__track {
  animation: nt-scroll var(--nt-dur, 30s) linear infinite;
  will-change: transform;
}
.nt-marquee__track > ul { margin: 0; }
.nt-marquee:hover .nt-marquee__track,
.nt-marquee:focus-within .nt-marquee__track {
  animation-play-state: paused;
}
@keyframes nt-scroll {
  from { transform: translateY(0); }
  to { transform: translateY(-50%); }
}
.nt-marquee--static { height: auto; overflow: visible; -webkit-mask-image: none; mask-image: none; }
.nt-marquee--static .nt-marquee__track { animation: none; }

@media (prefers-reduced-motion: reduce) {
  .nt-new { animation: none; }
  .nt-marquee { overflow-y: auto; -webkit-mask-image: none; mask-image: none; }
  .nt-marquee__track { animation: none; }
  .nt-marquee__track > ul[aria-hidden="true"] { display: none; }
}
`;

/* ---------- COMPONENT ---------- */
export default async function NewsAndNotices() {
  const noticeData = await fetchList("/public/notice");
  const news = noticeData.filter((n) => n.type === "news").slice(0, 4);

  const byType = (type, limit) =>
    noticeData.filter((n) => (n.type || "notice") === type).slice(0, limit);

  const tabs = [
    {
      key: "notice",
      label: "Notice",
      list: byType("notice", 10),
      empty: "No notices right now.",
      scroll: true,
    },
    {
      key: "notification",
      label: "Notification",
      list: byType("notification", 5),
      empty: "No notifications right now.",
    },
    {
      key: "announcement",
      label: "Announcement",
      list: byType("announcement", 10),
      empty: "No announcements right now.",
      scroll: true,
    },
    {
      key: "tender",
      label: "Tender",
      list: byType("tender", 5),
      empty: "No tenders right now.",
    },
  ];

  // Je tab e age data ache seta default open
  const defaultTab = tabs.find((t) => t.list.length)?.key || "notice";

  const renderNotice = (item, i) => {
    const { day, month, year } = getDateParts(item);
    const fileUrl = getFileUrl(item.link);
    const inner = (
      <>
        <span className={styles.noticeDate}>
          <b>{day}</b>
          <small>
            {month}, {year}
          </small>
        </span>
        <span className={styles.noticeTitle}>
          {getTitle(item)}
          {isNew(item) && <span className="nt-new">New</span>}
        </span>
      </>
    );

    // PDF thakle notun tab e khulbe, na thakle notices page e
    return (
      <li key={getId(item, i)}>
        {fileUrl ? (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.noticeItem}
          >
            {inner}
          </a>
        ) : (
          <Link href={NOTICE_ROUTE} className={styles.noticeItem}>
            {inner}
          </Link>
        )}
      </li>
    );
  };

  // Scroll tab: list ta 2 bar render kore seamless loop
  const renderScrollPanel = (tab) => {
    const canScroll = tab.list.length >= SCROLL_MIN_ITEMS;
    return (
      <div
        key={tab.key}
        className={`nt-panel nt-panel--${tab.key} nt-marquee${canScroll ? "" : " nt-marquee--static"}`}
        role="region"
        aria-label={tab.label}
        tabIndex={canScroll ? 0 : undefined}
      >
        <div
          className="nt-marquee__track"
          style={{
            "--nt-dur": `${tab.list.length * SCROLL_SECONDS_PER_ITEM}s`,
          }}
        >
          <ul className={styles.noticeList}>
            {tab.list.length ? (
              tab.list.map(renderNotice)
            ) : (
              <li className={styles.emptyState}>{tab.empty}</li>
            )}
          </ul>
          {canScroll && (
            <ul className={styles.noticeList} aria-hidden="true">
              {tab.list.map(renderNotice)}
            </ul>
          )}
        </div>
      </div>
    );
  };

  return (
    <section className={styles.wrapper}>
      <style dangerouslySetInnerHTML={{ __html: tabCss }} />
      <div className={styles.grid}>
        {/* ---------- NEWS & EVENTS (static) ---------- */}
        <div className={styles.column}>
          <div className={styles.head}>
            <div className={styles.headTitle}>
              <span className={styles.kicker}>Latest</span>
              <h2>News And Event</h2>
            </div>
            <span className={styles.headLine} />
            <Link href={NEWS_ROUTE} className={styles.allLink}>
              <Arrow /> All News
            </Link>
          </div>

          <div className={styles.newsList}>
            {!news.length && (
              <p className={styles.emptyState}>No news right now.</p>
            )}
            {news.map((item, i) => {
              const { day, month, year } = getDateParts(item);
              const fileUrl = getFileUrl(item.link);
              const Card = fileUrl ? "a" : Link;
              const props = fileUrl
                ? {
                    href: fileUrl,
                    target: "_blank",
                    rel: "noopener noreferrer",
                  }
                : { href: NEWS_ROUTE };

              return (
                <Card
                  key={getId(item, i)}
                  {...props}
                  className={styles.newsCard}
                >
                  <div className={styles.newsDate}>
                    <b>{day}</b>
                    <small>
                      {month.toUpperCase()}, {year}
                    </small>
                    <i className={styles.dateBar} />
                  </div>
                  <div className={styles.newsBody}>
                    <h3>{getTitle(item)}</h3>
                    <span className={styles.readMore}>
                      <Arrow /> Read More
                    </span>
                  </div>
                  <Lotus className={styles.lotus} />
                </Card>
              );
            })}
          </div>
        </div>

        {/* ---------- NOTICES (dynamic) ---------- */}
        <div className={styles.column}>
          <div className={styles.head}>
            <div className={styles.headTitle}>
              <span className={styles.kicker}>Latest</span>
              <h2>Notices</h2>
            </div>
            <span className={styles.headLine} />
            <Link href={NOTICE_ROUTE} className={styles.allLink}>
              <Arrow /> All Notices
            </Link>
          </div>

          <div className={styles.tabs}>
            {tabs.map((tab) => (
              <input
                key={tab.key}
                type="radio"
                name="notice-tab"
                id={`nt-${tab.key}`}
                className="nt-radio"
                defaultChecked={tab.key === defaultTab}
              />
            ))}

            <div className={`${styles.tabList} nt-tablist`}>
              {tabs.map((tab) => (
                <label
                  key={tab.key}
                  htmlFor={`nt-${tab.key}`}
                  className={styles.tab}
                >
                  {tab.label}
                  {tab.list.some(isNew) && (
                    <span className="nt-new" aria-label="has new items">
                      New
                    </span>
                  )}
                </label>
              ))}
            </div>

            <div className={`${styles.panels} nt-panels`}>
              {tabs.map((tab) =>
                tab.scroll ? (
                  renderScrollPanel(tab)
                ) : (
                  <ul
                    key={tab.key}
                    className={`${styles.noticeList} nt-panel nt-panel--${tab.key}`}
                  >
                    {tab.list.length ? (
                      tab.list.map(renderNotice)
                    ) : (
                      <li className={styles.emptyState}>{tab.empty}</li>
                    )}
                  </ul>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
