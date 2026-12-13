import { useCallback, useEffect, useRef, useState } from "react";
import { cdnUrl } from "../utils/cdnUrl";
import "../styles/VideoIntro.css";

const defaultDesktopVideo = cdnUrl("assets/video.mp4");
const defaultMobileVideo = cdnUrl("assets/video-mobile.mp4");

export default function VideoIntro({
  videoSrc = defaultDesktopVideo,
  mobileVideoSrc = defaultMobileVideo,
  posterSrc,
  maxDurationMs = 9000,
  bufferTimeoutMs = 2500,
  onComplete,
}) {
  const videoRef = useRef(null);
  const finishedRef = useRef(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [hasStartedPlaying, setHasStartedPlaying] = useState(false);

  const [activeSrc, setActiveSrc] = useState(() => {
    const chosen =
      typeof window !== "undefined" && window.innerWidth <= 768
        ? mobileVideoSrc
        : videoSrc;
    return cdnUrl(chosen);
  });

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsFadingOut(true);
    if (onComplete) onComplete();

    setTimeout(() => {
      setIsHidden(true);
    }, 600);
  }, [onComplete]);

  // Switch between desktop video.mp4 and mobile video-mobile.mp4 on resize
  useEffect(() => {
    const updateSource = () => {
      const isMobile = window.innerWidth <= 768;
      const chosen = isMobile && mobileVideoSrc ? mobileVideoSrc : videoSrc;
      setActiveSrc(cdnUrl(chosen));
    };

    updateSource();
    window.addEventListener("resize", updateSource);
    return () => window.removeEventListener("resize", updateSource);
  }, [videoSrc, mobileVideoSrc]);

  // Lock background scroll while intro is active & enforce safety + slow-network timeouts
  useEffect(() => {
    if (isHidden) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    // Hard cap for total intro duration
    const fallbackTimer = setTimeout(() => {
      finishIntro();
    }, maxDurationMs);

    // If CDN video hasn't started playing within bufferTimeoutMs, skip smoothly so user isn't stuck
    const bufferWatchdog = setTimeout(() => {
      if (!hasStartedPlaying) {
        finishIntro();
      }
    }, bufferTimeoutMs);

    return () => {
      clearTimeout(fallbackTimer);
      clearTimeout(bufferWatchdog);
      document.body.style.overflow = "";
    };
  }, [isHidden, maxDurationMs, bufferTimeoutMs, hasStartedPlaying, finishIntro]);

  // Attempt autoplay reliably on mount / source change (iOS Safari requires muted attribute)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || isHidden) return;

    videoEl.defaultMuted = true;
    videoEl.muted = true;

    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        finishIntro();
      });
    }
  }, [activeSrc, isHidden, finishIntro]);

  if (isHidden) return null;

  return (
    <div
      className={`video-intro-overlay ${isFadingOut ? "is-fading" : ""}`}
      role="dialog"
      aria-label="eClub Intro Video"
    >
      <video
        ref={videoRef}
        className="video-intro-player"
        src={activeSrc}
        poster={posterSrc ? cdnUrl(posterSrc) : undefined}
        autoPlay
        muted
        playsInline
        preload="metadata"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        onPlaying={() => setHasStartedPlaying(true)}
        onEnded={finishIntro}
        onError={finishIntro}
      />
    </div>
  );
}