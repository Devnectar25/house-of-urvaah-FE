import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, RefreshCw, Scissors, Feather, Video, Ruler } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { getSupabaseMediaUrl } from '../lib/supabase';

const DISTINCTIVE_STANDARDS = [
  {
    icon: Sparkles,
    title: 'Indian touch, trendy cut',
    desc: "Every piece blends an Indian detail, like embroidery, potli trim, zari or a gharara, with a silhouette you'd actually wear today.",
  },
  {
    icon: RefreshCw,
    title: 'Made to be worn more than once',
    desc: 'One co-ord set, many outfits. Wear it together for the full look, or break it up: the top with jeans or a saree, the bottom with a plain tee or a shirt. Pack less, wear more.',
  },
  {
    icon: Scissors,
    title: 'Details that make it fit and feel right',
    desc: 'Our co-ord sets and kurti dresses are lined, with adjustable tie-backs or lace-ups and side zips where the design needs them.',
  },
  {
    icon: Feather,
    title: 'Fabrics chosen for how they wear',
    desc: 'Floral embroidered crepe with sequin details, double-lined and fused for structure and a rich finish. It drapes well, holds its shape and never looks cheap.',
  },
  {
    icon: Video,
    title: 'True to fabric',
    desc: 'Every product page has an unfiltered video, so what arrives matches what you saw.',
  },
  {
    icon: Ruler,
    title: 'Fit that listens',
    desc: "Sizes from XS or S to L, with custom sizing on selected pieces. Message us your measurements and we'll help you choose.",
  },
];

export const AboutUs = () => {
  // Ensure page scrolls to top on navigation mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="w-full max-w-full min-h-screen bg-white text-brand-dark font-serif pt-28 sm:pt-32 md:pt-36 pb-0 overflow-x-hidden select-none">
      <SEOHead
        title="About Us | House of Urvaah — Contemporary Women's Fashion"
        description="Learn about House of Urvaah: our passion for refined editorial fashion, timeless craftsmanship, and our mission to empower women with elevated wardrobes."
        keywords="About House of Urvaah, luxury fashion brand, contemporary tailoring, sustainable fashion house, brand story"
        ogImage="/assets/Images/Corset01.png"
      />
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 mb-4 md:mb-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center flex flex-col items-center"
        >
          {/* Page Title Heading */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-normal tracking-wider uppercase text-brand-dark mb-4">
            ABOUT HOUSE OF URVAAH
          </h1>

          {/* Divider Line */}
          <div className="w-16 h-[1px] bg-neutral-900/30 mb-4" />

          {/* Subtitle / Tagline */}
          <p className="max-w-2xl text-sm sm:text-base md:text-lg font-serif leading-relaxed text-neutral-700 tracking-wide font-light text-center">
            Thoughtfully designed for every girl who loves to dress up.
          </p>
        </motion.div>
      </section>

      {/* 2. TWO-COLUMN EDITORIAL STORY & MISSION BLOCK */}
      <section className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 mb-6 md:mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Official Narrative (Our Story & Our Mission) */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center space-y-7 lg:pr-4 order-2 lg:order-1"
          >
            {/* OUR STORY */}
            <div>
              <span className="text-[10px] sm:text-xs font-serif tracking-[0.3em] uppercase text-neutral-500 mb-2 block">
                ABOUT US
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-serif font-normal leading-[1.2] tracking-[0.1em] text-brand-dark mb-4">
                OUR STORY
              </h2>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light mb-4">
                House of Urvaah is a women&apos;s clothing brand with an Indian soul and a trendy, bold cut. Our heart is the co-ord set: two pieces, one effortless outfit, made for holidays, weekends away and every plan that deserves a little more effort.
              </p>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light mb-4">
                We make the clothes in between: a co-ord set that goes from beach brunch to dinner, a top you can pair with jeans or a saree, a bottom that works with three different tops.
              </p>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light mb-4">
                House of Urvaah is made for girls who love to dress up, whether that&apos;s for a vacation, a night out, the office, college or an occasion.
              </p>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light">
                Every piece starts with a thoughtful detail: floral embroidery, sequin accents, a clean fit. Every co-ord set is double-lined with fusing, so it holds its shape and feels as premium as it looks. Because trendy and Indian were never meant to be a choice.
              </p>
            </div>

            <div className="w-full h-[1px] bg-neutral-200" />

            {/* MADE TO BE WORN / MORE THAN ONCE */}
            <div>
              <span className="text-[10px] sm:text-xs font-serif tracking-[0.3em] uppercase text-neutral-500 mb-2 block">
                MADE TO BE WORN
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-serif font-normal leading-[1.2] tracking-[0.1em] text-brand-dark mb-4">
                MORE THAN ONCE
              </h2>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light">
                One co-ord set, many outfits. Wear it together for the full look, or break it up: the top with jeans or a saree, the bottom with a plain tee or a shirt. Pack less, wear more.
              </p>
            </div>

            <div className="w-full h-[1px] bg-neutral-200" />

            {/* FABRICS CHOSEN / FOR HOW THEY WEAR */}
            <div>
              <span className="text-[10px] sm:text-xs font-serif tracking-[0.3em] uppercase text-neutral-500 mb-2 block">
                FABRICS CHOSEN
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-serif font-normal leading-[1.2] tracking-[0.1em] text-brand-dark mb-4">
                FOR HOW THEY WEAR
              </h2>
              <p className="text-sm sm:text-base font-serif text-neutral-700 leading-relaxed font-light">
                Floral embroidered crepe with sequin details, double-lined and fused for structure and a rich finish. It drapes well, holds its shape and never looks cheap.
              </p>
            </div>
          </motion.div>

          {/* Right: Full-length Portrait Fashion Shot */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative w-fit max-w-full mx-auto overflow-hidden border border-neutral-200/80 rounded-xs group shadow-lg order-1 lg:order-2"
          >
            {/* Founder Portrait */}
            <img
              src="/assets/Founder%20Image.png"
              alt="House of Urvaah Founder Portrait"
              className="block w-auto max-w-full max-h-[480px] sm:max-h-[520px] lg:max-h-[560px] h-auto filter brightness-[0.97] transition-all duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/5 pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* 3. DISTINCTIVE STANDARDS GRID */}
      <section className="w-full bg-brand-sand py-8 md:py-12 border-t border-neutral-200/80 mb-0 overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16">
          <div className="text-center mb-10 md:mb-12">
            <span className="text-[10px] sm:text-xs font-serif tracking-[0.3em] uppercase text-neutral-500 mb-2 block">
              OUR PROMISE
            </span>
            <h2 className="section-heading font-serif tracking-[0.1em] text-brand-dark">
              OUR DISTINCTIVE STANDARDS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {DISTINCTIVE_STANDARDS.map((standard, index) => {
              const IconComponent = standard.icon;
              return (
                <motion.div
                  key={standard.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="flex flex-col items-center text-center p-6 sm:p-8 bg-white border border-neutral-200/80 rounded-xs shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-full bg-surface-bisque flex items-center justify-center mb-4 text-neutral-900 border border-neutral-300/60 shrink-0">
                    <IconComponent className="w-5 h-5 stroke-[1.5]" />
                  </div>
                  <h3 className="text-sm sm:text-base font-serif tracking-[0.1em] uppercase font-medium text-brand-dark mb-2.5">
                    {standard.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-serif text-neutral-600 leading-relaxed font-light">
                    {standard.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutUs;
