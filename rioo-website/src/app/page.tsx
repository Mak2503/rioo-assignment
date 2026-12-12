import Link from "next/link";
import Clients from "./components/clients";
import Footer from "./components/footer";
import Hero from "./components/hero";
import Intro from "./components/intro";
import Showcase from "./components/showcase";

export default function Home() {
  return (
    <Intro>
      <main className="home-main">
        <Showcase>
          <Hero />
        </Showcase>
        <Clients />

        <p className="hero-pill">
          We create across{" "}
          <Link href="/work" prefetch={false} className="hero-industries">
            <span>industries</span><sup aria-hidden="true">^</sup>
          </Link>{" "}
          in every form<sup aria-hidden="true">^</sup>
        </p>
      </main>
      <Footer />
    </Intro>
  );
}
