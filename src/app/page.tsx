import Arrival from "@/components/Arrival";
import Career from "@/components/Career";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import TopBar from "@/components/TopBar";

export default function Home() {
  return (
    <>
      <Journey />
      <TopBar />
      <main>
        <Hero />
        <Career />
        <Arrival />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
