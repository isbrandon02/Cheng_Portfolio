import Image from "next/image";
import { site } from "@/content/site";

/** The crop and the door's position are percentages of the drawing; see .storefront in globals.css. */
export function Storefront() {
  return (
    <div className="storefront">
      <div className="storefront-art">
        <Image
          src="/new-city.png"
          alt={site.cover.storefrontAlt}
          width={1672}
          height={941}
          sizes="(min-width: 1024px) 770px, 125vw"
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <a href="#about" className="storefront-door" aria-label={site.cover.doorLabel} />
    </div>
  );
}
