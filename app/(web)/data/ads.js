// ===== LOCAL BUSINESS DIRECTORY: EDIT THESE (all values are placeholders) =====
// Each business shows on the directory page (/advertisements).
// The ones that have an "image" also appear as banner ads on the home page.
// Put banner images in  public/images/ads/  and leave "image" empty ("") if there is none yet.
// category: businesses with the same category are grouped under one filter button.
// mapQuery: the shop's address, or "latitude,longitude" for an exact pin.
export const SAMPLE_VENDOR = {
  name: "Business name",
  category: "Other",
  image: "",
  about: "A short line about what this business sells or does.",
  address: "Village name, Post office, District, West Bengal - 700000",
  phone: "+91 98765 43210",
  email: "vendor@example.com",
  hours: "Monday to Saturday, 10 AM to 8 PM",
  website: "",
  mapQuery: "Bhatpara, West Bengal",
};

const biz = (b) => ({ ...SAMPLE_VENDOR, ...b });

export const BUSINESSES = [
  biz({
    name: "Annapurna Provision Store",
    category: "Grocery & Provisions",
    image: "/images/ads/ad-1.jpg",
    about: "Rice, dal, spices, cooking oil and daily household items at fair prices.",
    hours: "Every day, 7 AM to 9 PM",
    phone: "+91 98765 43210",
  }),
  biz({
    name: "Shree Medical Hall",
    category: "Medical & Pharmacy",
    image: "/images/ads/ad-2.jpg",
    about: "Medicines, first-aid supplies and basic health check-ups.",
    hours: "Monday to Saturday, 8 AM to 9 PM",
    phone: "+91 98765 43211",
  }),
  biz({
    name: "Bright Future Coaching",
    category: "Education & Coaching",
    image: "/images/ads/ad-3.jpg",
    about: "Tuition for classes 5 to 12 and spoken English classes.",
    hours: "Monday to Saturday, 7 AM to 7 PM",
    phone: "+91 98765 43212",
  }),
  biz({
    name: "Village Kitchen Restaurant",
    category: "Food & Restaurants",
    image: "/images/ads/ad-4.jpg",
    about: "Home-style Bengali meals, snacks and sweets. Orders for events are taken.",
    hours: "Every day, 10 AM to 10 PM",
    phone: "+91 98765 43213",
  }),
  biz({
    name: "Ganesh Hardware & Paints",
    category: "Hardware & Construction",
    image: "/images/ads/ad-5.jpg",
    about: "Cement, pipes, tools, paints and building material for homes and farms.",
    hours: "Monday to Saturday, 9 AM to 7 PM",
    phone: "+91 98765 43214",
  }),
  biz({
    name: "Sathi Mobile & Repairs",
    category: "Repair & Services",
    image: "/images/ads/ad-6.jpg",
    about: "Mobile sales, recharge, screen guards and quick repairs.",
    hours: "Monday to Saturday, 10 AM to 8 PM",
    phone: "+91 98765 43215",
  }),
  biz({
    name: "Tapan Electricals",
    category: "Repair & Services",
    about: "House wiring, fans, motors and electrical repairs.",
    hours: "Monday to Saturday, 9 AM to 6 PM",
    phone: "+91 98765 43216",
  }),
  biz({
    name: "Mitali Beauty Parlour",
    category: "Beauty & Salon",
    about: "Haircuts, facials, bridal makeup and mehendi.",
    hours: "Every day, 10 AM to 7 PM",
    phone: "+91 98765 43217",
  }),
  biz({
    name: "Das Tailoring House",
    category: "Clothing & Tailoring",
    about: "Stitching for men and women, school uniforms and alterations.",
    hours: "Monday to Saturday, 10 AM to 7 PM",
    phone: "+91 98765 43218",
  }),
];

/* ---------- Home page banner ads (built from the businesses above) ---------- */
const ad = (image = "", label = "Sponsor name", vendor = SAMPLE_VENDOR) => ({ image, label, vendor });
const fromBusiness = (b) => ad(b.image, b.name, b);

export const ADS = {
  afterHero: [fromBusiness(BUSINESSES[0])],
  afterServices: [fromBusiness(BUSINESSES[1]), fromBusiness(BUSINESSES[2])],
  afterSchemes: [fromBusiness(BUSINESSES[3]), fromBusiness(BUSINESSES[4]), fromBusiness(BUSINESSES[5])],
  default: Array.from({ length: 4 }, () => ad("", "Your ad here")),
};

// Every business that has a banner image
export const ALL_ADS = BUSINESSES.filter((b) => b.image).map(fromBusiness);