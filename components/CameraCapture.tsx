'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import VehicleSilhouette, { BODY_TYPES, type BodyType } from './VehicleSilhouette';

type Status = 'idle' | 'starting' | 'live' | 'error';

/**
 * Capture straight from the rear camera with a 3:2 framing guide.
 *
 * The exterior pipeline outputs 1536x1024 with `fit: cover`, so anything
 * outside 3:2 is cropped away. We therefore capture a 3:2 frame directly —
 * what the operator frames inside the guide is exactly what survives.
 */
export default function CameraCapture({
  onCapture,
  onClose,
}: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [bodyType, setBodyType] = useState<BodyType>('sedan');
  const [portrait, setPortrait] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function start() {
      setStatus('starting');
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setError(
          window.isSecureContext === false
            ? 'The camera needs a secure (https) connection. Open the site over https and try again.'
            : 'This browser does not support camera capture. You can still upload photos from your device.',
        );
        setStatus('error');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStatus('live');
      } catch (err) {
        const name = err instanceof DOMException ? err.name : '';
        setError(
          name === 'NotAllowedError'
            ? 'Camera access was blocked. Allow camera access for this site in your browser settings, then try again.'
            : name === 'NotFoundError'
              ? 'No camera was found on this device.'
              : 'Could not start the camera. You can still upload photos from your device.',
        );
        setStatus('error');
      }
    }

    start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [stop]);

  // Landscape gives the 3:2 frame the pipeline wants; warn rather than block.
  useEffect(() => {
    function check() {
      setPortrait(window.innerHeight > window.innerWidth);
    }
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  function handleClose() {
    stop();
    onClose();
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    // Centre-crop the live frame to 3:2 before encoding, matching the pipeline.
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const targetRatio = 3 / 2;
    let sw = vw;
    let sh = Math.round(vw / targetRatio);
    if (sh > vh) {
      sh = vh;
      sw = Math.round(vh * targetRatio);
    }
    const sx = Math.round((vw - sw) / 2);
    const sy = Math.round((vh - sh) / 2);

    const canvas = document.createElement('canvas');
    canvas.width = 1536;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        onCapture(new File([blob], `capture-${bodyType}-${stamp}.jpg`, { type: 'image/jpeg' }));
        stop();
        onClose();
      },
      'image/jpeg',
      0.95,
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900">
      <div className="flex items-center justify-between gap-4 px-5 py-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
          Capture photo
        </span>
        <button
          onClick={handleClose}
          className="min-h-[44px] px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300 transition-colors hover:text-white"
        >
          Cancel
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3">
        {status === 'error' ? (
          <div className="max-w-measure px-6 text-center">
            <p className="text-sm text-slate-200">{error}</p>
            <button onClick={handleClose} className="btn-on-dark btn-sm mt-8">
              Back to upload
            </button>
          </div>
        ) : (
          <div className="camera-frame relative mx-auto">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className="absolute inset-0 h-full w-full bg-black object-cover"
            />
            {/* Guide sits in the same 3:2 box as the captured frame. */}
            <VehicleSilhouette
              bodyType={bodyType}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
            <div className="pointer-events-none absolute inset-0 ring-1 ring-white/30" />
            {status === 'starting' && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/70">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-300">
                  Starting camera…
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {status !== 'error' && (
        <div className="shrink-0 px-5 pb-5 pt-3">
          {portrait && (
            <p className="mb-3 text-center text-xs text-amber-300">
              Turn your phone sideways — photos are exported wide, and a portrait shot gets
              cropped.
            </p>
          )}
          <div
            role="tablist"
            aria-label="Vehicle type"
            className="flex flex-wrap justify-center gap-2"
          >
            {BODY_TYPES.map((b) => (
              <button
                key={b.value}
                role="tab"
                aria-selected={bodyType === b.value}
                onClick={() => setBodyType(b.value)}
                className={`min-h-[44px] border px-4 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
                  bodyType === b.value
                    ? 'border-white bg-white text-slate-900'
                    : 'border-white/40 text-slate-200 hover:border-white'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-center">
            <button
              onClick={capture}
              disabled={status !== 'live'}
              aria-label="Take photo"
              className="h-16 w-16 rounded-full border-4 border-white bg-white/20 transition active:bg-white/40 disabled:opacity-40"
            />
          </div>
        </div>
      )}
    </div>
  );
}
