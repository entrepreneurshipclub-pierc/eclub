import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
import {
  QrCode,
  Camera,
  CameraOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  SwitchCamera,
  ImageUp,
} from "lucide-react";
import { attendanceApi } from "../services/api";

export default function QrScanner({
  mode = "EVENT",
  selectedEventId = null,
  onSuccess,
}) {
  const [status, setStatus] = useState({ type: "", message: "" });
  const [cameraPhase, setCameraPhase] = useState("idle");
  const [facingMode, setFacingMode] = useState("environment");
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const scannerRef = useRef(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const phaseRef = useRef("idle");
  const isProcessingRef = useRef(false);
  const mountedRef = useRef(true);

  const containerId = "eclub-qr-reader";

  const updatePhase = (next) => {
    phaseRef.current = next;
    if (mountedRef.current) {
      setCameraPhase(next);
    }
  };

  useEffect(() => {
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (mountedRef.current && Array.isArray(devices) && devices.length > 1) {
          setHasMultipleCameras(true);
        }
      })
      .catch(() => {});
  }, []);

  const forceStopAndClean = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;

    if (instance) {
      try {
        const state = instance.getState?.();
        if (
          state === Html5QrcodeScannerState.SCANNING ||
          state === Html5QrcodeScannerState.PAUSED
        ) {
          await instance.stop();
        }
      } catch {
        // Ignore stop race errors
      }

      try {
        instance.clear();
      } catch {
        // Ignore clear errors
      }
    }

    if (containerRef.current) {
      const videos = containerRef.current.querySelectorAll("video");
      videos.forEach((video) => {
        try {
          const stream = video.srcObject;
          if (stream && typeof stream.getTracks === "function") {
            stream.getTracks().forEach((track) => track.stop());
          }
          video.srcObject = null;
        } catch {
          // Ignore track stop errors
        }
      });
      containerRef.current.innerHTML = "";
    }

    isProcessingRef.current = false;
    updatePhase("idle");
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      forceStopAndClean();
    };
  }, []);

  useEffect(() => {
    if (phaseRef.current !== "idle") {
      stopCamera();
    }
  }, [mode, selectedEventId]);

  const stopCamera = async () => {
    if (phaseRef.current === "idle" || phaseRef.current === "stopping") return;
    updatePhase("stopping");
    await forceStopAndClean();
  };

  const handleDecodedQr = async (decodedText, fromFile = false) => {
    if (isProcessingRef.current) return;
    if (!fromFile && phaseRef.current !== "scanning") return;
    isProcessingRef.current = true;

    try {
      let parsed = null;
      const trimmed = decodedText.trim();

      if (trimmed.startsWith("E:")) {
        parsed = { type: "EVENT_QR", token: trimmed.slice(2).trim() };
      } else if (trimmed.startsWith("M:")) {
        parsed = { type: "MEMBER_QR", token: trimmed.slice(2).trim() };
      } else {
        parsed = JSON.parse(trimmed);
      }

      if (mode === "EVENT" && parsed.type === "EVENT_QR") {
        const res = await attendanceApi.scanEventQr({
          eventId: parsed.eventId || undefined,
          token: parsed.token,
        });
        await stopCamera();
        if (mountedRef.current) {
          setStatus({
            type: "success",
            message:
              res.data.message ||
              "Attendance verified! Your check-in has been recorded.",
          });
        }
        onSuccess?.(res.data);
      } else if (mode === "MEMBER" && parsed.type === "MEMBER_QR") {
        if (!selectedEventId) {
          if (mountedRef.current) {
            setStatus({
              type: "error",
              message:
                "Please select an active event before scanning member IDs.",
            });
          }
          return;
        }
        const res = await attendanceApi.scanMemberQr({
          eventId: selectedEventId,
          userId: parsed.userId || undefined,
          token: parsed.token,
        });
        await stopCamera();
        if (mountedRef.current) {
          setStatus({
            type: "success",
            message: res.data.message || "Member check-in verified.",
          });
        }
        onSuccess?.(res.data);
      } else {
        if (mountedRef.current) {
          setStatus({
            type: "error",
            message:
              "Invalid QR code format. Please scan an official E-Club QR pass.",
          });
        }
      }
    } catch (err) {
      if (mountedRef.current) {
        setStatus({
          type: "error",
          message:
            err.response?.data?.message ||
            "Unreadable or expired QR code. Try again.",
        });
      }
    } finally {
      setTimeout(() => {
        isProcessingRef.current = false;
      }, 1500);
    }
  };

  const startCamera = async (overrideFacing = facingMode) => {
    if (phaseRef.current !== "idle") return;

    setStatus({ type: "", message: "" });
    isProcessingRef.current = false;
    updatePhase("starting");

    if (containerRef.current) {
      containerRef.current.innerHTML = "";
    }

    try {
      const html5Qr = new Html5Qrcode(containerId, { verbose: false });
      scannerRef.current = html5Qr;

      await html5Qr.start(
        { facingMode: overrideFacing },
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          handleDecodedQr(decodedText, false);
        },
        () => {}
      );

      if (!mountedRef.current || phaseRef.current !== "starting") {
        await forceStopAndClean();
        return;
      }

      updatePhase("scanning");
    } catch {
      await forceStopAndClean();
      if (mountedRef.current) {
        setStatus({
          type: "error",
          message:
            "Unable to access camera. Please allow camera permissions or upload a QR image below.",
        });
      }
    }
  };

  const handleFlipCamera = async () => {
    const nextFacing = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextFacing);
    if (phaseRef.current === "scanning") {
      await stopCamera();
      await startCamera(nextFacing);
    }
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setStatus({ type: "", message: "" });

    if (phaseRef.current !== "idle") {
      await stopCamera();
    }

    const tempId = "eclub-qr-file-temp";
    let tempEl = document.getElementById(tempId);
    if (!tempEl) {
      tempEl = document.createElement("div");
      tempEl.id = tempId;
      tempEl.style.display = "none";
      document.body.appendChild(tempEl);
    }

    const fileQr = new Html5Qrcode(tempId, { verbose: false });
    try {
      const decodedText = await fileQr.scanFile(file, false);
      await handleDecodedQr(decodedText, true);
    } catch {
      if (mountedRef.current) {
        setStatus({
          type: "error",
          message:
            "No valid QR code found in the selected image. Try a clearer screenshot.",
        });
      }
    } finally {
      try {
        fileQr.clear();
      } catch {
        // Ignore clear error
      }
    }
  };

  const isScanning = cameraPhase === "scanning";
  const isBusy = cameraPhase === "starting" || cameraPhase === "stopping";

  const badgeConfig = isScanning
    ? {
        label: "Scanning Live",
        bg: "rgba(16, 185, 129, 0.16)",
        color: "#34d399",
        border: "rgba(52, 211, 153, 0.3)",
        dot: "#34d399",
      }
    : isBusy
    ? {
        label: cameraPhase === "starting" ? "Starting" : "Stopping",
        bg: "rgba(245, 158, 11, 0.18)",
        color: "#fbbf24",
        border: "rgba(251, 191, 36, 0.3)",
        dot: "#fbbf24",
      }
    : {
        label: "Standby",
        bg: "rgba(148, 163, 184, 0.16)",
        color: "#cbd5e1",
        border: "rgba(148, 163, 184, 0.3)",
        dot: "#94a3b8",
      };

  return (
    <div className="max-w-xl mx-auto my-2">
      <style>{`
        #${containerId} {
          width: 100% !important;
          height: 100% !important;
          border: none !important;
        }
        #${containerId} video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
          border-radius: 14px;
          display: block;
          transform: ${facingMode === "user" ? "scaleX(-1)" : "none"};
        }
        #qr-shaded-region,
        #${containerId} #qr-shaded-region,
        #${containerId} img,
        #${containerId}__dashboard {
          display: none !important;
        }
      `}</style>

      <div
        style={{
          background: "#ffffff",
          borderRadius: 20,
          border: "1px solid rgba(15, 23, 42, 0.08)",
          boxShadow: "0 18px 40px -15px rgba(15, 23, 42, 0.08)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "#ffffff",
            padding: "1.25rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: "rgba(239, 68, 68, 0.16)",
                border: "1px solid rgba(239, 68, 68, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ef4444",
                flexShrink: 0,
              }}
            >
              <QrCode size={20} />
            </div>
            <div>
              <h3 className="font-bold text-base m-0">
                {mode === "EVENT" ? "Event QR Check-In" : "Member Pass Scanner"}
              </h3>
              <p className="text-xs text-slate-400 m-0 mt-0.5">
                {mode === "EVENT"
                  ? "Point your camera at the venue screen or event QR poster"
                  : "Scan a member's Virtual ID QR code to log attendance"}
              </p>
            </div>
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "0.3rem 0.7rem",
              borderRadius: 999,
              fontSize: "0.7rem",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              background: badgeConfig.bg,
              color: badgeConfig.color,
              border: `1px solid ${badgeConfig.border}`,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: badgeConfig.dot,
              }}
            />
            {badgeConfig.label}
          </span>
        </div>

        <div style={{ padding: "1.5rem" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: isScanning ? 340 : 420,
              aspectRatio: isScanning ? "1 / 1" : "16 / 9",
              margin: "0 auto",
              borderRadius: 16,
              overflow: "hidden",
              border: isScanning
                ? "2px solid rgba(239, 68, 68, 0.7)"
                : "2px dashed rgba(239, 68, 68, 0.35)",
              background: "#0f172a",
              boxShadow: isScanning
                ? "0 14px 32px -10px rgba(15, 23, 42, 0.35)"
                : "none",
              transition: "all 0.25s ease",
            }}
          >
            <div
              id={containerId}
              ref={containerRef}
              style={{
                width: "100%",
                height: "100%",
                display: isScanning ? "block" : "none",
              }}
            />

            {isScanning && (
              <div
                style={{
                  position: "absolute",
                  inset: 38,
                  pointerEvents: "none",
                  borderRadius: 14,
                  boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.28)",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: -2,
                    left: -2,
                    width: 24,
                    height: 24,
                    borderTop: "3px solid #ef4444",
                    borderLeft: "3px solid #ef4444",
                    borderTopLeftRadius: 10,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -2,
                    width: 24,
                    height: 24,
                    borderTop: "3px solid #ef4444",
                    borderRight: "3px solid #ef4444",
                    borderTopRightRadius: 10,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: -2,
                    left: -2,
                    width: 24,
                    height: 24,
                    borderBottom: "3px solid #ef4444",
                    borderLeft: "3px solid #ef4444",
                    borderBottomLeftRadius: 10,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: -2,
                    right: -2,
                    width: 24,
                    height: 24,
                    borderBottom: "3px solid #ef4444",
                    borderRight: "3px solid #ef4444",
                    borderBottomRightRadius: 10,
                  }}
                />
              </div>
            )}

            {!isScanning && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "1.5rem",
                  textAlign: "center",
                  color: "#f8fafc",
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 14,
                    background: "rgba(239, 68, 68, 0.14)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 12,
                  }}
                >
                  <Camera size={24} color="#ef4444" />
                </div>
                <div className="font-bold text-sm">
                  {cameraPhase === "starting"
                    ? "Initializing Camera..."
                    : cameraPhase === "stopping"
                    ? "Releasing Camera..."
                    : "Camera Standby (Battery Saver)"}
                </div>
                <p className="text-xs text-slate-400 mt-1 max-w-xs m-0">
                  {cameraPhase === "idle"
                    ? "Start the live camera or upload a QR screenshot below."
                    : "Please wait a second..."}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            {cameraPhase === "idle" || cameraPhase === "starting" ? (
              <button
                type="button"
                onClick={() => startCamera()}
                disabled={isBusy}
                className="btn-cmd-primary flex-1"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "0.75rem 1rem",
                  opacity: isBusy ? 0.75 : 1,
                }}
              >
                <Camera size={16} />
                {cameraPhase === "starting"
                  ? "Starting Camera..."
                  : "Start Camera Scan"}
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                disabled={isBusy}
                className="btn-cmd-dark flex-1"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  padding: "0.75rem 1rem",
                  opacity: isBusy ? 0.75 : 1,
                }}
              >
                <CameraOff size={16} />
                {cameraPhase === "stopping"
                  ? "Stopping Camera..."
                  : "Stop Camera"}
              </button>
            )}

            {isScanning && hasMultipleCameras && (
              <button
                type="button"
                onClick={handleFlipCamera}
                className="btn-cmd-ghost"
                title="Switch Front / Back Camera"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "0.75rem 0.9rem",
                }}
              >
                <SwitchCamera size={16} />
                <span>Flip</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="btn-cmd-ghost"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                padding: "0.75rem 0.95rem",
              }}
            >
              <ImageUp size={16} />
              <span>Upload QR</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileUpload}
              style={{ display: "none" }}
            />
          </div>

          {status.message && (
            <div
              className="mt-4 flex items-start justify-between gap-3"
              style={{
                padding: "0.9rem 1rem",
                borderRadius: 12,
                background: status.type === "success" ? "#ecfdf5" : "#fef2f2",
                border: `1px solid ${
                  status.type === "success" ? "#a7f3d0" : "#fecaca"
                }`,
                color: status.type === "success" ? "#065f46" : "#991b1b",
              }}
            >
              <div className="flex items-start gap-2.5">
                {status.type === "success" ? (
                  <CheckCircle2
                    size={18}
                    style={{ color: "#059669", flexShrink: 0, marginTop: 1 }}
                  />
                ) : (
                  <AlertCircle
                    size={18}
                    style={{ color: "#dc2626", flexShrink: 0, marginTop: 1 }}
                  />
                )}
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider">
                    {status.type === "success"
                      ? "Check-In Confirmed"
                      : "Scan Notice"}
                  </div>
                  <div className="text-sm font-medium mt-0.5">
                    {status.message}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatus({ type: "", message: "" })}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  color: "inherit",
                  opacity: 0.75,
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          <div
            className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"
            style={{ borderTop: "1px solid rgba(15, 23, 42, 0.06)" }}
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={14} color="#ef4444" /> Instant encrypted token
              verification
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={14} color="#64748b" /> Keep QR centered inside
              the square frame
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}