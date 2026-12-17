"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type PlayerMovie = {
  id: string;
  title: string;
  poster: string;
  description: string | null;
};

export default function Player({
  movie,
  initialProgress = 0,
}: {
  movie: PlayerMovie;
  initialProgress?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedTime = useRef(0);
  const [playbackUrl, setPlaybackUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [playbackError, setPlaybackError] = useState("");
  const [progressError, setProgressError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const requestPlayback = useCallback(async () => {
    setLoading(true);
    setPlaybackError("");
    setPlaybackUrl("");
    try {
      const response = await fetch(`/api/playback/${movie.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (!response.ok || typeof data.url !== "string") {
        throw new Error(
          typeof data.error === "string" ? data.error : "Video unavailable"
        );
      }
      setPlaybackUrl(data.url);
    } catch (error) {
      setPlaybackError(
        error instanceof Error
          ? error.message
          : "Playback could not be started."
      );
    } finally {
      setLoading(false);
    }
  }, [movie.id]);

  useEffect(() => {
    let active = true;
    fetch(`/api/playback/${movie.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || typeof data.url !== "string") {
          throw new Error(
            typeof data.error === "string" ? data.error : "Video unavailable"
          );
        }
        if (active) setPlaybackUrl(data.url);
      })
      .catch((error: unknown) => {
        if (active) {
          setPlaybackError(
            error instanceof Error
              ? error.message
              : "Playback could not be started."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [movie.id]);

  const saveProgress = useCallback(async () => {
    const video = videoRef.current;
    if (
      !video ||
      video.currentTime < 3 ||
      !Number.isFinite(video.duration) ||
      video.duration <= 0
    ) {
      return;
    }

    try {
      const response = await fetch("/api/watch-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaId: movie.id,
          mediaType: "MOVIE",
          title: movie.title,
          posterPath: movie.poster,
          overview: movie.description,
          progress: video.currentTime / video.duration,
        }),
      });
      if (!response.ok) throw new Error("Could not save playback progress");
      setProgressError("");
    } catch {
      setProgressError("Playback progress could not be saved.");
    }
  }, [movie.description, movie.id, movie.poster, movie.title]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => {
        setPlaybackError("Playback could not be started. Please try again.");
      });
    } else {
      video.pause();
    }
  }

  function seek(value: number) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(value)) return;
    video.currentTime = value;
    setCurrentTime(value);
  }

  function changeVolume(value: number) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(value)) return;
    video.volume = value;
    video.muted = value === 0;
    setVolume(value);
    setMuted(value === 0);
  }

  async function toggleFullscreen() {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (
        typeof (
          videoRef.current as
            | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
            | null
        )?.webkitEnterFullscreen === "function"
      ) {
        (
          videoRef.current as HTMLVideoElement & {
            webkitEnterFullscreen: () => void;
          }
        ).webkitEnterFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      setPlaybackError("Fullscreen is unavailable in this browser.");
    }
  }

  const formatTime = (time: number) => {
    if (!Number.isFinite(time)) return "0:00";
    const total = Math.floor(time);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return hours > 0
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
      : `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex aspect-video min-h-[250px] items-center justify-center bg-[#090909] text-sm text-white/55 sm:min-h-[420px]">
        <span className="flex items-center gap-3">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-red-500" />
          Preparing playback
        </span>
      </div>
    );
  }

  if (playbackError || !playbackUrl) {
    return (
      <div className="flex aspect-video min-h-[250px] flex-col items-center justify-center bg-[#090909] px-6 text-center sm:min-h-[420px]">
        <p className="text-lg font-semibold">Playback unavailable</p>
        <p className="mt-2 max-w-md text-sm leading-6 text-white/55">
          {playbackError || "This title has no confirmed playback source."}
        </p>
        <button
          type="button"
          onClick={() => void requestPlayback()}
          className="mt-5 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="group/player relative aspect-video bg-black"
    >
      <video
        key={playbackUrl}
        ref={videoRef}
        src={playbackUrl}
        playsInline
        preload="metadata"
        className="h-full w-full object-contain"
        onLoadedMetadata={(event) => {
          const video = event.currentTarget;
          setDuration(video.duration);
          const fraction = Math.min(1, Math.max(0, initialProgress));
          if (fraction > 0 && fraction < 1) {
            video.currentTime = video.duration * fraction;
            setCurrentTime(video.currentTime);
          }
        }}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          setCurrentTime(video.currentTime);
          if (video.currentTime - lastSavedTime.current >= 15) {
            lastSavedTime.current = video.currentTime;
            void saveProgress();
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => {
          setIsPlaying(false);
          void saveProgress();
        }}
        onEnded={() => {
          setIsPlaying(false);
          void saveProgress();
        }}
        onError={() => {
          setPlaybackError(
            "This video could not be played in this browser or is temporarily unavailable."
          );
        }}
      />

      {!isPlaying && (
        <button
          type="button"
          onClick={togglePlayback}
          className="absolute inset-0 grid place-items-center bg-black/15 transition hover:bg-black/25"
          aria-label="Play video"
        >
          <span className="grid h-16 w-16 place-items-center rounded-full border border-white/25 bg-white/15 pl-1 text-2xl text-white shadow-2xl backdrop-blur-md transition hover:scale-105 sm:h-20 sm:w-20">
            ▶
          </span>
        </button>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-3 pb-3 pt-10 opacity-100 transition sm:px-5 sm:pb-4 sm:pt-14">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={1}
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => seek(Number(event.target.value))}
          className="h-1 w-full cursor-pointer accent-red-500"
          aria-label="Seek video"
        />
        <div className="mt-2 flex items-center gap-2 text-xs text-white/80 sm:gap-4 sm:text-sm">
          <button
            type="button"
            onClick={togglePlayback}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white transition hover:bg-white/10"
            aria-label={isPlaying ? "Pause video" : "Play video"}
          >
            {isPlaying ? "Ⅱ" : "▶"}
          </button>
          <span className="min-w-[74px] tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <button
            type="button"
            onClick={() => {
              const nextMuted = !muted;
              if (videoRef.current) {
                videoRef.current.muted = nextMuted;
                if (!nextMuted && videoRef.current.volume === 0) {
                  videoRef.current.volume = 0.8;
                  setVolume(0.8);
                }
              }
              setMuted(nextMuted);
            }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition hover:bg-white/10"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? "×" : "◖"}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(event) => changeVolume(Number(event.target.value))}
            className="hidden w-20 cursor-pointer accent-white sm:block"
            aria-label="Volume"
          />
          <label className="ml-auto flex items-center gap-2 text-white/60">
            <span className="sr-only">Playback speed</span>
            <select
              value={playbackRate}
              onChange={(event) => {
                const rate = Number(event.target.value);
                if (!videoRef.current || !Number.isFinite(rate)) return;
                videoRef.current.playbackRate = rate;
                setPlaybackRate(rate);
              }}
              className="rounded-md border border-white/10 bg-black/70 px-2 py-1 text-xs text-white"
              aria-label="Playback speed"
            >
              {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                <option key={rate} value={rate}>{rate}×</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-base transition hover:bg-white/10"
            aria-label="Toggle fullscreen"
          >
            ⛶
          </button>
        </div>
        {progressError && (
          <p role="status" className="mt-1 text-right text-[11px] text-amber-200/80">
            {progressError}
          </p>
        )}
      </div>
    </div>
  );
}
