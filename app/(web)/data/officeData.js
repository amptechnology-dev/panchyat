import { cache } from "react";

// Share the same result between the layout and banner in a single request.
// React's request cache does not persist failed responses between visitors.
export const getOfficeData = cache(async () => {
  try {
    const response = await fetch(`${process.env.BACKLINK}/public/officeData`, {
      headers: {
        "x-api-key": process.env.API_KEY,
        "office-id": process.env.OFFICE,
      },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Unable to load office data:", error.message);
    return null;
  }
});
