import { PracticeCards } from "@/components/practice-cards";
import { practices } from "@/lib/practices";

export function ServicesSection() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative isolate overflow-hidden bg-ink-950 px-5 pt-16 pb-24 font-display sm:px-6 sm:pt-20 sm:pb-28 md:pb-40 lg:px-8 lg:pt-24"
    >
      {/* Ambient light + the dotted grid from the site's hero. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 right-[-15%] size-[720px] rounded-full bg-[radial-gradient(circle,rgba(210,52,52,0.16),transparent_65%)] blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.055)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_45%_at_50%_0%,#000,transparent)]" />
      </div>

      <div className="mx-auto max-w-[1400px]">
        <div className="grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10">
          <div>
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="draw-line h-px w-10 shrink-0 bg-ember-600 sm:w-12"
              />
              <p className="reveal font-mono text-[11px] tracking-[0.32em] text-white/55 uppercase sm:text-[12px]">
                What we build
              </p>
            </div>

            <h2
              id="services-heading"
              className="reveal mt-7 text-[clamp(40px,5.6vw,88px)] leading-[1.04] font-bold tracking-[-0.04em] text-balance text-bone sm:mt-8"
              style={{ animationDelay: "60ms" }}
            >
              Four practices.{" "}
              <span className="mt-[0.06em] block font-serif-accent text-[1.04em] leading-[1.08] font-normal tracking-[-0.015em] italic">
                <span className="text-ember">One studio.</span>
              </span>
            </h2>
          </div>

          <div
            className="reveal hidden flex-col items-start gap-3 pb-1 lg:flex lg:items-end"
            style={{ animationDelay: "140ms" }}
          >
            <p className="font-mono text-[11px] tracking-[0.28em] text-white/55 uppercase">01 — 04</p>
            <p className="text-right text-[13px] leading-[1.6] font-medium text-white/55">
              Hover a practice to open it.
            </p>
          </div>
        </div>

        <PracticeCards practices={practices} />
      </div>
    </section>
  );
}
