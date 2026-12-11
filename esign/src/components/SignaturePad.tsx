"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  disabled?: boolean;
};

export function SignaturePad({ value, onChange, disabled }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [typed, setTyped] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.floor(w * ratio);
    canvas.height = Math.floor(h * ratio);
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }, [mode]);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function pointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled || mode !== "draw") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function pointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || mode !== "draw") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function pointerUp() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    onChange(canvas.toDataURL("image/png"));
  }

  function clear() {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      }
    }
    setTyped("");
    onChange(null);
  }

  function applyTyped() {
    const name = typed.trim();
    if (!name) {
      onChange(null);
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = 700;
    canvas.height = 180;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0f172a";
    ctx.font = "italic 64px 'Segoe Script', 'Bradley Hand', 'Brush Script MT', cursive";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 28, canvas.height / 2, canvas.width - 56);
    const url = canvas.toDataURL("image/png");
    onChange(url);
  }

  return (
    <div className="sig-pad">
      <div className="sig-modes">
        <button
          type="button"
          className={mode === "draw" ? "active" : ""}
          onClick={() => {
            setMode("draw");
            onChange(null);
          }}
          disabled={disabled}
        >
          Draw signature
        </button>
        <button
          type="button"
          className={mode === "type" ? "active" : ""}
          onClick={() => {
            setMode("type");
            onChange(null);
          }}
          disabled={disabled}
        >
          Type signature
        </button>
        <button type="button" className="ghost" onClick={clear} disabled={disabled}>
          Clear
        </button>
      </div>

      {mode === "draw" ? (
        <canvas
          ref={canvasRef}
          className="sig-canvas"
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerUp}
          onPointerLeave={pointerUp}
        />
      ) : (
        <div className="sig-type">
          <input
            type="text"
            value={typed}
            disabled={disabled}
            placeholder="Type your full name"
            onChange={(e) => setTyped(e.target.value)}
            onBlur={applyTyped}
          />
          <button type="button" onClick={applyTyped} disabled={disabled || !typed.trim()}>
            Apply typed signature
          </button>
          {value && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Typed signature preview" className="sig-preview" />
          )}
        </div>
      )}
      {mode === "draw" && value && <p className="sig-ok">Signature captured</p>}
    </div>
  );
}
