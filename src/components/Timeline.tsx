"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Briefcase, Calendar, GraduationCap, MapPin, Presentation } from "lucide-react";

interface Milestone {
  period: string;
  title: string;
  organization: string;
  location: string;
  detail: string;
  kind: "education" | "presentation";
}

interface Internship {
  title: string;
  organization: string;
  location: string;
  details?: string[];
  current?: boolean;
}

const MILESTONES: Milestone[] = [
  {
    period: "2018",
    title: "Secondary School Leaving Certificate (SSLC)",
    organization: "Prema Matriculation Higher Secondary School",
    location: "Tiruppur",
    detail: "Completed secondary school education.",
    kind: "education",
  },
  {
    period: "2020",
    title: "Higher Secondary Certificate (HSC)",
    organization: "Prema Matriculation Higher Secondary School",
    location: "Tiruppur",
    detail: "Completed higher secondary education.",
    kind: "education",
  },
  {
    period: "2020–2023",
    title: "Bachelor of Computer Applications (BCA)",
    organization: "Bishop Heber College",
    location: "Tiruchirappalli",
    detail: "Completed undergraduate studies in computer applications.",
    kind: "education",
  },
  {
    period: "2024–2026",
    title: "Master of Computer Applications (MCA)",
    organization: "Bishop Heber College",
    location: "Tiruchirappalli",
    detail: "Completed postgraduate studies in computer applications.",
    kind: "education",
  },
  {
    period: "2026",
    title: "Research Paper Presentation",
    organization: "ICAISDT 2026 · Bishop Heber College",
    location: "Tiruchirappalli",
    detail:
      "Presented “A Crowdsourcing and AI-Driven Framework for the Hyper-Local Disaster Response and Community Resilience.”",
    kind: "presentation",
  },
];

const INTERNSHIPS: Internship[] = [
  {
    title: "MERN Stack Developer Intern",
    organization: "Gateway Software Solutions",
    location: "Chennai",
    details: [
      "Built full-stack applications using MongoDB, Express.js, React.js, and Node.js.",
      "Developed responsive interfaces and REST APIs with CRUD functionality.",
      "Worked with Git/GitHub, API integration, and authentication.",
    ],
  },
  {
    title: "AI/ML & Data Science Intern",
    organization: "Novitech Software Solutions",
    location: "Coimbatore",
    details: [
      "Performed data preprocessing and exploratory analysis with Python, NumPy, Pandas, and Matplotlib.",
      "Applied supervised learning and model evaluation techniques with Scikit-learn.",
    ],
  },
  {
    title: "Intern",
    organization: "Easy2work India",
    location: "Adyar, Chennai",
    current: true,
  },
];

