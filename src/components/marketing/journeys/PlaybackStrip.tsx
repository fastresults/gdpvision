import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, RotateCcw, Square } from "lucide-react";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface PlaybackStripProps {
  playing: boolean;
  reduced: boolean;
  first: boolean;
  last: boolean;
  progress: string;
  onPrevious: () => void;
  onNext: () => void;
  onReplay: () => void;
  onToggle: () => void;
  narrated?: boolean;
  narrationLabel?: string;
  onBeginNarration?: () => void;
  onStopNarration?: () => void;
}

/** One shared playback vocabulary for national routes and Chamber examples. */
export function PlaybackStrip(props: PlaybackStripProps) {
  const [hasPlayedOnce, setHasPlayedOnce] = useState(props.playing);
  useEffect(() => {
    if (props.playing) setHasPlayedOnce(true);
  }, [props.playing]);

  const PlayIcon = (iconProps: { className?: string; "aria-hidden"?: "true" | boolean }) => (
    <VideoPlayIcon pulsing={!hasPlayedOnce} {...iconProps} />
  );

  const controls = [
    { label: "Previous step", Icon: ChevronLeft, action: props.onPrevious, disabled: props.first },
    {
      label: props.playing ? "Pause" : "Play",
      Icon: props.playing ? Pause : PlayIcon,
      action: props.onToggle,
      disabled: props.reduced && !props.narrated,
      media: true,
      playing: props.playing,
    },
    { label: "Next step", Icon: ChevronRight, action: props.onNext, disabled: props.last },
    { label: "Replay example", Icon: RotateCcw, action: props.onReplay, disabled: false, media: true },
  ];
  return (
    <TooltipProvider delayDuration={200}>
      <div className="prs-playback-strip flex flex-wrap items-center gap-2" aria-label="Example playback">
        {props.onBeginNarration && !props.narrated && (
          <button
            type="button"
            className="btn-tour mr-1.5 h-10 shrink-0 gap-2 px-4 text-[12.5px]"
            onClick={props.onBeginNarration}
          >
            <VideoPlayIcon className="h-4 w-4" pulsing={!hasPlayedOnce} />
            Begin the tour
          </button>
        )}
        {props.narrated && props.onStopNarration && (
          <button
            type="button"
            className="btn-secondary mr-1.5 h-9 shrink-0 gap-1.5 px-3 text-[12px]"
            onClick={props.onStopNarration}
          >
            <Square className="h-3 w-3" aria-hidden="true" />
            Stop
          </button>
        )}
        {controls.map(({ label, Icon, action, disabled, media, playing }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={media ? "btn-ghost prs-media-btn h-11 w-11 shrink-0 p-0" : "btn-ghost h-11 w-11 shrink-0 p-0"}
                data-playing={playing ? true : undefined}
                aria-label={label}
                disabled={disabled}
                onClick={action}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
        <span className="ml-2 text-[12px] tabular-nums text-ink-500">{props.progress}</span>
        {props.narrated && props.narrationLabel && (
          <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.14em] text-gold-500">
            {props.narrationLabel}
          </span>
        )}
      </div>
    </TooltipProvider>
  );
}
