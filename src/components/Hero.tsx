"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import { useLenis } from "./SmoothScrollProvider";
import { Download, Share2, Sparkles, Volume2, VolumeX } from "lucide-react";
import Magnetic from "./Magnetic";

export default function Hero() {
  const { scrollTo } = useLenis();
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isResumeActionPending, setIsResumeActionPending] = useState(false);
  const [resumeActionError, setResumeActionError] = useState("");

  const attemptAutoplay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      await video.play();
      setAutoplayBlocked(false);
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setAutoplayBlocked(true);
        return;
      }

      console.error("Unable to play the hero background video.", error);
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    const syncPlayback = () => {
      if (document.visibilityState === "visible") {
        void attemptAutoplay();
      } else {
        video.pause();
      }
    };

    syncPlayback();
    video.addEventListener("canplay", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      video.removeEventListener("canplay", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [attemptAutoplay]);

  const handleAudioToggle = () => {
    if (videoRef.current) {
      const newMutedState = !videoRef.current.muted;
      videoRef.current.muted = newMutedState;
      setIsMuted(newMutedState);
      if (videoRef.current.paused) {
        void attemptAutoplay();
      }
    }
  };

  const handleMobileResume = async () => {
    setIsResumeActionPending(true);
    setResumeActionError("");

    try {
      const response = await fetch("/resume.pdf");
      if (!response.ok) {
        throw new Error(`Resume request failed with status ${response.status}`);
      }

      const pdf = await response.blob();
      const file = new File([pdf], "Jaison-Pradeep-Resume.pdf", {
        type: "application/pdf",
      });

      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "Jaison Pradeep Resume",
        });
        return;
      }

      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "Jaison Pradeep Resume",
          text: "Download Jaison Pradeep's resume.",
          url: new URL("/resume.pdf", window.location.href).toString(),
        });
        return;
      }

      const downloadUrl = URL.createObjectURL(file);
      const downloadLink = document.createElement("a");
      downloadLink.href = downloadUrl;
      downloadLink.download = file.name;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      downloadLink.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;

      console.error("Unable to download or share the resume.", error);
      setResumeActionError("Unable to prepare the resume. Please try again.");
    } finally {
      setIsResumeActionPending(false);
    }
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const rawTextY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const rawVisualY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const textY = useSpring(rawTextY, { stiffness: 120, damping: 30, mass: 0.5 });
  const visualY = useSpring(rawVisualY, { stiffness: 120, damping: 30, mass: 0.5 });
  const opacity = useSpring(rawOpacity, { stiffness: 120, damping: 32, mass: 0.5 });

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative flex w-full items-center justify-center overflow-hidden bg-black py-8 sm:py-12 md:py-20 lg:py-32"
      style={{
        height: "100dvh",
        minHeight: "100vh",
        transform: "translate3d(0,0,0)",
        willChange: "transform",
        contain: "layout paint",
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ zIndex: 0 }}
      >
        <source src="/images/Runway_timeline_export_a9b85aa3-7390-4018-afb2-1d27e27f965b.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-black/40 z-5" />

      <div className="pointer-events-none container relative z-50 mx-auto flex w-full items-center justify-center px-4 sm:px-6 md:px-12 h-full">
        <motion.div
          style={{ y: textY, opacity }}
          className="flex flex-col items-center text-center max-w-2xl sm:max-w-3xl md:max-w-4xl mt-48 sm:mt-56 md:mt-64 lg:mt-72"
        >
          <motion.h2
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 sm:mb-6 font-mono text-2xl sm:text-4xl md:text-6xl lg:text-8xl font-bold uppercase tracking-widest text-white"
          >
            JAISON PRADEEP
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 sm:mb-5 font-sans text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed text-white/70"
          >
            Full Stack Developer <span className="text-white/30">•</span> AI Engineer{" "}
            <span className="text-white/30">•</span> Building Intelligent Systems with modern
            LLMs, agents, and highly-animated frontends.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
            className="mb-6 sm:mb-8 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-emerald-300/30 bg-black/25 px-4 py-2 text-center font-sans text-xs font-medium leading-relaxed text-white/90 shadow-sm sm:text-sm"
            style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          >
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            <span>Currently Working as an Intern in Easy2work India · Adyar, Chennai</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4"
          >
            <Magnetic strength={0.25} range={50}>
              <button
                onClick={() => scrollTo("#projects")}
                aria-label="View Projects"
                className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-6 sm:px-8 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-white/25"
                style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
              >
                View Works
              </button>
            </Magnetic>

            <Magnetic strength={0.2} range={40}>
              <button
                onClick={() => scrollTo("#contact")}
                aria-label="Get in Touch"
                className="pointer-events-auto rounded-full bg-white/90 px-6 sm:px-8 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-900 transition-colors hover:bg-white"
              >
                Get in Touch
              </button>
            </Magnetic>

            <Magnetic strength={0.2} range={40}>
              <button
                type="button"
                onClick={() => void handleMobileResume()}
                disabled={isResumeActionPending}
                aria-label="Download or share my Resume"
                className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-black/35 disabled:opacity-60 md:hidden"
                style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
              >
                <Download className="h-4 w-4" />
                <Share2 className="h-4 w-4" />
                {isResumeActionPending ? "Preparing Resume" : "Download / Share Resume"}
              </button>
            </Magnetic>

            <Magnetic strength={0.2} range={40}>
              <a
                href="/resume.pdf"
                download="Jaison-Pradeep-Resume.pdf"
                aria-label="Download my Resume"
                className="pointer-events-auto hidden items-center gap-2 rounded-full border border-white/25 bg-black/20 px-6 sm:px-8 py-2.5 sm:py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-black/35 md:flex"
                style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
              >
                <Download className="h-4 w-4" />
                Download my Resume
              </a>
            </Magnetic>
          </motion.div>
          {resumeActionError && (
            <p role="alert" className="pointer-events-auto mt-2 text-center text-xs text-red-200 md:hidden">
              {resumeActionError}
            </p>
          )}

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 sm:mt-8 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 sm:px-4 py-2 shadow-sm"
            style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
          >
            <Sparkles className="h-3 sm:h-3.5 w-3 sm:w-3.5 animate-pulse text-cyan-400" />
            <span className="font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white/90">
              Available for Contracts
            </span>
          </motion.div>
        </motion.div>
      </div>

      <motion.div
        style={{ opacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-widest text-white/50">Scroll Down</span>
        <button
          onClick={() => scrollTo("#gallery")}
          aria-label="Scroll Down"
          className="flex h-10 sm:h-12 w-8 justify-center rounded-full border border-white/30 p-2 transition-colors hover:border-white/70"
        >
          <motion.div
            animate={{ y: [0, 16, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="h-2 w-1 rounded-full bg-white/60"
          />
        </button>
      </motion.div>

      {autoplayBlocked && (
        <button
          type="button"
          onClick={() => void attemptAutoplay()}
          className="absolute right-16 top-4 z-50 rounded-full border border-white/25 bg-black/40 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md sm:right-20 sm:top-6 md:right-24 md:top-8"
        >
          Tap to play video
        </button>
      )}

      <button
        onClick={handleAudioToggle}
        aria-label={isMuted ? "Unmute audio" : "Mute audio"}
        className="absolute top-4 sm:top-6 md:top-8 right-4 sm:right-6 md:right-8 z-50 pointer-events-auto flex items-center justify-center h-9 sm:h-10 w-9 sm:w-10 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 transition-colors"
        style={{ backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)" }}
        title={isMuted ? "Unmute audio" : "Mute audio"}
      >
        {isMuted ? (
          <VolumeX className="h-4 sm:h-5 w-4 sm:w-5 text-white" />
        ) : (
          <Volume2 className="h-4 sm:h-5 w-4 sm:w-5 text-white" />
        )}
      </button>
    </section>
  );
}
