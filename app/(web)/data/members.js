// ===== MEMBERS: EDIT THESE (all values are placeholders) =====
// photo: put images in /public/members/ and use "/members/name.jpg". Leave "" to show initials.
// Replace the generated list below with your real members, one object each.
const OFFICE_BEARERS = [
  { name: "Name of Pradhan", role: "Pradhan", sansad: "Gram Sansad 1", phone: "+91 98765 43210", photo: "" },
  { name: "Name of Upa-Pradhan", role: "Upa-Pradhan", sansad: "Gram Sansad 2", phone: "+91 98765 43211", photo: "" },
];

const GENERATED = Array.from({ length: 20 }, (_, i) => ({
  name: `Member Name ${i + 1}`,
  role: "Member",
  sansad: `Gram Sansad ${(i % 12) + 1}`,
  phone: `+91 98765 ${String(40000 + i).padStart(5, "0")}`,
  photo: "",
}));

export const MEMBERS = [...OFFICE_BEARERS, ...GENERATED].map((m, i) => ({ id: i + 1, ...m }));

export const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
