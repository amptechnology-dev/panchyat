import styles from "./page.module.css";
import OrderedSections from "./components/OrderedSections";
import BannerLoading from "./components/BannerLoading";
import ParticleIntro from "./components/ParticleIntro";
import Hero from "./Hero/page";
import Team from "./Team/page";
import ChairmanDesk from "./Desk/page";
import Notifications from "./Notificatons/page";
import VideoGallery from "./videos/page";
import Uselinks from "./components/UsefulLinks";
import ServiceGrid from "./service/page";
import Tender from "./Tender/page";
import Ads from "./Ads/page";
import StatsCard from "./StatsCard/page";

import Notice from "./notices/page";
import Impact from "./impact/page";
import WhatWeDo from "./WhatWeDo/page";

async function getData() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/useful_links`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 1000 },
    });

    if (!res.ok) {
      return console.error(`Failed to fetch service data: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error("Error:", error.message);
    return null;
  }
}

export default function Home() {
  return (
    <ParticleIntro>
      <link rel="preload" href="/intro-geography.json" as="fetch" crossOrigin="anonymous" />
      <HomeContent />
    </ParticleIntro>
  );
}

async function UsefulLinksSection() {
  const usefulinks = await getData();
  return <Uselinks data={usefulinks?.data} />;
}

function HomeContent() {
  return (
    <main className={styles.main}>
      <OrderedSections fallback={<BannerLoading />}>
      <Hero withChakra />
      <Impact />

      <Tender />
      <Notice />
      <StatsCard afterStats={<WhatWeDo />} />
      <ChairmanDesk section="contact" />
      {/* <Notifications /> */}
      <Ads />
      <ServiceGrid />
      <Team />
      <VideoGallery />
      <UsefulLinksSection />
      </OrderedSections>
    </main>
  );
}
