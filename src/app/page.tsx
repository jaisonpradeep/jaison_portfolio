import React from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import CircularGallery from "@/components/CircularGallery";
import ScrollStory from "@/components/ScrollStory";
import About from "@/components/About";
import Skills from "@/components/Skills";
import InfiniteMarquee from "@/components/InfiniteMarquee";
import Projects from "@/components/Projects";
import Timeline from "@/components/Timeline";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

const galleryItems = [
  { image: "/images/resilience_net.png", text: "Resilience.Net" },
  { image: "/images/crochet.mp4", text: "Jasmine's Crotchet" },
  { image: "/images/agentic_rag.png", text: "Agentic RAG" },
  { image: "/images/portfolio_v1.png", text: "Portfolio v1" },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Background grain noise layer */}
      <div className="bg-grain" />

      {/* Navigation Menu */}
      <Header />

      {/* Main Single Page Sections */}
      <main className="flex-1 w-full">
        {/* Fullscreen Hero Landing Area */}
        <Hero />

        {/* Circular Gallery Showcase */}
        <section className="w-full h-96 md:h-[500px] lg:h-[600px] bg-white">
          <CircularGallery
            items={galleryItems}
            bend={3}
            textColor="#1e293b"
            borderRadius={0.05}
            font="bold 24px Outfit"
            scrollSpeed={2}
            scrollEase={0.05}
          />
        </section>

        {/* GSAP Scroll Story Pinned Component */}
        <ScrollStory />

        {/* About Grid and Counters */}
        <About />

        {/* Interactive 3D Skills Categories */}
        <Skills />

        {/* Running Tech Keyword Tracks */}
        <InfiniteMarquee />

        {/* Alternating Projects Showcase */}
        <Projects />

        {/* SVG Drawing Experience Timeline */}
        {/* <Timeline /> */}

        {/* Glass Form Contact Section */}
        <Contact />
      </main>

      {/* Back to top footer */}
      <Footer />
    </div>
  );
}
