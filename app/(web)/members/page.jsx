import MembersGrid from "./MembersGrid";

export const metadata = {
  title: "Panchayat Members",
  description: "Office bearers and elected members of our Gram Panchayat.",
};

async function getMembers() {
  try {
    const res = await fetch(`${process.env.BACKLINK}/public/people`, {
      headers: { "x-api-key": process.env.API_KEY, "office-id": process.env.OFFICE },
      next: { revalidate: 60 },
    });
    return res.ok ? (await res.json())?.data ?? [] : [];
  } catch (error) {
    console.error("[people]", error.message);
    return [];
  }
}

export default async function MembersPage() {
  const rank = (r) => ["Pradhan", "Upa-Pradhan", "Secretary"].indexOf(r) + 1 || 4;
  const members = (await getMembers())
    .map((p) => ({
      id: p._id,
      name: p.name,
      role: p.designation || "Member",
      phone: p.phone,
      photo: !p.image || /^https?:/i.test(p.image)
        ? p.image
        : `${process.env.NEXT_PUBLIC_BACKPUBLIC}/${p.image.replace(/^public\//, "")}`,
    }))
    .sort((a, b) => rank(a.role) - rank(b.role));

  return <MembersGrid members={members} />;
}