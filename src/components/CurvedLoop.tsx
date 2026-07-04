'use client';

import { useRef, useEffect, useState, useMemo, useId } from 'react';
import gsap from 'gsap';
import './CurvedLoop.css';

interface CurvedLoopProps {
  marqueeText?: string;
  speed?: number;
  className?: string;
  curveAmount?: number;
  direction?: 'left' | 'right';
  interactive?: boolean;
}

const CurvedLoop: React.FC<CurvedLoopProps> = ({
  marqueeText = '',
  speed = 2,
  className,
  curveAmount = 400,
  direction = 'left',
  interactive = true
}) => {
  const text = useMemo(() => {
    const hasTrailing = /\s|\u00A0$/.test(marqueeText);
    return (hasTrailing ? marqueeText.replace(/\s+$/, '') : marqueeText) + '\u00A0';
  }, [marqueeText]);

  const measureRef = useRef<SVGTextElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [spacing, setSpacing] = useState(0);
  const uid = useId();
  const pathId = `curve-${uid}`;
  const pathD = `M-100,50 Q720,${50 + curveAmount} 1540,50`;

  // All animation state lives in refs — zero React re-renders during animation
  const dragRef = useRef(false);
  const lastXRef = useRef(0);
  const dirRef = useRef(direction);
  const velRef = useRef(0);
  const offsetRef = useRef(0);

  const ready = spacing > 0;

  const textLength = spacing;
  const totalText = textLength
    ? Array(Math.ceil(2400 / textLength) + 2)
        .fill(text)
        .join('')
    : text;

  // Measure text width once
  useEffect(() => {
    if (measureRef.current) {
      setSpacing(measureRef.current.getComputedTextLength());
    }
  }, [text, className]);

  // Set initial offset when spacing is known
  useEffect(() => {
    if (!spacing) return;
    const initial = -spacing;
    offsetRef.current = initial;
    if (textPathRef.current) {
      textPathRef.current.setAttribute('startOffset', initial + 'px');
    }
  }, [spacing]);

  // Drive animation via GSAP ticker — same RAF as Lenis, zero jitter, zero setState
  useEffect(() => {
    if (!spacing || !ready) return;

    const tick = () => {
      if (dragRef.current || !textPathRef.current) return;

      const delta = dirRef.current === 'right' ? speed : -speed;
      let newOffset = offsetRef.current + delta;

      if (newOffset <= -spacing) newOffset += spacing;
      if (newOffset > 0) newOffset -= spacing;

      offsetRef.current = newOffset;
      textPathRef.current.setAttribute('startOffset', newOffset + 'px');
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [spacing, speed, ready]);

  // Pointer handlers — pure DOM manipulation, no setState
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    dragRef.current = true;
    lastXRef.current = e.clientX;
    velRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (wrapperRef.current) wrapperRef.current.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || !dragRef.current || !textPathRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    velRef.current = dx;

    let newOffset = offsetRef.current + dx;
    if (newOffset <= -spacing) newOffset += spacing;
    if (newOffset > 0) newOffset -= spacing;

    offsetRef.current = newOffset;
    textPathRef.current.setAttribute('startOffset', newOffset + 'px');
  };

  const endDrag = () => {
    if (!interactive) return;
    dragRef.current = false;
    dirRef.current = velRef.current > 0 ? 'right' : 'left';
    if (wrapperRef.current) wrapperRef.current.style.cursor = 'grab';
  };

  return (
    <div
      ref={wrapperRef}
      className="curved-loop-jacket"
      style={{ visibility: ready ? 'visible' : 'hidden', cursor: interactive ? 'grab' : 'auto' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
    >
      <svg className="curved-loop-svg" viewBox="0 0 1440 300">
        <text ref={measureRef} xmlSpace="preserve" style={{ visibility: 'hidden', opacity: 0, pointerEvents: 'none' }}>
          {text}
        </text>
        <defs>
          <path id={pathId} d={pathD} fill="none" stroke="transparent" />
        </defs>
        {ready && (
          <text fontWeight="bold" xmlSpace="preserve" className={className}>
            <textPath ref={textPathRef} href={`#${pathId}`} startOffset={offsetRef.current + 'px'} xmlSpace="preserve">
              {totalText}
            </textPath>
          </text>
        )}
      </svg>
    </div>
  );
};

export default CurvedLoop;
