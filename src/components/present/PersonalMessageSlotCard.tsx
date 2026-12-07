import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, Pause, Sparkles, Square, Trash2, Upload, User } from "lucide-react";
import { toast } from "sonner";
import { VideoPlayIcon } from "@/components/media/VideoPlayIcon";
import {
  clearBriefingMessage,
  enhanceBriefingTranscript,
  saveBriefingMessageText,
  uploadAndTranscribeBriefingAudio,
  uploadBriefingPhoto,
  type BriefingMessageSlot,
} from "@/lib/briefing-messages/messages.functions";
import type { ProposalSlot } from "@/lib/briefing-links/rules";

type Props = {
  proposalSlot: ProposalSlot;
  slot: BriefingMessageSlot;
  heading: string;
  placeholderName: string;
  placeholderRole: string;
  isAdmin: boolean;
  onUpdated: (next: BriefingMessageSlot) => void;
};

export function PersonalMessageSlotCard({
  proposalSlot,
  slot,
  heading,
  placeholderName,
  placeholderRole,
  isAdmin,
  onUpdated,
}: Props) {
  const uploadPhotoFn = useServerFn(uploadBriefingPhoto);
  const uploadAudioFn = useServerFn(uploadAndTranscribeBriefingAudio);
  const saveTextFn = useServerFn(saveBriefingMessageText);
  const enhanceFn = useServerFn(enhanceBriefingTranscript);
  const clearFn = useServerFn(clearBriefingMessage);

  const [displayName, setDisplayName] = useState(slot.displayName);
  const [roleTitle, setRoleTitle] = useState(slot.roleTitle);
  const [transcript, setTranscript] = useState(slot.transcriptFinal);
  const [instruction, setInstruction] = useState("");
  const [aiPreview, setAiPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);

  useEffect(() => {
    setDisplayName(slot.displayName);
    setRoleTitle(slot.roleTitle);
    setTranscript(slot.transcriptFinal);
  }, [slot.displayName, slot.roleTitle, slot.transcriptFinal]);

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setRecordSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  async function handlePhotoPick(file: File | undefined) {
    if (!file) return;
    setBusy("photo");
    try {
      const fd = new FormData();
      fd.append("proposalSlot", String(proposalSlot));
      fd.append("slot", slot.slot);
      fd.append("file", file);
      const updated = await uploadPhotoFn({ data: fd });
      onUpdated(updated);
      toast.success("Photo updated");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not upload photo");
    } finally {
      setBusy(null);
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "audio/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mime });
        const ext = mime.includes("mp4") ? "m4a" : "webm";
        const file = new File([blob], `${slot.slot}.${ext}`, { type: mime });
        setBusy("transcribe");
        try {
          const fd = new FormData();
          fd.append("proposalSlot", String(proposalSlot));
          fd.append("slot", slot.slot);
          fd.append("file", file);
          const updated = await uploadAudioFn({ data: fd });
          onUpdated(updated);
          setAiPreview(null);
          toast.success("Recording saved and transcribed");
        } catch (err: any) {
          toast.error(err?.message ?? "Could not transcribe recording");
        } finally {
          setBusy(null);
        }
      };
      recorderRef.current = rec;
      setRecordSec(0);
      rec.start();
      setRecording(true);
    } catch {
      toast.error("Microphone access is required to record");
    }
  }

  function stopRecording() {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
  }

  async function handleSaveText() {
    setBusy("save");
    try {
      const updated = await saveTextFn({
        data: { proposalSlot, slot: slot.slot, displayName, roleTitle, transcriptFinal: transcript },
      });
      onUpdated(updated);
      toast.success("Message saved");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save message");
    } finally {
      setBusy(null);
    }
  }

  async function handleEnhance() {
    if (!transcript.trim()) {
      toast.error("Record or enter a transcript first");
      return;
    }
    setBusy("enhance");
    try {
      const res = await enhanceFn({ data: { text: transcript, instruction } });
      setAiPreview(res.enhanced);
    } catch (err: any) {
      toast.error(err?.message ?? "Could not enhance transcript");
    } finally {
      setBusy(null);
    }
  }

  async function handleAcceptPreview() {
    if (!aiPreview) return;
    setTranscript(aiPreview);
    setAiPreview(null);
    setBusy("save");
    try {
      const updated = await saveTextFn({
        data: { proposalSlot, slot: slot.slot, displayName, roleTitle, transcriptFinal: aiPreview },
      });
      onUpdated(updated);
      toast.success("Polished message saved");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not save polished message");
    } finally {
      setBusy(null);
    }
  }

  async function handleClear() {
    setBusy("clear");
    try {
      const updated = await clearFn({ data: { proposalSlot, slot: slot.slot } });
      onUpdated(updated);
      setAiPreview(null);
      toast.success("Message cleared");
    } catch (err: any) {
      toast.error(err?.message ?? "Could not clear message");
    } finally {
      setBusy(null);
    }
  }

  function togglePlay() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
    } else {
      setHasPlayedOnce(true);
      void el.play();
    }
  }

  const mm = String(Math.floor(recordSec / 60)).padStart(2, "0");
  const ss = String(recordSec % 60).padStart(2, "0");

  return (
    <>
      {/* Photo column */}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="relative mx-auto aspect-[4/5] w-36 overflow-hidden border border-line-200 bg-paper-100 md:w-full">
          {slot.photoUrl ? (
            <img
              src={slot.photoUrl}
              alt={displayName || heading}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-ink-300">
              <User className="h-10 w-10" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">No photo</span>
            </div>
          )}
        </div>

        {isAdmin ? (
          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => void handlePhotoPick(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={busy !== null}
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary inline-flex w-full items-center justify-center gap-2 px-3 py-1.5 text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              {busy === "photo" ? "Uploading..." : slot.photoUrl ? "Replace photo" : "Add photo"}
            </button>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={placeholderName}
              className="w-full border border-line-200 bg-paper-0 px-2.5 py-1.5 text-xs text-ink-950"
            />
            <input
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder={placeholderRole}
              className="w-full border border-line-200 bg-paper-0 px-2.5 py-1.5 text-xs text-ink-700"
            />
          </div>
        ) : (
          (slot.displayName || slot.roleTitle) && (
            <div>
              {slot.displayName && (
                <div className="font-display text-base text-ink-950">{slot.displayName}</div>
              )}
              {slot.roleTitle && (
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                  {slot.roleTitle}
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* Message + audio + transcript column */}
      <div className="flex flex-col justify-between gap-4 border border-line-200 bg-paper-0 p-5">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-500">
              {heading}
            </span>
            {slot.audioUrl && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="btn-secondary prs-media-btn inline-flex items-center gap-2 px-3 py-1.5 text-xs"
                  data-playing={playing}
                >
                  {playing ? (
                    <Pause className="h-3.5 w-3.5 text-ink-950" />
                  ) : (
                    <VideoPlayIcon pulsing={!hasPlayedOnce} className="h-3.5 w-3.5" />
                  )}
                  {playing ? "Pause message" : "Play message"}
                </button>
                <audio
                  ref={audioRef}
                  src={slot.audioUrl}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => setPlaying(false)}
                  className="hidden"
                />
              </div>
            )}
          </div>

          {!isAdmin ? (
            <p className="text-sm leading-relaxed text-ink-800 whitespace-pre-line">
              {slot.transcriptFinal || "Voice message attached."}
            </p>
          ) : (
            <div className="space-y-3">
              {/* Record / Stop */}
              <div className="flex flex-wrap items-center gap-2">
                {!recording ? (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void startRecording()}
                    className="btn-primary inline-flex items-center gap-2 px-3 py-1.5 text-xs"
                  >
                    <Mic className="h-3.5 w-3.5" />
                    {busy === "transcribe"
                      ? "Transcribing..."
                      : slot.audioUrl
                        ? "Re-record message"
                        : "Record message"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="btn-accent inline-flex items-center gap-2 px-3 py-1.5 text-xs"
                  >
                    <Square className="h-3.5 w-3.5" />
                    Stop ({mm}:{ss})
                  </button>
                )}
                {(slot.audioUrl || slot.transcriptFinal) && (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void handleClear()}
                    className="btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>

              {/* Editable transcript */}
              <textarea
                rows={5}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Record a voice message to auto-transcribe, or type directly..."
                className="w-full border border-line-200 bg-paper-50 p-3 text-sm leading-relaxed text-ink-950"
              />

              {/* AI Enhance controls */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="Optional AI note (e.g. more formal, shorter)"
                  className="flex-1 border border-line-200 bg-paper-0 px-2.5 py-1.5 text-xs text-ink-900"
                />
                <button
                  type="button"
                  disabled={busy !== null || !transcript.trim()}
                  onClick={() => void handleEnhance()}
                  className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {busy === "enhance" ? "Enhancing..." : "Enhance with AI"}
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void handleSaveText()}
                  className="btn-primary px-3 py-1.5 text-xs"
                >
                  {busy === "save" ? "Saving..." : "Save"}
                </button>
              </div>

              {aiPreview && (
                <div className="space-y-2 border border-gold-500/40 bg-paper-50 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-500">
                    AI-polished preview
                  </div>
                  <p className="text-sm leading-relaxed text-ink-900 whitespace-pre-line">
                    {aiPreview}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleAcceptPreview()}
                      className="btn-primary px-3 py-1 text-xs"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => setAiPreview(null)}
                      className="btn-ghost px-3 py-1 text-xs"
                    >
                      Revert
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}