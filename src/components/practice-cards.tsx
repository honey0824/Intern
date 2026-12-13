"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Plus } from "@/components/icons";
import { cn } from "@/lib/cn";
import { contactHref, type Practice } from "@/lib/practices";

/** How much wider the selected card gets on desktop. */
const ACTIVE_GROW = 4.4;
/** Small pause before a hover expands a card, so sweeping across the row feels calm. */
const HOVER_INTENT_MS = 90;

type PracticeCardsProps = {
  practices: readonly Practice[];
};

export function PracticeCards({ practices }: PracticeCardsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const hoverTimer = useRef<number | null>(null);

  const clearHoverTimer = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  useEffect(() => clearHoverTimer, []);

  const preview = (index: number) => {
    clearHoverTimer();
    hoverTimer.current = window.setTimeout(
      () => setActiveIndex(index),
      HOVER_INTENT_MS,
    );
  };

  // A click always wins over a hover that is still waiting to fire.
  const activate = (index: number) => {
    clearHoverTimer();
    setActiveIndex(index);
  };

  return (
    <div
      className="reveal mt-12 sm:mt-14 lg:mt-20"
      style={{ animationDelay: "160ms" }}
    >
      <div className="flex flex-col gap-3 lg:h-[clamp(540px,42vw,620px)] lg:flex-row">
        {practices.map((practice, index) => (
          <PracticeCard
            key={practice.id}
            practice={practice}
            isActive={index === activeIndex}
            isOpen={index === openIndex}
            onActivate={() => activate(index)}
            onPreview={() => preview(index)}
            onPreviewEnd={clearHoverTimer}
            onToggle={() =>
              setOpenIndex((current) => (current === index ? null : index))
            }
          />
        ))}
      </div>
    </div>
  );
}

type PracticeCardProps = {
  practice: Practice;
  isActive: boolean;
  isOpen: boolean;
  onActivate: () => void;
  onPreview: () => void;
  onPreviewEnd: () => void;
  onToggle: () => void;
};