export default function Timeline() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 70%", "end 30%"],
  });
  const timelineProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="relative w-full overflow-hidden bg-pearl py-20 md:py-28"
    >
      <div className="container relative z-10 mx-auto flex w-full flex-col items-center px-6 md:px-12">
        <header className="mb-14 max-w-3xl text-center md:mb-16">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.4 }}
            className="mb-4 inline-block font-mono text-sm font-bold uppercase tracking-[0.24em] text-electric-blue md:text-base"
          >
            Education & Experience
          </motion.span>
          <motion.h2
            id="timeline-heading"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mb-5 flex flex-wrap items-baseline justify-center gap-x-3 tracking-tight"
          >
            <span className="font-rye text-5xl font-normal uppercase text-slate-900 md:text-7xl">
              My
            </span>
            <span className="bg-gradient-to-r from-electric-blue via-purple-accent to-pink-accent bg-clip-text font-rye text-5xl font-normal text-transparent md:text-7xl">
              Journey
            </span>
          </motion.h2>
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mb-5 h-px w-24 origin-center bg-gradient-to-r from-transparent via-electric-blue to-transparent"
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="text-base leading-relaxed text-slate-500 md:text-lg"
          >
            Academic milestones, research, and hands-on experience that shaped my path in technology.
          </motion.p>
        </header>

        <div ref={timelineRef} className="relative w-full max-w-4xl">
          <div aria-hidden="true" className="absolute bottom-5 left-[17px] top-5 w-px bg-slate-200 md:left-[19px]">
            <motion.div
              initial={{ opacity: 0.45 }}
              animate={
                prefersReducedMotion
                  ? { opacity: 0.7 }
                  : { opacity: [0.35, 0.95, 0.35] }
              }
              transition={{
                duration: 1.8,
                repeat: prefersReducedMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              style={{ scaleY: timelineProgress, transformOrigin: "top" }}
              className="timeline-progress-glow absolute inset-y-0 -left-[3px] w-[7px] rounded-full bg-gradient-to-b from-electric-blue via-purple-accent to-pink-accent"
            />
            <motion.div
              style={{ scaleY: timelineProgress, transformOrigin: "top" }}
              className="absolute inset-0 bg-gradient-to-b from-electric-blue via-purple-accent to-pink-accent"
            />
          </div>

          <ol className="m-0 list-none p-0">
            {MILESTONES.map((item, index) => {
              const Icon = item.kind === "presentation" ? Presentation : GraduationCap;

              return (
                <li
                  key={item.title}
                  className="relative mb-5 pl-12 last:mb-0 md:pl-16"
                >
                  <div
                    className="absolute left-0 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-electric-blue shadow-sm md:h-10 md:w-10"
                  >
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0, scale: 0.75 }}
                      whileInView={{
                        opacity: [0.15, 0.65, 0.15],
                        scale: [0.8, 1.35, 0.8],
                      }}
                      viewport={{ once: false, amount: 0.2 }}
                      transition={{
                        duration: 1.8,
                        repeat: prefersReducedMotion ? 0 : Infinity,
                        ease: "easeInOut",
                        delay: index * 0.12,
                      }}
                      className="pointer-events-none absolute -inset-1 -z-10 rounded-full bg-electric-blue/40 blur-md"
                    />
                    <Icon className="h-4 w-4 md:h-[18px] md:w-[18px]" aria-hidden="true" />
                  </div>

                  <motion.article
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.2, margin: "-40px" }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    whileHover={{ y: -3 }}
                    className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm transition-shadow duration-300 hover:shadow-md md:p-6"
                  >
                    <motion.div
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.25, margin: "-40px" }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-x-5 top-0 h-0.5 origin-left bg-gradient-to-r from-electric-blue via-purple-accent to-pink-accent md:inset-x-6"
                    />
                    <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-electric-blue/10 text-electric-blue"
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <h3
                          className="font-heading text-2xl font-bold leading-snug text-slate-900 md:text-3xl"
                        >
                          {item.title}
                        </h3>
                      </div>
                      <span
                        className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-display text-lg font-bold tracking-wide text-slate-600 md:text-xl"
                      >
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        {item.period}
                      </span>
                    </div>
                    <p
                      className="text-base font-semibold text-slate-600 md:text-lg"
                    >
                      {item.organization}
                    </p>
                    <p
                      className="my-2 flex items-center gap-1.5 text-sm text-slate-400"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.location}
                    </p>
                    <p
                      className="text-base leading-relaxed text-slate-500 md:text-lg"
                    >
                      {item.detail}
                    </p>
                  </motion.article>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-16 w-full max-w-4xl md:mt-20">
          <div className="mb-7 flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-electric-blue" aria-hidden="true" />
            <motion.h3
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4 }}
              className="font-heading text-3xl font-bold text-slate-900 md:text-4xl"
            >
              Internships
            </motion.h3>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {INTERNSHIPS.map((internship, index) => (
              <motion.article
                key={internship.title}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.2, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm transition-shadow duration-300 hover:shadow-md md:p-6"
              >
                <span className="mb-2 block font-mono text-xs font-bold uppercase tracking-widest text-electric-blue md:text-sm">
                  {internship.current ? "Currently Working" : "Internship"}
                </span>
                <h4 className="font-heading text-2xl font-bold text-slate-900 md:text-3xl">{internship.title}</h4>
                <p className="mt-1 text-base font-semibold text-slate-600 md:text-lg">{internship.organization}</p>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-400">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {internship.location}
                </p>
                {internship.details && internship.details.length > 0 && (
                  <ul className="mt-4 space-y-2 text-base leading-relaxed text-slate-500 md:text-lg">
                    {internship.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric-blue/70" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
