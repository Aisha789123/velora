import Image from "next/image";
import { Navigation } from "../components/Navigation";
import { HeroArtwork } from "../components/HeroArtwork";
import { Anatomy } from "../components/Anatomy";
import { WatchConfigurator } from "../components/WatchConfigurator";
import profile from "../public/meridian-profile.webp";
import movement from "../public/movement.webp";

const specifications = [
  ["Case", "40 mm · Grade 5 titanium"],
  ["Calibre", "V01 automatic mechanical"],
  ["Power reserve", "72 hours"],
  ["Crystal", "Sapphire, front and back"],
  ["Water resistance", "100 m design target"],
  ["Strap", "Interchangeable, 22 mm"],
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="hero" id="top">
        <HeroArtwork />
        <Navigation />
        <div className="hero-copy shell">
          <p className="eyebrow"><span /> The V01 Meridian</p>
          <h1>Beyond<br /><em>Time.</em></h1>
          <p className="hero-description">A study in the quiet precision of mechanical time.</p>
          <a className="action" href="#meridian">Explore the Meridian</a>
        </div>
        <div className="hero-foot">
          <a href="#meridian" className="scroll-cue">Scroll to discover</a>
          <span>40 mm / Grade 5 titanium</span>
        </div>
      </div>
      <main id="main-content">
        <section className="intro light" id="meridian" aria-labelledby="meridian-title">
          <div className="shell intro-inner">
            <div>
              <p className="eyebrow"><span /> The signature piece</p>
              <h2 id="meridian-title">The <em>Meridian.</em></h2>
            </div>
            <div className="intro-description">
              <p>A circular dial meets a sharply cut titanium case. Fine concentric rings hold the light long enough to see the seconds hand pass.</p>
              <a className="text-link" href="#anatomy">Discover its construction</a>
            </div>
            <div className="intro-image">
              <Image src={profile} alt="The Meridian resting on pale stone, showing its forest dial and brushed titanium lugs" sizes="88vw" />
            </div>
          </div>
        </section>
        <Anatomy />
        <section id="craft" className="craft light" aria-labelledby="craft-title">
          <div className="craft-image">
            <Image src={movement} alt="Macro concept study of the Meridian’s rotor and brass gears through the exhibition caseback" sizes="(max-width: 760px) 100vw, 58vw" />
          </div>
          <div className="craft-copy">
            <p className="eyebrow"><span /> The V01 calibre</p>
            <h2 id="craft-title">The weight<br />of <em>detail.</em></h2>
            <p>Light travels across the case’s brushed grain and breaks sharply along the polished bevel. Turn the watch over and the sapphire back brings the rotor and gear train into view.</p>
          </div>
        </section>
        <WatchConfigurator />
        <section className="specifications light" id="specifications" aria-labelledby="specifications-title">
          <div className="shell specification-grid">
            <div>
              <p className="eyebrow"><span /> V01 Meridian</p>
              <h2 id="specifications-title">Technical<br /><em>specifications.</em></h2>
              <p>Design targets for the Meridian concept.</p>
            </div>
            <dl>
              {specifications.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        </section>
        <section className="closing" aria-labelledby="closing-title">
          <div className="shell">
            <h2 id="closing-title">Time is <em>yours.</em></h2>
            <a className="action" href="#configure">Configure your Meridian</a>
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
