"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import CurvedLoop from "./CurvedLoop";
import TextType from "./TextType";
import ScrollVelocity from "./ScrollVelocity";

function HangingProfileCard({ className = "" }: { className?: string }) {
  return (
    <motion.div
      animate={{ rotate: [-2, 2, -2] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      drag
      dragConstraints={{ top: -100, right: 32, bottom: 100, left: -32 }}
      dragElastic={0.3}
      dragSnapToOrigin
      dragTransition={{ bounceStiffness: 300, bounceDamping: 18 }}
      whileDrag={{ scale: 1.04 }}
      style={{ transformOrigin: "50% 0%", touchAction: "none" }}
      className={`flex w-fit flex-col items-center ${className}`}
      aria-label="Jaison Pradeep profile card"
    >
      <div className="h-20 w-6 rounded-t-md bg-gradient-to-r from-slate-700 via-slate-500 to-slate-800 shadow-inner" />
      <div className="-mt-1 mb-1 h-5 w-12 rounded-md border border-slate-400 bg-slate-200 shadow-sm" />
      <div className="w-[300px] max-w-[calc(100vw-3rem)] rounded-2xl border border-white/80 bg-white/95 p-2 shadow-[0_20px_50px_rgba(15,23,42,0.28)]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-slate-200">
          <Image
            src="/images/profile.jpg"
            alt="Portrait of Jaison Pradeep"
            fill
            sizes="(max-width: 480px) calc(100vw - 3rem), 300px"
            loading="eager"
            unoptimized
            draggable={false}
            className="object-cover"
          />
        </div>
        <div className="px-2 pb-1 pt-2 text-center">
          <p className="font-mono text-xs font-bold tracking-widest text-slate-800">JAISON PRADEEP</p>
          <p className="mt-0.5 font-mono text-[9px] tracking-wide text-slate-500">FULL STACK DEVELOPER</p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── WordReveal Component ─────────────────────────────────────────────────── */
function WordReveal({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  
  return (
    <motion.p
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.15 }} // Replays whenever scrolled into view from top or bottom
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045, // Slow, steady stagger (45ms gap per word)
          }
        }
      }}
      className={className}
    >
      {words.map((word, idx) => (
        <span key={idx} className="inline-block overflow-hidden mr-1 pb-[2px]">
          <motion.span
            variants={{
              hidden: { opacity: 0, y: 15 },
              visible: { 
                opacity: 1, 
                y: 0, 
                transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } // Longer transition for clear visibility
              }
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
}

/* ─── About ──────────────────────────────────────────────────────────────────── */
export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isWideScreen, setIsWideScreen] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1280px)").matches
  );

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1280px)");
    const updateScreenSize = () => setIsWideScreen(desktopQuery.matches);
    desktopQuery.addEventListener("change", updateScreenSize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { rootMargin: "200px" } // Load early before scroll in
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      desktopQuery.removeEventListener("change", updateScreenSize);
    };
  }, []);

  /* Scroll progress across the full section lifetime */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"], // full enter → exit range
  });

  /*
   * Fade-IN  : 0 → 0.15  (section entering from bottom)
   * Visible  : 0.15 → 0.80
   * Fade-OUT : 0.80 → 1   (section leaving through top)
   */
  const rawOpacity = useTransform(
    scrollYProgress,
    [0, 0.15, 0.80, 1],
    [0,  1,    1,   0]
  );

  /* Subtle vertical drift on enter + exit for depth */
  const rawY = useTransform(
    scrollYProgress,
    [0, 0.15, 0.80, 1],
    [40,  0,    0,  -30]
  );

  /* Spring-smooth both so they track Lenis perfectly.
     Higher stiffness = snappier. Higher damping = less oscillation. */
  const opacity = useSpring(rawOpacity, { stiffness: 100, damping: 30, mass: 0.5 });
  const y       = useSpring(rawY,       { stiffness: 100, damping: 30, mass: 0.5 });

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-screen pt-16 pb-0 w-full bg-slate-200 flex flex-col"
    >
      <motion.div style={{ opacity, y }} className="w-full flex-1 flex flex-col">
      {/* Decorative blur blobs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[30%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-radial from-cyan-100/35 to-transparent blur-3xl" />
        <div className="absolute bottom-[20%] left-[-15%] w-[55vw] h-[55vw] rounded-full bg-radial from-purple-100/30 to-transparent blur-3xl" />
      </div>

      {isInView && isWideScreen && (
        <HangingProfileCard className="absolute right-12 top-[130px] z-50 hidden xl:flex" />
      )}

      {/* ── Curved Loop Heading (full-bleed) ──────────────────────────────── */}
      <div style={{ width: '100vw', marginLeft: 'calc(-50vw + 50%)', position: 'relative', zIndex: 10 }}>
        <CurvedLoop 
          marqueeText="Engineering with Precision. Designing for Human Emotion."
          speed={2}
          curveAmount={220}
          direction="left"
          interactive={true}
          className="curved-heading"
        />
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-10 w-full flex flex-col items-center justify-center gap-20 flex-1 pt-4 pb-16">

        {/* ── Content Grid Below ────────────────────────────────────────────── */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-12 items-center">

        {/* ── Left: Story ──────────────────────────────────────────────────── */}
        <div className="lg:col-span-6 flex flex-col items-start text-left">
          <span className="text-xs font-bold uppercase tracking-widest text-electric-blue font-mono mb-4 inline-block">
            {/* // WHO I AM */}
          </span>

          <div
            className="mb-5 flex items-center gap-3 text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl"
            style={{
              fontFamily: 'var(--font-barlow-condensed), sans-serif',
              fontWeight: 800,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: '#94a3b8',
            }}
          >
            <span className="inline-block w-8 h-px bg-slate-400 flex-shrink-0" />
            <div className="h-[45px] sm:h-[60px] md:h-[80px] lg:h-[100px] xl:h-[110px] w-max max-w-full flex items-center overflow-hidden">
              <TextType
                text={["About Me", "Who I Am", "My Story"]}
                typingSpeed={80}
                deletingSpeed={45}
                pauseDuration={2200}
                showCursor={true}
                cursorCharacter="|"
                loop={true}
                startOnVisible={true}
                cursorClassName="text-slate-400"
              />
            </div>
            <span className="inline-block w-8 h-px bg-slate-400 flex-shrink-0" />
          </div>

          <div className="w-full max-w-[400px] h-[540px] mx-auto lg:mx-0 mb-8 xl:hidden relative">
            {isInView && !isWideScreen && (
              <HangingProfileCard className="relative mx-auto" />
            )}
          </div>

          <WordReveal 
            text="Hello, I'm Jaison Pradeep. I specialize in building robust, performant full-stack systems and integrating advanced artificial intelligence models into seamless frontend designs."
            className="text-slate-600 text-lg md:text-xl lg:text-2xl leading-relaxed mb-6 font-sans"
          />

          <WordReveal 
            text="My engineering philosophy centers around absolute smooth execution, clean type-safety, and interactive motion language. I believe web systems should not just serve data, but narrate stories through fluidity, depth, and micro-interactions."
            className="text-slate-600 text-lg md:text-xl lg:text-2xl leading-relaxed mb-4 font-sans"
          />
        </div>

        {/* ── Right: Low-contrast stats cards with hover motion and glow ───── */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6 w-full mt-10 lg:mt-0 xl:mt-64">
          {[
            {
              large: "2+",
              label: "Years of Learning",
              delay: 0.1,
            },
            {
              large: "15+",
              label: "Projects Completed",
              delay: 0.2,
            },
            {
              large: "MERN",
              label: "Stack Expert",
              delay: 0.3,
            },
            {
              large: "Python",
              label: "Developer",
              delay: 0.4,
            },
          ].map((w) => (
            <motion.div
              key={w.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: w.delay }}
              whileHover={{ 
                y: -6,
                scale: 1.015,
                transition: { type: "spring", stiffness: 400, damping: 20 }
              }}
              className="bg-slate-100/40 border border-slate-200/50 p-4 rounded-xl flex flex-col justify-center min-h-[90px] sm:min-h-[110px] shadow-sm hover:shadow-[0_12px_24px_rgba(6,182,212,0.06)] hover:border-cyan-300/60 hover:bg-white transition-all duration-300 group relative overflow-hidden"
            >
              {/* Soft light cyan radial glow on hover inside the card */}
              <div className="absolute inset-0 bg-radial from-cyan-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              
              <span className="font-playfair italic text-slate-800 text-xl sm:text-2xl font-medium tracking-tight mb-0.5 block select-none group-hover:text-cyan-600 transition-colors duration-300 origin-left">
                {w.large}
              </span>
              <span className="font-sans text-[9px] sm:text-[10px] md:text-[11px] font-medium tracking-wide text-slate-500 group-hover:text-slate-700 transition-colors duration-300 leading-tight">
                {w.label}
              </span>
            </motion.div>
          ))}
        </div>
        </div>
      </div>
      {/* ── Tech Stack ScrollVelocity Strip ──────────────────────────────── */}
      <div
        style={{
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          position: 'relative',
          zIndex: 10,
          borderTop: '1px solid rgba(148,163,184,0.2)',
          marginTop: 'auto',
          paddingTop: '3.5rem',
          paddingBottom: '0',
        }}
      >
        <ScrollVelocity
          texts={[
            <span key="tech" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5em' }}>
              {[
                { label: 'FULL STACK',   color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'MERN STACK',   color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'REACT',        color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'NEXT.JS',      color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'NODE.JS',      color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'EXPRESS',      color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'TYPESCRIPT',   color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'JAVASCRIPT',   color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'PYTHON',       color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'JAVA',         color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'MYSQL',        color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'MONGODB',      color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'POSTGRESQL',   color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'PRISMA',       color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'FIREBASE',     color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
                { label: 'REST APIs',    color: '#0f172a' },
                { label: '•',            color: '#0f172a' },
              ].map((item, i) => (
                <span key={i} style={{ color: item.color, flexShrink: 0 }}>{item.label}</span>
              ))}
            </span>
          ]}
          velocity={60}
          className="about-velocity-text"
          parallaxStyle={{ overflow: 'hidden' }}
          scrollerStyle={{
            fontFamily: 'var(--font-barlow-condensed), sans-serif',
            fontWeight: 900,
            fontSize: '5rem',
            letterSpacing: '0.04em',
            lineHeight: 1.1,
            gap: '0',
          }}
        />
      </div>
      </motion.div>
    </section>
  );
}
