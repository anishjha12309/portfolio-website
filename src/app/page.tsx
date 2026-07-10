import SmoothScroll from "@/components/SmoothScroll";
import TopBar from "@/components/TopBar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Marquee from "@/components/Marquee";
import Principles from "@/components/Principles";
import Experience from "@/components/Experience";
import Availability from "@/components/Availability";
import Stats from "@/components/Stats";
import Faq from "@/components/Faq";
import Education from "@/components/Education";
import ClosingStatement from "@/components/ClosingStatement";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <SmoothScroll>
      <TopBar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Marquee />
        <Principles />
        <Experience />
        <Availability />
        <Stats />
        <Faq />
        <Education />
        <ClosingStatement />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
