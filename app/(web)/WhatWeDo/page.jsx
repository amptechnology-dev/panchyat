import WhatWeDoSection from "../components/WhatWeDoSection";

async function getData(path) {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/${path}`, {
      headers: { "x-api-key": process.env.API_KEY, "office-id": process.env.OFFICE },
      next: { revalidate: 60 },
    });
    return res.ok ? (await res.json())?.data : null;
  } catch (error) {
    console.error(`[${path}]`, error.message);
    return null;
  }
}

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default async function Page() {
  const [founder, developments, plan, activities] = await Promise.all(
    ["founder", "development", "plan", "activity"].map(getData)
  );

  return (
    <WhatWeDoSection
      visionItems={founder?.accordions ?? []}
      developments={(developments ?? []).map((d) => ({
        ...d,
        status: d.progress >= 100 ? "Completed" : d.progress > 0 ? "Ongoing" : "Planned",
      }))}
      plan={plan}
      activities={(activities ?? [])
        .map((a) => ({ ...a, when: a.date || a.createdAt }))
        .sort((a, b) => new Date(b.when) - new Date(a.when))
        .map((a) => ({ _id: a._id, title: a.title, text: a.description, date: formatDate(a.when) }))}
    />
  );
}