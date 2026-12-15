"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BRAND } from "@/lib/config";

export function Hero({
  image,
  title,
  text,
  href,
  cta,
}: {
  image: string | null;
  title: string;
  text: string;
  href: string;
  cta: string;
}) {
  const reduce = useReducedMotion();
  const ease = [0.22, 1, 0.36, 1] as const;
  const light = !!image;

  return (
    <section className={`relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden ${light ? "bg-ink text-paper" : "bg-sand text-ink"}`}>
      {image && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            initial={reduce ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/25" />
        </>
      )}

      <div className="relative mx-auto w-full max-w-[1600px] px-5 pt-10 md:px-10 md:pt-16">
        <motion.h1
          className="max-w-3xl font-display text-5xl leading-[1.02] md:text-7xl"
          initial={reduce ? false : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease, delay: 0.2 }}
        >
          {title}
        </motion.h1>
        <motion.div
          className="mt-6 max-w-md"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
        >
          <p className="text-base leading-relaxed">{text}</p>
          <Link href={href} className={`mt-7 inline-flex border px-7 py-3.5 text-sm transition-colors duration-200 ${light ? "border-paper bg-paper text-ink hover:bg-transparent hover:text-paper" : "border-ink bg-ink text-paper hover:bg-transparent hover:text-ink"}`}>
            {cta}
          </Link>
        </motion.div>
      </div>

      <div className="relative overflow-hidden px-3 md:px-6" aria-hidden>
        <motion.p
          className="select-none whitespace-nowrap text-center font-display text-[19vw] leading-[0.95] md:text-[15vw]"
          initial={reduce ? false : { y: "100%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.4, ease, delay: 0.1 }}
        >
          {BRAND}
        </motion.p>
      </div>
    </section>
  );
}
