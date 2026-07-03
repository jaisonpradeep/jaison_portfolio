"use client";

import Image, { type StaticImageData } from "next/image";
import {
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./DualModeReveal.module.css";

type ImageSource = string | StaticImageData;

interface DualModeRevealProps {
  baseImage: ImageSource;
  revealImage: ImageSource;
  baseLabel: string;
  revealLabel: string;
  baseAlt?: string;
  revealAlt?: string;
  className?: string;
}

interface RevealStyle extends CSSProperties {
  "--reveal-x": string;
  "--reveal-y": string;
  "--reveal-radius": string;
}

const GLITCH_MS = 500;
const POSITION_EASE = 0.16;
const RADIUS_EASE = 0.13;

export default function DualModeReveal({
  baseImage,
  revealImage,
  baseLabel,
  revealLabel,
  baseAlt = "Professional portrait",
  revealAlt = "Creative portrait",
  className,
}: DualModeRevealProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const glitchTimerRef = useRef<number | null>(null);
  const isActiveRef = useRef(false);
  const isInteractiveRef = useRef(false);
  const prefersReducedMotionRef = useRef(false);
  const targetRef = useRef({ x: 0, y: 0, radius: 0 });
  const currentRef = useRef({ x: 0, y: 0, radius: 0 });
  const [phase, setPhase] = useState<"idle" | "glitch" | "reveal">("idle");
  const [isInteractive, setIsInteractive] = useState(false);

  const getRevealRadius = useCallback(() => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return 360;

    return Math.min(Math.max(Math.max(rect.width, rect.height) * 0.46, 280), 620);
  }, []);

  const setTargetFromClientPoint = useCallback((clientX: number, clientY: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;

    targetRef.current.x = clientX - rect.left;
    targetRef.current.y = clientY - rect.top;
  }, []);

  const stopGlitchTimer = useCallback(() => {
    if (glitchTimerRef.current === null) return;

    window.clearTimeout(glitchTimerRef.current);
    glitchTimerRef.current = null;
  }, []);

  const closeReveal = useCallback(() => {
    isActiveRef.current = false;
    targetRef.current.radius = 0;
    stopGlitchTimer();
    setPhase("idle");
  }, [stopGlitchTimer]);

  const openReveal = useCallback(() => {
    isActiveRef.current = true;
    targetRef.current.radius = 0;

    if (prefersReducedMotionRef.current) {
      targetRef.current.radius = getRevealRadius();
      setPhase("reveal");
      return;
    }

    setPhase("glitch");
    stopGlitchTimer();

    glitchTimerRef.current = window.setTimeout(() => {
      glitchTimerRef.current = null;
      if (!isActiveRef.current) return;

      targetRef.current.radius = getRevealRadius();
      setPhase("reveal");
    }, GLITCH_MS);
  }, [getRevealRadius, stopGlitchTimer]);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touchQuery = window.matchMedia("(hover: none), (pointer: coarse)");

    const syncMediaState = () => {
      prefersReducedMotionRef.current = reducedQuery.matches;
      isInteractiveRef.current = !touchQuery.matches && navigator.maxTouchPoints === 0;
      setIsInteractive(isInteractiveRef.current);

      if (!isInteractiveRef.current) closeReveal();
    };

    const id = window.setTimeout(syncMediaState, 0);
    reducedQuery.addEventListener("change", syncMediaState);
    touchQuery.addEventListener("change", syncMediaState);

    return () => {
      window.clearTimeout(id);
      reducedQuery.removeEventListener("change", syncMediaState);
      touchQuery.removeEventListener("change", syncMediaState);
    };
  }, [closeReveal]);

  useEffect(() => {
    const animate = () => {
      const frame = frameRef.current;

      if (frame && isInteractiveRef.current) {
        const current = currentRef.current;
        const target = targetRef.current;
        const positionEase = prefersReducedMotionRef.current ? 1 : POSITION_EASE;
        const radiusEase = prefersReducedMotionRef.current ? 1 : RADIUS_EASE;

        current.x += (target.x - current.x) * positionEase;
        current.y += (target.y - current.y) * positionEase;
        current.radius += (target.radius - current.radius) * radiusEase;

        frame.style.setProperty("--reveal-x", `${current.x.toFixed(2)}px`);
        frame.style.setProperty("--reveal-y", `${current.y.toFixed(2)}px`);
        frame.style.setProperty("--reveal-radius", `${current.radius.toFixed(2)}px`);
      }

      rafRef.current = window.requestAnimationFrame(animate);
    };

    rafRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      stopGlitchTimer();
    };
  }, [stopGlitchTimer]);

  const handlePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (!isInteractiveRef.current || event.pointerType === "touch") return;

    setTargetFromClientPoint(event.clientX, event.clientY);
    currentRef.current.x = targetRef.current.x;
    currentRef.current.y = targetRef.current.y;
    currentRef.current.radius = 0;
    openReveal();
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isInteractiveRef.current || event.pointerType === "touch") return;
    setTargetFromClientPoint(event.clientX, event.clientY);
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (!isInteractiveRef.current || event.currentTarget !== event.target) return;

    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;

    targetRef.current.x = rect.width / 2;
    targetRef.current.y = rect.height / 2;
    currentRef.current.x = targetRef.current.x;
    currentRef.current.y = targetRef.current.y;
    currentRef.current.radius = 0;
    openReveal();
  };

  return (
    <div
      ref={frameRef}
      className={`${styles.frame}${className ? ` ${className}` : ""}`}
      data-phase={phase}
      data-interactive={isInteractive ? "true" : "false"}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={closeReveal}
      onFocus={handleFocus}
      onBlur={closeReveal}
      tabIndex={isInteractive ? 0 : -1}
      role="img"
      aria-label={`${baseAlt}. Focus or hover to reveal ${revealAlt}.`}
      style={
        {
          "--reveal-x": "50%",
          "--reveal-y": "50%",
          "--reveal-radius": "0px",
        } as RevealStyle
      }
    >
      <Image
        src={baseImage}
        alt={baseAlt}
        fill
        priority
        sizes="100vw"
        className={`${styles.image} ${styles.base}`}
      />
      <Image
        src={revealImage}
        alt={revealAlt}
        fill
        priority
        sizes="100vw"
        className={`${styles.image} ${styles.reveal}`}
        aria-hidden={!isInteractive}
      />

      {/* Chromatic glitch layers are separate compositor-friendly image copies. */}
      <Image
        src={baseImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className={`${styles.image} ${styles.rgb} ${styles.red}`}
        aria-hidden="true"
      />
      <Image
        src={baseImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className={`${styles.image} ${styles.rgb} ${styles.cyan}`}
        aria-hidden="true"
      />

      <span className={styles.noise} aria-hidden="true" />
      <span className={styles.scanline} aria-hidden="true" />
      <span className={styles.vignette} aria-hidden="true" />
      <span className={styles.label} aria-hidden="true">
        <span className={styles.labelTrack}>
          <span>{baseLabel}</span>
          <span>{revealLabel}</span>
        </span>
      </span>
    </div>
  );
}
