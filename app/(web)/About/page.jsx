import React from "react";
import Aboutus from "../components/About";

export const dynamic = "force-dynamic";

async function getAboutData() {
  try {
    const res = await fetch(process.env.BACKLINK + "/public/about", {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`Failed to fetch about data: ${res.statusText}`);
      return null;
    }
    return await res.json();
  } catch (error) {
    console.error("Error fetching about data:", error.message);
    return null;
  }
}
async function getData() {
  try {
    let officeData = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      cache: "no-store",
    });
    if (!officeData.ok) {
      console.error(`Failed to fetch office data: ${officeData.statusText}`);
      return null;
    }

    return await officeData.json();
  } catch (error) {
    console.error("Error:", error.message);
    return null;
  }
}
export default async function About({ showFullDescription = true }) {
  const data = await getAboutData();
  const aboutData = data?.data;
  const officeData = await getData();
  const officeName = officeData?.data?.name;

  return (
    <Aboutus
      aboutData={aboutData}
      officeName={officeName}
      showFullDescription={showFullDescription}
    />
  );
}
