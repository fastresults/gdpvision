import { Play, type LucideProps } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VideoPlayIconProps extends LucideProps {
  /** Pulses until the user starts the video for the first time. */
  pulsing?: boolean;
}

export function VideoPlayIcon({ pulsing = true, className, ...props }: VideoPlayIconProps) {
  return (
    <Play
      aria-hidden
      className={cn("play-cta", pulsing && "play-cta-pulse", className)}
      {...props}
    />
  );
}