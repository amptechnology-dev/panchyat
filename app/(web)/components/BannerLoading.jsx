import Image from "next/image";
import banner from "../../../public/BANNER34.png";

export default function BannerLoading() {
  return (
    <div aria-busy="true" aria-label="Loading banner" style={{ position: "relative", minHeight: "78vh", background: "#fff9ed" }}>
      <Image src={banner} alt="" fill priority sizes="100vw" quality={75} style={{ objectFit: "cover" }} />
      <span role="status" style={{ position: "absolute", bottom: 24, left: 24, padding: "10px 18px", borderRadius: 24, background: "#800020", color: "#fff" }}>
        Loading page…
      </span>
    </div>
  );
}
