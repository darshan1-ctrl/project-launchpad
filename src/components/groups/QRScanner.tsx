import { useCallback, useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, RefreshCw } from "lucide-react";

interface QRScannerProps {
  onScan: (text: string) => void;
  onError?: (msg: string) => void;
}

type ScannerStatus = "idle" | "starting" | "running" | "denied" | "unavailable" | "error";

const classifyError = (err: unknown): { status: ScannerStatus; message: string } => {
  const raw = (err as { name?: string; message?: string })?.name || "";
  const msg = (err as { message?: string })?.message || String(err) || "";
  const lower = `${raw} ${msg}`.toLowerCase();

  if (lower.includes("notallowed") || lower.includes("permission") || lower.includes("denied")) {
    return { status: "denied", message: "Camera permission was denied." };
  }
  if (
    lower.includes("notfound") ||
    lower.includes("devicesnotfound") ||
    lower.includes("no camera") ||
    lower.includes("overconstrained")
  ) {
    return { status: "unavailable", message: "No camera was found on this device." };
  }
  if (lower.includes("notreadable") || lower.includes("trackstart") || lower.includes("inuse")) {
    return { status: "error", message: "Camera is in use by another app. Close it and retry." };
  }
  if (lower.includes("secure") || lower.includes("https")) {
    return { status: "error", message: "Camera requires a secure (HTTPS) connection." };
  }
  return { status: "error", message: msg || "Unable to start the camera." };
};

const QRScanner = ({ onScan, onError }: QRScannerProps) => {
  const containerId = "qr-scanner-region";
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const stoppedRef = useRef(false);
  const [status, setStatus] = useState<ScannerStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [attempt, setAttempt] = useState(0);

  const start = useCallback(async () => {
    setStatus("starting");
    setErrorMsg("");
    stoppedRef.current = false;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      const message = "This browser does not support camera access.";
      setStatus("unavailable");
      setErrorMsg(message);
      onError?.(message);
      return;
    }

    const scanner = new Html5Qrcode(containerId);
    scannerRef.current = scanner;

    try {
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (stoppedRef.current) return;
          stoppedRef.current = true;
          scanner.stop().catch(() => {});
          onScan(decodedText);
        },
        () => {}
      );
      setStatus("running");
    } catch (err) {
      const { status: s, message } = classifyError(err);
      setStatus(s);
      setErrorMsg(message);
      onError?.(message);
    }
  }, [onScan, onError]);

  useEffect(() => {
    start();
    return () => {
      stoppedRef.current = true;
      const s = scannerRef.current;
      if (s) {
        s.stop().catch(() => {});
        s.clear();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const retry = async () => {
    const s = scannerRef.current;
    if (s) {
      try { await s.stop(); } catch { /* noop */ }
      try { s.clear(); } catch { /* noop */ }
      scannerRef.current = null;
    }
    setAttempt((n) => n + 1);
  };

  const showOverlay = status !== "running" && status !== "starting";

  return (
    <div className="space-y-2">
      <div className="relative w-full rounded-lg overflow-hidden bg-black aspect-square">
        <div id={containerId} className="w-full h-full" />
        {showOverlay && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/95 p-4 text-center">
            {status === "denied" ? (
              <CameraOff className="h-10 w-10 text-destructive" />
            ) : status === "unavailable" ? (
              <CameraOff className="h-10 w-10 text-muted-foreground" />
            ) : (
              <Camera className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-semibold">
                {status === "denied"
                  ? "Camera access blocked"
                  : status === "unavailable"
                  ? "No camera available"
                  : "Camera unavailable"}
              </p>
              <p className="text-xs text-muted-foreground max-w-xs">{errorMsg}</p>
              {status === "denied" && (
                <p className="text-xs text-muted-foreground max-w-xs">
                  Tap the lock icon in your browser's address bar, allow camera access for this site, then retry.
                </p>
              )}
            </div>
            <Button size="sm" variant="outline" onClick={retry} className="gap-2">
              <RefreshCw className="h-3.5 w-3.5" /> Retry camera
            </Button>
          </div>
        )}
        {status === "starting" && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60">
            <p className="text-xs text-muted-foreground">Starting camera…</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRScanner;
