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
      </main>
    </Intro>
  );
}
