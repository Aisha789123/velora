import Image from "next/image";
import dial from "../public/between-seconds.webp";

export function CraftExhibition() {
  return (
    <section className="craft-exhibition" id="craftsmanship" aria-labelledby="craft-title">
      <div className="shell craft-masthead">
        <p className="technical-label">04 / Surface study</p>
        <p>Titanium / Grooved dial</p>
      </div>
      <figure className="craft-poster">
        <div className="craft-detail">
          <Image src={dial} alt="Raking light across the forest-green dial grooves and brushed silver indices" fill sizes="(max-width: 720px) 100vw, 67vw" />
        </div>
        <h2 id="craft-title">Between<br /><em>seconds.</em></h2>
        <figcaption>
          <p className="technical-label">The concentric dial</p>
          <p>Fine grooves break a ray of light into rings. A polished edge catches it again on the way to the bezel.</p>
        </figcaption>
      </figure>
    </section>
  );
}
