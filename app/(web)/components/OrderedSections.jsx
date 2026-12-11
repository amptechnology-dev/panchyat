import { Suspense } from "react";

// Nested boundaries start rendering together, but only reveal a section once
// everything before it is visible. A slow request cannot blank the whole page.
export default function OrderedSections({ children, fallback, index = 0 }) {
  if (index >= children.length) return null;

  return (
    <Suspense fallback={index === 0 ? fallback : <SectionLoading />}>
      {children[index]}
      <OrderedSections index={index + 1} fallback={fallback}>
        {children}
      </OrderedSections>
    </Suspense>
  );
}

function SectionLoading() {
  return (
    <div role="status" aria-live="polite" style={{ padding: "32px 24px", background: "#fff9ed", color: "#800020" }}>
      Loading the next section…
    </div>
  );
}
