import Link from "next/link";

import styles from "../styles/desk.module.css";

/* ---------- CONFIG ---------- */
// Left column er data kothay theke ashbe (backend e /public/news nei, tai activity)
const NEWS_PATH = "/public/activity";
const NEWS_ROUTE = "/activity";
const NOTICE_ROUTE = "/notices";

// Koto din porjonto "NEW" label dekhabe
const NEW_DAYS = 7;
// Announcement er scroll speed: protita item er jonno koto second
const SCROLL_SECONDS_PER_ITEM = 5;
// Koto ta item er beshi hole auto-scroll shuru hobe
const SCROLL_MIN_ITEMS = 4;

const apiHeaders = () => ({
  "x-api-key": process.env.API_KEY,
  "office-id": process.env.OFFICE,
});

async function fetchList(path) {
  try {
    const res = await fetch(process.env.BACKLINK + path, {
      headers: apiHeaders(),
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const d = json?.data;
    return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];
  } catch {
    return [];
  }
}

/* ---------- DEMO CONTENT (backend e announcement na thakle eta dekhabe) ---------- */
// Real announcement ashle eta ar dekhabe na. Dorkar na hole DEMO_ANNOUNCEMENTS = [] kore dao.
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

const DEMO_ANNOUNCEMENTS = [
  { title: "Gram Sabha meeting will be held on the first Saturday of next month at 11:00 AM", createdAt: daysAgo(0) },
  { title: "Special camp for Aadhaar and Ration Card correction at the Panchayat Office", createdAt: daysAgo(1) },
  { title: "Free health check-up and vaccination drive for children and senior citizens", createdAt: daysAgo(3) },
  { title: "Last date for Property Tax payment with rebate has been extended", createdAt: daysAgo(6) },
  { title: "Applications invited for Old Age Pension and Widow Pension schemes", createdAt: daysAgo(12) },
  { title: "Village cleanliness drive (Swachh Bharat Abhiyan) – all residents are requested to join", createdAt: daysAgo(18) },
  { title: "Water supply will remain closed on Sunday for pipeline maintenance work", createdAt: daysAgo(25) },
];

// Real notice na thakle eta dekhabe. Dorkar na hole DEMO_NOTICES = [] kore dao.
const DEMO_NOTICES = [
  { title: "Notice regarding revised schedule of Gram Panchayat monthly meeting", createdAt: daysAgo(0) },
  { title: "Public notice: Draft voter list available for inspection at the Panchayat Office", createdAt: daysAgo(2) },
  { title: "Notice for submission of documents for MGNREGA job card renewal", createdAt: daysAgo(4) },
  { title: "Notice: Panchayat Office will remain closed on public holidays this month", createdAt: daysAgo(8) },
  { title: "Notice regarding collection of trade license renewal fees for the current year", createdAt: daysAgo(14) },
  { title: "Notice for beneficiaries of Awas Yojana – verification of documents", createdAt: daysAgo(20) },
  { title: "Notice: Ward-wise survey of drinking water facilities to begin shortly", createdAt: daysAgo(27) },
];

// Real news/event na thakle eta dekhabe. Dorkar na hole DEMO_NEWS = [] kore dao.
const DEMO_NEWS = [
  { title: "Gram Sabha held successfully with record participation from all wards", createdAt: daysAgo(1) },
  { title: "Free health camp organised at the Panchayat Community Hall", createdAt: daysAgo(4) },
  { title: "Tree plantation drive: 500 saplings planted across the village", createdAt: daysAgo(9) },
  { title: "Inauguration of the newly constructed village road and drainage project", createdAt: daysAgo(15) },
];

/* ---------- HELPERS ---------- */
const pad = (n) => String(n).padStart(2, "0");

const getRawDate = (item) =>
  item?.start_date ||
  item?.date ||
  item?.publishDate ||
  item?.publish_date ||
  item?.createdAt ||
  item?.created_at;

function getDateParts(item) {
  const d = new Date(getRawDate(item));
  if (isNaN(d)) return { day: "--", month: "", year: "" };
  return {
    day: pad(d.getDate()),
    month: d.toLocaleString("en-US", { month: "short" }),
    year: d.getFullYear(),
  };
}

// NEW_DAYS er moddhe publish hole (ba backend e isNew: true thakle) "NEW" label
function isNew(item) {
  if (item?.isNew === true || item?.is_new === true) return true;
  const d = new Date(getRawDate(item));
  if (isNaN(d)) return false;
  const age = Date.now() - d.getTime();
  return age >= 0 && age <= NEW_DAYS * 86400000;
}

const getTitle = (item) =>
  item?.title || item?.name || item?.heading || item?.subject || "Untitled";
const getId = (item, i) => item?.slug || item?._id || item?.id || i;

// Notice model er type field er nam jai hok, ekhane try korbe
const getKind = (item) =>
  String(
    item?.type || item?.category || item?.notice_type || item?.kind || item?.tag || ""
  ).toLowerCase();

const isTender = (n) => /tender/.test(getKind(n));
const isNotification = (n) => /notif/.test(getKind(n));
const isAnnouncement = (n) => /announc/.test(getKind(n));

/* ---------- SMALL PIECES ---------- */
function Lotus({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 100" aria-hidden="true" focusable="false">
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
    <svg className={styles.arrow} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// 4 tab er show/hide + active look + NEW badge + announcement auto-scroll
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

/* ----- Date box text: white on green ----- */
.nt-panel [class*="noticeDate"],
.nt-panel [class*="noticeDate"] b,
.nt-panel [class*="noticeDate"] small {
  color: #fff !important;
}

/* ----- NEW badge on the selected (green) tab ----- */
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

/* ----- Announcement auto-scroll ----- */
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
  const [newsData, noticeData] = await Promise.all([
    fetchList(NEWS_PATH),
    fetchList("/public/notice"),
  ]);

  const news = (newsData.length ? newsData : DEMO_NEWS).slice(0, 4);

  // Real announcement thakle seta, na hole demo content
  const realAnnouncements = noticeData.filter(isAnnouncement);
  const announcements = (
    realAnnouncements.length ? realAnnouncements : DEMO_ANNOUNCEMENTS
  ).slice(0, 10);

  // Real notice thakle seta, na hole demo content
  const realNotices = noticeData.filter(
    (n) => !isTender(n) && !isNotification(n) && !isAnnouncement(n)
  );

  // Ek API (/public/notice) theke 4 type e bhag
  const tabs = [
    {
      key: "notice",
      label: "Notice",
      list: (realNotices.length ? realNotices : DEMO_NOTICES).slice(0, 10),
      empty: "No notices right now.",
      scroll: true,
    },
    {
      key: "notification",
      label: "Notification",
      list: noticeData.filter(isNotification).slice(0, 5),
      empty: "No notifications right now.",
    },
    {
      key: "announcement",
      label: "Announcement",
      list: announcements,
      empty: "No announcements right now.",
      scroll: true,
    },
    {
      key: "tender",
      label: "Tender",
      list: noticeData.filter(isTender).slice(0, 5),
      empty: "No tenders right now.",
    },
  ];

  // Je tab e age data ache seta default open
  const defaultTab = tabs.find((t) => t.list.length)?.key || "notice";

  const renderNotice = (item, i) => {
    const { day, month, year } = getDateParts(item);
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

    // PDF link thakle notun tab e khulbe, na thakle notices page e
    return (
      <li key={getId(item, i)}>
        {item?.link ? (
          <a
            href={item.link}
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

  // Scroll tab (Notice / Announcement): list ta 2 bar render kore CSS diye seamless loop scroll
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
          style={{ "--nt-dur": `${tab.list.length * SCROLL_SECONDS_PER_ITEM}s` }}
        >
          <ul className={styles.noticeList}>{tab.list.map(renderNotice)}</ul>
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
    <>
    <section className={styles.wrapper}>
      <style dangerouslySetInnerHTML={{ __html: tabCss }} />
      <div className={styles.grid}>
        {/* ---------- NEWS & EVENTS ---------- */}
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
            {news.length ? (
              news.map((item, i) => {
                const { day, month, year } = getDateParts(item);
                return (
                  <Link
                    key={getId(item, i)}
                    href={NEWS_ROUTE}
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
                  </Link>
                );
              })
            ) : (
              <div className={styles.emptyState}>No news available right now.</div>
            )}
          </div>
        </div>

        {/* ---------- NOTICES (Notice / Notification / Announcement / Tender) ---------- */}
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
                    <span className="nt-new" aria-label="has new items">New</span>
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
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
    
    </>
  );
}