import Image from "next/image";
import "./hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-atmosphere" aria-hidden="true" />
      <div className="hero-landscape" aria-hidden="true">
        <Image
          src="/hero.png"
          alt=""
          fill
          sizes="(max-width: 640px) 120vh, 100vw"
          loading="eager"
        />
      </div>

      <h1 id="hero-title" className="hero-title">
        <span><span>A line that would</span></span>{" "}
        <span><span>align with RIOO</span></span>
      </h1>
    </section>
  );
}
