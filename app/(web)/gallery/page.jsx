import Gallery from "../components/Gallery";

async function getData() {
  try {
    const headers = {
      "x-api-key": process.env.API_KEY,
      "office-id": process.env.OFFICE,
    };
    const officeRes = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers,
      next: { revalidate: 1000 },
    });
    if (!officeRes.ok) return [];
    const office = await officeRes.json();
    if (!office.data?.enabled_services?.includes("gallery")) return [];

    const res = await fetch(`${process.env.BACKLINK}/public/gallery`, {
      headers,
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? json.data : [];
  } catch (error) {
    console.error("Error:", error.message);
    return [];
  }
}

const resolveSrc = (value) => {
  const v = value.trim().replace(/\\/g, "/");
  if (/^https?:\/\//i.test(v)) return v;
  const base = (
    process.env.NEXT_PUBLIC_BACKPUBLIC ||
    process.env.BACKLINK ||
    ""
  ).replace(/\/+$/, "");
  return `${base}/${v.replace(/^\/+/, "").replace(/^public\//, "")}`;
};

export default async function GallerySection() {
  const data = await getData();
  const names = new Map();
  const items = data
    .filter((d) => d.image)
    .map((d) => {
      const raw = d.category?.trim() || "Others";
      const key = raw.toLowerCase();
      if (!names.has(key)) names.set(key, raw);
      return {
        id: d._id,
        image: resolveSrc(d.image),
        text: d.description,
        category: names.get(key),
      };
    });

  return items.length ? <Gallery data={items} /> : null;
}

async function GallerySmall() {
  const data = await getData();
  if (!data || data.data?.length === 0) return;
  data.data = data?.data.slice(0, 8);
  return <Gallery data={data?.data} loadButton={data?.data?.length > 7} />;
}
