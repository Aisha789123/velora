import Image from "next/image";
import opening from "../public/time-made-tangible.webp";
import { LocalClock } from "./LocalClock";
import { Navigation } from "./Navigation";

export function GalleryOpening() {
  return (
    <div className="gallery-opening" id="top">
      <Navigation />
      <div className="opening-gallery">
        <div className="opening-image">
          <Image src={opening} alt="The Meridian on ivory paper, casting a long shadow" fill preload sizes="100vw" />
        </div>
        <div className="opening-index"><span>01 / Time, made tangible</span><span>Local time <LocalClock /></span></div>
        <h1 className="opening-title"><span>The Art of</span>Time<span className="title-period">.</span></h1>
        <div className="opening-caption">
          <div><strong>Meridian V01</strong><span>Independent watch design atelier</span></div>
          <a href="#time-studio" className="opening-entry">Enter the Time Studio</a>
        </div>
        <span className="opening-register" aria-hidden="true">Ø 40 MM / TITANIUM</span>
      </div>
    </div>
  );
}
