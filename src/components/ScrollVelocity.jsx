'use client';

import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import {
  motion,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
} from 'framer-motion';
import { globalLenis } from './SmoothScrollProvider';
import './ScrollVelocity.css';

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    function updateWidth() {
      if (ref.current) {
        setWidth(ref.current.offsetWidth);
      }
    }
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [ref]);

  return width;
}

/**
 * @param {object} props
 * @param {any[]} [props.texts]
 * @param {number} [props.velocity]
 * @param {string} [props.className]
 * @param {number} [props.damping]
 * @param {number} [props.stiffness]
 * @param {number} [props.numCopies]
 * @param {object} [props.velocityMapping]
 * @param {string} [props.parallaxClassName]
 * @param {string} [props.scrollerClassName]
 * @param {object} [props.parallaxStyle]
 * @param {object} [props.scrollerStyle]
 */
export const ScrollVelocity = ({
  texts = [],
  velocity = 100,
  className = '',
  damping = 50,
  stiffness = 400,
  numCopies = 6,
  velocityMapping = { input: [0, 1000], output: [0, 5] },
  parallaxClassName = 'parallax',
  scrollerClassName = 'scroller',
  parallaxStyle,
  scrollerStyle
}) => {
  function VelocityText({
    children,
    baseVelocity = velocity,
    className = '',
    damping,
    stiffness,
    numCopies,
    velocityMapping,
    parallaxClassName,
    scrollerClassName,
    parallaxStyle,
    scrollerStyle
  }) {
    const baseX = useMotionValue(0);
    const rawVelocity = useMotionValue(0);

    const smoothVelocity = useSpring(rawVelocity, {
      damping: damping ?? 50,
      stiffness: stiffness ?? 400,
    });

    const velocityFactor = useTransform(
      smoothVelocity,
      velocityMapping?.input || [0, 1000],
      velocityMapping?.output || [0, 5],
      { clamp: false }
    );

    const copyRef = useRef(null);
    const copyWidth = useElementWidth(copyRef);

    // Track Lenis scroll velocity directly to prevent manual frame-by-frame calculations
    useEffect(() => {
      if (!globalLenis) return;
      
      const handleScroll = () => {
        // Feed Lenis velocity directly to Framer Motion spring
        rawVelocity.set(globalLenis.velocity || 0);
      };
      
      globalLenis.on('scroll', handleScroll);
      return () => {
        if (globalLenis) {
          globalLenis.off('scroll', handleScroll);
        }
      };
    }, [rawVelocity]);

    function wrap(min, max, v) {
      const range = max - min;
      const mod = (((v - min) % range) + range) % range;
      return mod + min;
    }

    const x = useTransform(baseX, v => {
      if (copyWidth === 0) return '0px';
      return `${wrap(-copyWidth, 0, v)}px`;
    });

    const directionFactor = useRef(1);

    useAnimationFrame((t, delta) => {
      let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

      // Dynamically invert/set direction depending on velocity
      const currentFactor = velocityFactor.get();
      if (currentFactor < 0) {
        directionFactor.current = -1;
      } else if (currentFactor > 0) {
        directionFactor.current = 1;
      }

      moveBy += directionFactor.current * moveBy * Math.abs(currentFactor);
      baseX.set(baseX.get() + moveBy);
    });

    const spans = [];
    for (let i = 0; i < numCopies; i++) {
      spans.push(
        <span className={className} key={i} ref={i === 0 ? copyRef : null}>
          {children}&nbsp;
        </span>
      );
    }

    return (
      <div className={parallaxClassName} style={parallaxStyle}>
        <motion.div className={scrollerClassName} style={{ x, ...scrollerStyle }}>
          {spans}
        </motion.div>
      </div>
    );
  }

  return (
    <section>
      {texts.map((text, index) => (
        <VelocityText
          key={index}
          className={className}
          baseVelocity={index % 2 !== 0 ? -velocity : velocity}
          damping={damping}
          stiffness={stiffness}
          numCopies={numCopies}
          velocityMapping={velocityMapping}
          parallaxClassName={parallaxClassName}
          scrollerClassName={scrollerClassName}
          parallaxStyle={parallaxStyle}
          scrollerStyle={scrollerStyle}
        >
          {text}
        </VelocityText>
      ))}
    </section>
  );
};

export default ScrollVelocity;