function PracticeCard({
  practice,
  isActive,
  isOpen,
  onActivate,
  onPreview,
  onPreviewEnd,
  onToggle,
}: PracticeCardProps) {
  const baseId = `practice-${practice.id}`;
  const panelId = `${baseId}-panel`;
  const mobilePanelId = `${baseId}-panel-mobile`;

  const panelRef = useRef<HTMLDivElement>(null);
  const focusPanelOnActivate = useRef(false);

  // Keyboard users get moved into the panel they just revealed, since the
  // rail that opened it leaves the tab order.
  useEffect(() => {
    if (isActive && focusPanelOnActivate.current) {
      focusPanelOnActivate.current = false;
      panelRef.current?.focus({ preventScroll: true });
    }
  }, [isActive]);

  return (
    <article
      aria-label={`${practice.word}: ${practice.discipline}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onPreview();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") onPreviewEnd();
      }}
      style={{ "--grow": isActive ? ACTIVE_GROW : 1 } as CSSProperties}
      className={cn(
        "group relative overflow-hidden rounded-[24px] outline-none ring-1 transition-[flex-grow,background-color,box-shadow] duration-700 ease-out-expo sm:rounded-[28px]",
        "lg:min-w-0 lg:basis-0 lg:[flex-grow:var(--grow)]",
        isOpen ? "bg-ink-850 ring-white/15" : "bg-white/[0.02] ring-white/10",
        isActive
          ? "lg:bg-ink-850 lg:ring-white/15 lg:shadow-[0_36px_100px_-60px_rgba(210,52,52,0.8)]"
          : "lg:bg-white/[0.02] lg:ring-white/10 lg:hover:bg-white/[0.04]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-1/3 -right-1/4 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(210,52,52,0.28),transparent_65%)] transition-opacity duration-700",
          isOpen ? "opacity-100" : "opacity-0",
          isActive ? "lg:opacity-100" : "lg:opacity-0",
        )}
      />

      {/* Desktop: collapsed rail that expands the card. */}
      <button
        type="button"
        aria-expanded={isActive}
        aria-controls={panelId}
        inert={isActive}
        onClick={() => {
          focusPanelOnActivate.current = true;
          onActivate();
        }}
        className={cn(
          "absolute inset-0 hidden cursor-pointer touch-manipulation flex-col items-center justify-between py-8 outline-none transition-opacity duration-300",
          "focus-visible:ring-2 focus-visible:ring-ember-600 focus-visible:ring-inset lg:flex",
          isActive && "pointer-events-none opacity-0",
        )}
      >
        <span className="font-mono text-[12px] tracking-[0.2em] text-white/55">
          {practice.ord}
        </span>
        <span className="label-vertical text-[clamp(44px,4.4vw,68px)] leading-none font-bold tracking-[-0.03em] whitespace-nowrap text-white/40 transition-colors duration-500 group-hover:text-white/75">
          {practice.word}
        </span>
        <span className="size-1.5 rounded-full bg-white/25 transition-colors duration-500 group-hover:bg-ember-600" />
      </button>

      {/* Desktop: expanded detail. */}
      <div
        ref={panelRef}
        id={panelId}
        role="group"
        aria-label={`${practice.word}: ${practice.discipline}`}
        aria-hidden={!isActive}
        inert={!isActive}
        tabIndex={-1}
        className={cn(
          "absolute inset-y-0 left-0 hidden w-[clamp(500px,52vw,760px)] flex-col justify-between p-7 outline-none transition-all duration-500 ease-out-expo lg:flex xl:p-10",
          isActive
            ? "translate-y-0 opacity-100 delay-150"
            : "pointer-events-none translate-y-3 opacity-0",
        )}
      >
        <p className="flex items-center gap-4 font-mono text-[10.5px] leading-[1.7] tracking-[0.2em] text-white/60 uppercase xl:text-[12px] xl:tracking-[0.24em]">
          <span className="text-ember-400">{practice.ord}</span>
          <span aria-hidden="true" className="h-px w-8 shrink-0 bg-white/20" />
          <span className="min-w-0">{practice.discipline}</span>
        </p>

        <div>
          <p className="text-ember pb-[0.08em] text-[clamp(64px,8.4vw,136px)] leading-[0.9] font-bold tracking-[-0.055em]">
            {practice.word}
          </p>
          <h3 className="mt-6 text-[clamp(24px,2.4vw,38px)] leading-[1.1] font-bold tracking-[-0.03em] text-white">
            {practice.headline}
          </h3>
          <p className="mt-4 max-w-[500px] text-[15px] leading-[1.6] font-medium text-white/55 xl:text-[17px]">
            {practice.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <Capabilities items={practice.capabilities} />
          <Actions practice={practice} />
        </div>
      </div>

      {/* Phone and tablet: stacked accordion. */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={mobilePanelId}
          className="flex w-full cursor-pointer touch-manipulation items-center justify-between gap-3 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ember-600 focus-visible:ring-inset sm:p-6"
        >
          <span className="flex min-w-0 items-baseline gap-3 sm:gap-4">
            <span className="font-mono text-[11px] tracking-[0.2em] text-ember-400 sm:text-[12px]">
              {practice.ord}
            </span>
            <span
              className={cn(
                "text-[clamp(30px,8vw,44px)] leading-none font-bold tracking-[-0.04em] whitespace-nowrap transition-colors duration-500",
                isOpen ? "text-ember" : "text-white/70",
              )}
            >
              {practice.word}
            </span>
            <span className="sr-only">: {practice.discipline}</span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-full ring-1 transition-all duration-500",
              isOpen
                ? "rotate-45 bg-ember-600 text-white ring-ember-600"
                : "text-white ring-white/15",
            )}
          >
            <Plus className="size-4" />
          </span>
        </button>

        <div
          id={mobilePanelId}
          inert={!isOpen}
          className={cn(
            "grid transition-[grid-template-rows] duration-500 ease-out-expo",
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div className="overflow-hidden">
            <div
              className={cn(
                "px-5 pb-6 transition-opacity duration-500 sm:px-6 sm:pb-7",
                isOpen ? "opacity-100" : "opacity-0",
              )}
            >
              <p className="font-mono text-[10.5px] tracking-[0.22em] text-white/60 uppercase">
                {practice.discipline}
              </p>
              <h3 className="mt-3 text-[22px] leading-[1.15] font-bold tracking-[-0.025em] text-white sm:text-[24px]">
                {practice.headline}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] font-medium text-white/55">
                {practice.summary}
              </p>
              <div className="mt-5">
                <Capabilities items={practice.capabilities} compact />
              </div>
              <div className="mt-6">
                <Actions practice={practice} compact />
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Capabilities({
  items,
  compact = false,
}: {
  items: readonly string[];
  compact?: boolean;
}) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "rounded-full bg-white/[0.05] font-medium text-white/75 ring-1 ring-white/10",
            compact
              ? "px-3 py-1.5 text-[12px]"
              : "px-3.5 py-1.5 text-[13px]",
          )}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function Actions({
  practice,
  compact = false,
}: {
  practice: Practice;
  compact?: boolean;
}) {
  const text = compact ? "text-[14px]" : "text-[15px]";
  const circle = compact ? "size-7" : "size-8";

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a
        href={practice.href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          text,
          "py-0.5 font-bold text-white/60 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/50",
        )}
      >
        Learn more
        <span className="sr-only"> about {practice.discipline}</span>
      </a>
      <a
        href={contactHref}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "group/link inline-flex items-center gap-2 py-0.5 font-bold text-white",
          text,
        )}
      >
        Start a project
        <span
          className={cn(
            circle,
            "grid place-items-center rounded-full bg-ember-600 text-white transition-transform duration-500 ease-out-expo group-hover/link:-rotate-45",
          )}
        >
          <ArrowRight className={compact ? "size-3.5" : "size-4"} />
        </span>
      </a>
    </div>
  );
}
