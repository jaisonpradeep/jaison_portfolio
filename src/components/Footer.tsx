"use client";

import React from "react";
import { useLenis } from "./SmoothScrollProvider";
import Magnetic from "./Magnetic";
import { ArrowUp } from "lucide-react";

export default function Footer() {
  const { scrollTo } = useLenis();

  return (
    <footer className="relative w-full bg-white py-12 border-t border-slate-200/50 z-10">
      <div className="container relative mx-auto flex flex-col items-center gap-4 px-6 md:px-12">
        
        {/* Logo / Details */}
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-800 tracking-tight">
            JAISON PRADEEP <span className="text-electric-blue font-mono font-bold">•</span> PORTFOLIO
          </p>
          <p className="text-xs text-slate-400 mt-1.5 font-medium">
            &copy; {new Date().getFullYear()} Jaison Pradeep. All rights reserved.
          </p>
        </div>

        {/* Magnetic Back to Top Trigger */}
        <div className="md:absolute md:right-12">
          <Magnetic strength={0.3} range={45}>
            <button
              onClick={() => scrollTo("#home")}
              className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:border-slate-800 hover:text-slate-800 transition-colors focus:outline-none shadow-sm"
              aria-label="Scroll back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </Magnetic>
        </div>

      </div>
    </footer>
  );
}
