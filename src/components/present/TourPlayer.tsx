import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { closeTourStage, openTourStage } from "./tour-stage";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { TOUR_ENDED_EVENT } from "./BackToTopButton";
import {
  ExternalLink,
  Maximize2,
  Minimize2,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { getCatalogEntry, type TourChapter } from "@/lib/present-tours";
import { OwnershipNotice } from "@/components/legal/OwnershipNotice";
import { getEnabledPresentTours } from "@/lib/present-tours/tours.functions";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { usePresentationPhone } from "./usePresentationPhone";
import { PhoneSheet } from "./PhoneSheet";

interface Props {
  cardKey: string;
  livePath: string;
  title: string;
  accentVar?: string;
  wide?: boolean;
  onWide?: () => void;
  onNarrow?: () => void;
  onPlaybackChange?: (playing: boolean) => void;
}

export interface TourPlayerHandle {
  playFromStart: () => void;
  pause: () => void;
}

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export const TourPlayer = forwardRef<TourPlayerHandle, Props>(function TourPlayer(
  {
    cardKey,
    livePath,
    title,
    accentVar,
    wide,
    onWide,
    onNarrow,
    onPlaybackChange,
  },
  ref,
) {
  const fetchTours = useServerFn(getEnabledPresentTours);
  const { data: toursMap, refetch: refetchTours } = useQuery({
    queryKey: ["present", "enabled-tours"],
    queryFn: () => fetchTours(),
    staleTime: 60_000,
  });

  const [isSignedIn, setIsSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setIsSignedIn(Boolean(data.session));
    });
    return () => {
      active = false;
    };
  }, []);

  const catalog = getCatalogEntry(cardKey);
  const record = toursMap?.[cardKey];
  const script = record?.script?.steps?.length ? record.script : catalog?.defaultScript;

  const fallbackChapters: TourChapter[] = useMemo(() => {
    if (!script) return [];
    return [
      { title: "Overview", startSec: 0, press: "Start walkthrough", result: script.hook },
      ...script.steps.map((s, idx) => ({
        title: s.title,
        startSec: (idx + 1) * 20,
        press: s.press,
        result: s.result,
      })),
      {
        title: "Outcome",
        startSec: (script.steps.length + 1) * 20,
        press: "Review result",
        result: script.outcome,
      },
    ];
  }, [script]);

  const chapters = record?.chapters?.length ? record.chapters : fallbackChapters;
  const videoUrl = record?.video_url ?? null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const collapseTimerRef = useRef<number | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const restingHeightRef = useRef(0);
  const stageId = useId();
  const playbackRequestRef = useRef(0);
  const onNarrowRef = useRef(onNarrow);
  onNarrowRef.current = onNarrow;
  const [playing, setPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(record?.duration_sec ?? 0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const isMobile = usePresentationPhone();

  // Expanded = a fixed window over the page. The slot keeps the player's place in the
  // section so nothing around it moves, and the stage restores the viewer's position.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || wide || typeof ResizeObserver === "undefined") return;
    const remember = () => { restingHeightRef.current = container.getBoundingClientRect().height; };
    remember();
    const observer = new ResizeObserver(remember);
    observer.observe(container);
    return () => observer.disconnect();
  }, [wide]);

  useLayoutEffect(() => {
    if (!wide) return;
    const slot = slotRef.current;
    const container = containerRef.current;
    if (slot && restingHeightRef.current) slot.style.height = `${restingHeightRef.current}px`;
    for (let el = slot?.parentElement; el; el = el.parentElement) {
      if (el.classList.contains("prs-rise")) el.setAttribute("data-rise-done", "");
    }
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const previousFocus = document.activeElement;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    openTourStage(stageId, () => {
      videoRef.current?.pause();
      onNarrowRef.current?.();
    });
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    container?.focus({ preventScroll: true });
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !container || container.querySelector("dialog[open]")) return;
      const buttons = Array.from(container.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input"))
        .filter((element) => element.getClientRects().length > 0);
      const first = buttons[0];
      const last = buttons.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    container?.addEventListener("keydown", trapFocus);
    return () => {
      if (slot) slot.style.height = "";
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
      container?.removeEventListener("keydown", trapFocus);
      playbackRequestRef.current += 1;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
      closeTourStage(stageId);
    };
  }, [wide, stageId]);

  const currentChapterIdx = useMemo(() => {
    if (!videoUrl) return activeIdx;
    let idx = 0;
    for (let i = 0; i < chapters.length; i++) {
      if (currentTime >= (chapters[i]?.startSec ?? 0) - 0.25) idx = i;
    }
    return idx;
  }, [videoUrl, activeIdx, chapters, currentTime]);

  const activeChapter = chapters[currentChapterIdx];

  useEffect(() => {
    return () => {
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!wide) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        // The open tour owns Escape; sections underneath must not also react to it.
        e.stopPropagation();
        const v = videoRef.current;
        if (v && !v.paused) v.pause();
        onNarrow?.();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [wide, onNarrow]);

  function handleVideoPlay() {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setPlaying(true);
    setHasPlayedOnce(true);
    onPlaybackChange?.(true);
  }

  function handleVideoPause(e: React.SyntheticEvent<HTMLVideoElement>) {
    setPlaying(false);
    if (e.currentTarget.seeking) return;
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      collapseTimerRef.current = null;
      const v = videoRef.current;
      if (!v || (v.paused && !v.seeking)) {
        onPlaybackChange?.(false);
      }
    }, 300);
  }

  function handleVideoEnded() {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setPlaying(false);
    onPlaybackChange?.(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(TOUR_ENDED_EVENT));
    }
  }

  type PlaybackIntent =
    | { type: "play" | "restart"; unmute?: boolean }
    | { type: "jump"; index: number };

  const playWithLatestRecord = useCallback(async (intent: PlaybackIntent) => {
    const applyIntent = (v: HTMLVideoElement, availableChapters: TourChapter[]) => {
      if (intent.type === "restart") {
        setActiveIdx(0);
        v.currentTime = 0;
        setCurrentTime(0);
        if (intent.unmute) {
          v.muted = false;
          setMuted(false);
        }
      } else if (intent.type === "jump") {
        const target = availableChapters[intent.index];
        setActiveIdx(intent.index);
        if (target) {
          v.currentTime = target.startSec;
          setCurrentTime(target.startSec);
        }
      }
    };

    // Start inside the original click gesture so a network refresh cannot cost autoplay permission.
    const request = ++playbackRequestRef.current;
    const initialVideo = videoRef.current;
    if (initialVideo) {
      applyIntent(initialVideo, chapters);
      await initialVideo.play().catch(() => undefined);
      if (request !== playbackRequestRef.current) return;
    }

    let latestRecord = record;
    try {
      const refreshed = await refetchTours();
      latestRecord = refreshed.data?.[cardKey] ?? record;
    } catch {
      // A transient refresh failure must not disable the already-loaded tour.
    }
    if (request !== playbackRequestRef.current) return;

    const v = videoRef.current;
    if (!v) {
      if (intent.type === "restart") setActiveIdx(0);
      if (intent.type === "jump") setActiveIdx(intent.index);
      return;
    }

    let sourceChanged = false;
    if (latestRecord?.video_url) {
      const nextUrl = new URL(latestRecord.video_url, window.location.origin).href;
      if (v.src !== nextUrl) {
        v.src = nextUrl;
        v.load();
        sourceChanged = true;
      }
      const nextPoster = latestRecord.poster_url
        ? new URL(latestRecord.poster_url, window.location.origin).href
        : "";
      if (v.poster !== nextPoster) v.poster = nextPoster;
      if (latestRecord.duration_sec) setDuration(latestRecord.duration_sec);
    }

    const latestChapters = latestRecord?.chapters?.length ? latestRecord.chapters : chapters;
    if (sourceChanged || intent.type !== "play") applyIntent(v, latestChapters);
    if (sourceChanged || v.paused) {
      const desiredMuted = v.muted;
      void v.play().catch(async () => {
        if (request !== playbackRequestRef.current) return;
        // Some browsers treat a post-request source swap as a new autoplay attempt.
        v.muted = true;
        try {
          await v.play().catch(() => undefined);
        } finally {
          v.muted = desiredMuted;
        }
      });
    }
  }, [cardKey, record, chapters, refetchTours]);

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void playWithLatestRecord({ type: "play" });
    } else {
      playbackRequestRef.current += 1;
      v.pause();
    }
  }

  function replay() {
    void playWithLatestRecord({ type: "restart" });
  }

  useImperativeHandle(
    ref,
    () => ({
      playFromStart() {
        onWide?.();
        void playWithLatestRecord({ type: "restart", unmute: true });
      },
      pause() {
        playbackRequestRef.current += 1;
        videoRef.current?.pause();
      },
    }),
    [onWide, playWithLatestRecord],
  );

  function jumpTo(idx: number) {
    setChaptersOpen(false);
    void playWithLatestRecord({ type: "jump", index: idx });
  }

  const accentStyle = accentVar ? { borderColor: `var(${accentVar})` } : undefined;

  return (
    <div ref={slotRef} className="prs-tour-slot w-full min-w-0">
    {wide && (
      <div
        className="prs-tour-backdrop"
        aria-hidden
        onClick={() => { videoRef.current?.pause(); onNarrow?.(); }}
      />
    )}
    <div
      ref={containerRef}
      data-tour-player={cardKey}
      data-expanded={Boolean(wide)}
      tabIndex={-1}
      role={wide ? "dialog" : undefined}
      aria-modal={wide ? true : undefined}
      aria-label={wide ? title : undefined}
      className={cn(
        "prs-tour w-full min-w-0 overflow-hidden rounded-sm border border-line-200 bg-paper-0 transition-all duration-300 motion-reduce:transition-none",
        wide && "shadow-2xl ring-1 ring-ink-950/15",
      )}
    >
      <div className="prs-tour-header flex flex-wrap items-center justify-between gap-2 border-b border-line-200 bg-paper-50 px-4 py-2.5">
        <div className="min-w-0">
          <span className="prs-tour-title font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
            {videoUrl ? "Guided tour" : "Interactive walkthrough"} · {title}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={replay} className="btn-ghost prs-media-btn px-2 py-1 text-xs" aria-label="Replay tour">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
          {onWide && onNarrow && (
            <button
              type="button"
              onClick={() => {
                if (wide) { videoRef.current?.pause(); onNarrow(); }
                else onWide();
              }}
              className="btn-ghost prs-media-btn px-2 py-1 text-xs"
              aria-label={wide ? "Standard width" : "Expand viewer"}
            >
              {wide ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          )}
          {isSignedIn && (
            <a
              href={livePath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost px-2 py-1 text-xs"
            >
              <span>Open live</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      <div
        className={cn(
          "prs-tour-grid grid min-w-0 grid-cols-1",
          wide
            ? "grid-cols-1"
            : "lg:grid-cols-[minmax(0,1fr)_280px]",
        )}
      >
        <div
          className={cn(
            "min-w-0 bg-paper-100/40",
            !wide && "border-b border-line-200 lg:border-b-0 lg:border-r",
          )}
        >
          {videoUrl ? (
            <div
              className={cn(
                "prs-tour-video relative aspect-video w-full bg-ink-950",
                wide && "max-h-[82dvh]",
              )}
            >
              <video
                ref={videoRef}
                src={videoUrl}
                preload="none"
                poster={record?.poster_url ?? undefined}
                muted={muted}
                playsInline
                onClick={togglePlay}
                onPlay={handleVideoPlay}
                onPause={handleVideoPause}
                onEnded={handleVideoEnded}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || duration)}
                className="h-full w-full cursor-pointer object-contain"
              />
              <div className="prs-tour-controls absolute inset-x-0 bottom-0 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 bg-ink-950/80 px-3 py-2 text-paper-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="btn-ghost prs-media-btn rounded px-2 py-1 text-xs hover:bg-paper-0/10"
                    data-playing={playing}
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <VideoPlayIcon className="h-4 w-4" pulsing={!hasPlayedOnce} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="btn-ghost rounded px-2 py-1 text-xs hover:bg-paper-0/10"
                    aria-label={muted ? "Unmute" : "Mute"}
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                  <span className="font-mono text-[11px] tabular-nums">
                    {formatSec(currentTime)} / {formatSec(duration)}
                  </span>
                </div>
                {activeChapter && (
                  <span className="truncate text-xs opacity-90">{activeChapter.title}</span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex min-h-[320px] flex-col justify-between p-6 lg:min-h-[400px]">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
                  Step {currentChapterIdx + 1} of {Math.max(1, chapters.length)}
                </div>
                <h3 className="mt-2 font-display text-2xl leading-snug text-ink-950">
                  {activeChapter?.title ?? title}
                </h3>
                {activeChapter && (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-sm border border-line-200 bg-paper-0 p-4" style={accentStyle}>
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                        You'll press
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-ink-950">{activeChapter.press}</p>
                    </div>
                    <div className="rounded-sm border border-line-200 bg-paper-0 p-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
                        You'll get
                      </div>
                      <p className="mt-1.5 text-sm text-ink-700">{activeChapter.result}</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-line-200 pt-4">
                <button
                  type="button"
                  disabled={currentChapterIdx <= 0}
                  onClick={() => jumpTo(Math.max(0, currentChapterIdx - 1))}
                  className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentChapterIdx >= chapters.length - 1}
                  onClick={() => jumpTo(Math.min(chapters.length - 1, currentChapterIdx + 1))}
                  className="btn-primary px-3 py-1.5 text-xs disabled:opacity-40"
                >
                  Next step
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          className={cn(
            "hidden max-h-[420px] flex-col overflow-y-auto bg-paper-0 p-3",
            !wide && "lg:flex",
          )}
        >
          <div className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
            Chapters
          </div>
          <ol className="space-y-1">
            {chapters.map((ch, idx) => {
              const isActive = idx === currentChapterIdx;
              return (
                <li key={`${ch.title}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => jumpTo(idx)}
                    className={cn(
                      "w-full rounded-sm border px-3 py-2 text-left transition-colors",
                      isActive
                        ? "border-ink-950 bg-paper-100 text-ink-950"
                        : "border-transparent hover:bg-paper-50 text-ink-700",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{ch.title}</span>
                      {videoUrl && (
                        <span className="font-mono text-[10px] tabular-nums text-ink-500">
                          {formatSec(ch.startSec)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-ink-500">{ch.press}</p>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <div className="prs-tour-chapter-toggle border-t border-line-200 p-3 lg:hidden">
        <button type="button" className="btn-secondary w-full justify-between gap-3 text-left" onClick={() => setChaptersOpen(true)} aria-label="Open tour chapters">
          <span>Chapters</span><span className="min-w-0 truncate text-sm text-ink-600">{activeChapter?.title}</span>
        </button>
      </div>
      <PhoneSheet open={chaptersOpen} onClose={() => setChaptersOpen(false)} title="Tour chapters">
        <ol className="space-y-2">
          {chapters.map((chapter, idx) => <li key={`${chapter.title}-${idx}`}>
            <button type="button" className="btn-secondary w-full flex-col items-start gap-1 text-left" aria-current={idx === currentChapterIdx ? "step" : undefined} onClick={() => jumpTo(idx)}>
              <span className="flex w-full items-start justify-between gap-3"><span>{chapter.title}</span><span className="shrink-0 font-mono text-sm">{formatSec(chapter.startSec)}</span></span>
              <span className="text-sm text-ink-600">{chapter.press}</span>
            </button>
          </li>)}
        </ol>
      </PhoneSheet>
      <OwnershipNotice variant="tour" />
    </div>
    </div>
  );
});