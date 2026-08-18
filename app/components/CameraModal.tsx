"use client";

import React, { useRef, useState, useEffect } from "react";

interface Props {
  onCapture: (base64: string, mimeType: string) => void;
  onClose: () => void;
  isLoading: boolean;
}

export default function CameraModal({ onCapture, onClose, isLoading }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function initCam() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setReady(true);
        }
      } catch (e) {
        console.error("Camera access denied:", e);
      }
    }
    initCam();

    return () => {
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream)
          .getTracks()
          .forEach((t) => t.stop());
      }
    };
  }, []);

  const handleSnap = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const dataUrl = canvas.toDataURL("image/jpeg");
      onCapture(dataUrl.split(",")[1], "image/jpeg");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-sm aspect-square bg-black rounded-xl overflow-hidden border-2 border-red-500">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            Opening Camera...
          </div>
        )}
      </div>
      <div className="mt-4 flex gap-4">
        <button
          onClick={handleSnap}
          disabled={!ready || isLoading}
          className="px-6 py-2 bg-red-600 text-white font-bold rounded-full disabled:opacity-50">
          {isLoading ? "Scanning..." : "Identify"}
        </button>
        <button
          onClick={onClose}
          className="px-6 py-2 bg-gray-600 text-white font-bold rounded-full">
          Cancel
        </button>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
