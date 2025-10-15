import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export function Scanner({ onCode }:{ onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const codeReader = new BrowserMultiFormatReader();
    if (!active) return;
    let stopped = false;

    async function start() {
      try {
        const streams = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (videoRef.current) videoRef.current.srcObject = streams;
        await videoRef.current?.play();
        while (!stopped) {
          const result = await codeReader.decodeOnceFromVideoElement(videoRef.current!);
          if (result?.getText()) onCode(result.getText());
        }
      } catch (e:any) { setError(e?.message ?? String(e)); }
    }
    start();

    return () => {
      stopped = true;
      const tracks = (videoRef.current?.srcObject as MediaStream | undefined)?.getTracks();
      tracks?.forEach(t => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [active, onCode]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {!active ? <button className="btn" onClick={()=>setActive(true)}>Scanner starten</button>
                 : <button className="btn-ghost" onClick={()=>setActive(false)}>Scanner stoppen</button>}
      </div>
      {error && <p className="text-red-600">{error}</p>}
      <div className="rounded-2xl overflow-hidden bg-black">
        <video ref={videoRef} className="w-full aspect-video" muted playsInline />
      </div>
      <p className="text-sm text-slate-600">Tipp: Gute Beleuchtung und ruhige Hand verbessern das Ergebnis.</p>
    </div>
  );
}
