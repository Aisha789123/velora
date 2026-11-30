import Image from "next/image";
import { GalleryOpening } from "../components/GalleryOpening";
import { CraftExhibition } from "../components/CraftExhibition";
import { LocalClock } from "../components/LocalClock";
import { TimeStudio } from "../components/TimeStudio";
import { ProductJourney } from "../components/ProductJourney";
import { WatchConfigurator } from "../components/WatchConfigurator";
import closing from "../public/after-hours.webp";

const specifications = [
  ["Case diameter", "40", "mm"],
  ["Power reserve", "72", "hours"],
  ["Water resistance target", "100", "m"],
];

const construction = [
  ["Housing", "Grade 5 titanium"],
  ["Calibre", "V01 automatic mechanical"],
  ["Glazing", "Sapphire front and back"],
  ["Attachment", "22 mm interchangeable strap"],
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <GalleryOpening />
      <main id="main-content">
        <TimeStudio />
        <ProductJourney />
        <CraftExhibition />
        <WatchConfigurator />
        <section className="specifications" id="specifications" aria-labelledby="specifications-title">
          <div className="shell specification-layout">
            <div className="specification-heading">
              <p className="technical-label">V01 / Design targets</p>
              <h2 id="specifications-title">Technical<br />specifications</h2>
            </div>
            <dl className="dimension-register">
              {specifications.map(([label, value, unit]) => <div key={label}>
                <dt>{label}</dt><dd>{value}<span>{unit}</span></dd>
              </div>)}
            </dl>
            <dl className="construction-register">
              {construction.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        </section>
        <section className="closing" aria-labelledby="closing-title">
          <Image src={closing} alt="Side profile of the Meridian, with a grazing highlight on the titanium crown and bevel" fill sizes="100vw" />
          <div className="closing-copy shell">
            <p className="technical-label">06 / Meridian V01</p>
            <h2 id="closing-title">Time is<br />never still.</h2>
            <a className="outline-action" href="#time-studio">Return to the Time Studio</a>
            <div className="closing-live"><span>Local time</span><LocalClock /></div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <a href="#top" className="wordmark" aria-label="Velora home">VELORA<span>.</span></a>
        <p>VELORA is an independent fictional watch design and digital experience.</p>
        <nav aria-label="Footer">
          <a href="#specifications">Specifications</a>
          <a href="#top">Back to top</a>
        </nav>
      </footer>
    </>
  );
}
