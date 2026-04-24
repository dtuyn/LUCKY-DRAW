"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Eye, EyeOff, Lock, ArrowRight, Loader2 } from "lucide-react"
import Image from "next/image"

interface LoginScreenProps {
  onLogin: () => void
}

// ── WR1 Brand Design Tokens ──────────────────────────────────────
// Primary:    #29928B  (WR1 Teal – brand guideline)
// Secondary:  #24ADA0  (Medium teal)
// Light:      #52C1B6  (Light teal)
// Dark BG:    #0A1614  (Very dark teal-black)
// Font:       Montserrat (Bold headlines / Regular body)
// Style:      Premium glassmorphism on cinematic dark bg
// ─────────────────────────────────────────────────────────────────

type Particle = {
  left: string
  top: string
  width: string
  height: string
  animationDelay: string
  animationDuration: string
  opacity: string
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [particles, setParticles] = useState<Particle[]>([])
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [mounted, setMounted] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
    setParticles(
      [...Array(30)].map(() => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        width: `${1.5 + Math.random() * 2.5}px`,
        height: `${1.5 + Math.random() * 2.5}px`,
        animationDelay: `${Math.random() * 8}s`,
        animationDuration: `${5 + Math.random() * 5}s`,
        opacity: `${0.08 + Math.random() * 0.2}`,
      }))
    )
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    await new Promise((resolve) => setTimeout(resolve, 1200))

    if (password === "DANTUYEN") {
      onLogin()
    } else {
      setError("Mật khẩu không chính xác. Vui lòng thử lại.")
      setPassword("")
      inputRef.current?.focus()
    }
    setIsLoading(false)
  }

  return (
    <>
      {/* ── Google Fonts: Montserrat ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400&display=swap');

        /* ════════════════════════════════════════════════
           WR1 CSS Design Tokens
        ════════════════════════════════════════════════ */
        :root {
          --wr1-primary:      #29928B;
          --wr1-secondary:    #24ADA0;
          --wr1-light:        #52C1B6;
          --wr1-lighter:      #7DCFC9;
          --wr1-dark:         #1A6B66;
          --wr1-bg-base:      #060E0D;
          --wr1-bg-surface:   rgba(255, 255, 255, 0.035);
          --wr1-border:       rgba(41, 146, 139, 0.2);
          --wr1-border-hover: rgba(41, 146, 139, 0.45);
          --wr1-text:         rgba(255, 255, 255, 0.93);
          --wr1-subtext:      rgba(255, 255, 255, 0.5);
          --wr1-muted:        rgba(255, 255, 255, 0.28);
          --wr1-font:         'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          --wr1-radius-card:  24px;
          --wr1-radius-input: 14px;
          --wr1-radius-btn:   14px;
          --wr1-ease:         cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* ════════════════════════════════════════════════
           Root container
        ════════════════════════════════════════════════ */
        .wr1-root {
          font-family: var(--wr1-font);
          min-height: 100vh;
          background: var(--wr1-bg-base);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        /* ════════════════════════════════════════════════
           Cinematic background layers
        ════════════════════════════════════════════════ */
        .wr1-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 90% 70% at 15% 5%,  rgba(41,146,139,0.22) 0%, transparent 55%),
            radial-gradient(ellipse 70% 60% at 85% 90%, rgba(36,173,160,0.18) 0%, transparent 55%),
            radial-gradient(ellipse 50% 45% at 70% 15%, rgba(82,193,182,0.10) 0%, transparent 50%),
            radial-gradient(ellipse 40% 35% at 30% 80%, rgba(41,146,139,0.08) 0%, transparent 50%),
            linear-gradient(160deg, #060E0D 0%, #0A1614 45%, #061211 100%);
        }

        /* Subtle grid overlay */
        .wr1-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(41,146,139,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(41,146,139,0.035) 1px, transparent 1px);
          background-size: 72px 72px;
          mask-image: radial-gradient(ellipse 85% 85% at 50% 50%, black 20%, transparent 75%);
        }

        /* ════════════════════════════════════════════════
           Animated ambient orbs
        ════════════════════════════════════════════════ */
        @keyframes wr1-orb-drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(20px, -15px) scale(1.05); }
          66%       { transform: translate(-10px, 10px) scale(0.97); }
        }
        .wr1-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }
        .wr1-orb-1 {
          width: 480px; height: 480px;
          top: -140px; left: -100px;
          background: radial-gradient(circle, rgba(41,146,139,0.22) 0%, transparent 70%);
          animation: wr1-orb-drift 14s ease-in-out infinite;
        }
        .wr1-orb-2 {
          width: 360px; height: 360px;
          bottom: -100px; right: -80px;
          background: radial-gradient(circle, rgba(36,173,160,0.18) 0%, transparent 70%);
          animation: wr1-orb-drift 18s ease-in-out infinite reverse;
        }
        .wr1-orb-3 {
          width: 220px; height: 220px;
          top: 50%; left: 55%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle, rgba(82,193,182,0.08) 0%, transparent 70%);
          animation: wr1-orb-drift 22s ease-in-out infinite 4s;
        }

        /* ════════════════════════════════════════════════
           Diamond motif (WR1 logo shape)
        ════════════════════════════════════════════════ */
        .wr1-diamond {
          position: absolute;
          border: 1px solid rgba(41,146,139,0.18);
          transform: rotate(45deg);
          border-radius: 6px;
          pointer-events: none;
        }

        /* ════════════════════════════════════════════════
           Floating particles
        ════════════════════════════════════════════════ */
        @keyframes wr1-float {
          0%, 100% { transform: translateY(0) scale(1);    opacity: var(--p-opacity); }
          50%       { transform: translateY(-22px) scale(1.3); opacity: calc(var(--p-opacity) * 0.4); }
        }
        .wr1-particle {
          position: absolute;
          border-radius: 50%;
          background: var(--wr1-light);
          animation: wr1-float var(--p-duration) ease-in-out infinite;
          animation-delay: var(--p-delay);
          --p-opacity: 0.12;
          --p-duration: 6s;
          --p-delay: 0s;
          pointer-events: none;
        }

        /* ════════════════════════════════════════════════
           Entrance animations
        ════════════════════════════════════════════════ */
        @keyframes wr1-fade-up {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wr1-fade-down {
          from { opacity: 0; transform: translateY(-20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes wr1-scale-in {
          from { opacity: 0; transform: scale(0.92) translateY(24px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }

        .wr1-anim-logo    { animation: wr1-fade-down  0.8s var(--wr1-ease) 0.05s both; }
        .wr1-anim-badge   { animation: wr1-fade-up    0.7s var(--wr1-ease) 0.20s both; }
        .wr1-anim-card    { animation: wr1-scale-in   0.75s var(--wr1-ease) 0.30s both; }
        .wr1-anim-footer  { animation: wr1-fade-up    0.6s var(--wr1-ease) 0.55s both; }

        /* ════════════════════════════════════════════════
           Shimmer divider
        ════════════════════════════════════════════════ */
        @keyframes wr1-shimmer {
          from { background-position: -200% center; }
          to   { background-position:  200% center; }
        }
        .wr1-divider {
          height: 1px;
          width: 100%;
          background: linear-gradient(90deg,
            transparent 0%,
            rgba(41,146,139,0.5) 25%,
            rgba(82,193,182,0.9) 50%,
            rgba(41,146,139,0.5) 75%,
            transparent 100%
          );
          background-size: 200% 100%;
          animation: wr1-shimmer 3.5s linear infinite;
        }

        /* ════════════════════════════════════════════════
           Card (glassmorphism)
        ════════════════════════════════════════════════ */
        .wr1-card {
          background: rgba(255, 255, 255, 0.038);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
          border: 1px solid rgba(41, 146, 139, 0.18);
          border-radius: var(--wr1-radius-card);
          box-shadow:
            0 0  0 1px rgba(255,255,255,0.04),
            0 8px 48px rgba(0,0,0,0.6),
            0 2px 8px  rgba(0,0,0,0.4),
            inset 0 1px 0 rgba(255,255,255,0.07),
            inset 0 -1px 0 rgba(0,0,0,0.2);
          padding: 32px 34px 28px;
          width: 100%;
          max-width: 420px;
          position: relative;
          overflow: hidden;
        }

        /* Top-edge highlight */
        .wr1-card::before {
          content: '';
          position: absolute;
          top: 0; left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(82,193,182,0.6), transparent);
          pointer-events: none;
        }

        /* Corner accent – top-left */
        .wr1-card::after {
          content: '';
          position: absolute;
          top: -1px; left: -1px;
          width: 60px; height: 60px;
          border-top: 2px solid rgba(82,193,182,0.35);
          border-left: 2px solid rgba(82,193,182,0.35);
          border-radius: var(--wr1-radius-card) 0 0 0;
          pointer-events: none;
        }

        /* ════════════════════════════════════════════════
           Card title area
        ════════════════════════════════════════════════ */
        .wr1-card-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(41,146,139,0.2), rgba(82,193,182,0.1));
          border: 1.5px solid rgba(82,193,182,0.3);
          box-shadow: 0 0 24px rgba(41,146,139,0.25), inset 0 1px 0 rgba(255,255,255,0.08);
          margin-bottom: 18px;
        }

        .wr1-card-title {
          font-family: var(--wr1-font);
          font-size: 21px;
          font-weight: 800;
          color: var(--wr1-text);
          letter-spacing: -0.03em;
          line-height: 1.2;
          margin: 0 0 6px;
        }

        .wr1-card-subtitle {
          font-family: var(--wr1-font);
          font-size: 13px;
          color: var(--wr1-subtext);
          font-weight: 400;
          letter-spacing: 0.01em;
          margin: 0;
        }

        /* ════════════════════════════════════════════════
           Form - label
        ════════════════════════════════════════════════ */
        .wr1-label {
          font-family: var(--wr1-font);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--wr1-subtext);
          margin-bottom: 9px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        /* ════════════════════════════════════════════════
           Input field
        ════════════════════════════════════════════════ */
        .wr1-input-wrap {
          position: relative;
        }
        .wr1-input {
          font-family: var(--wr1-font);
          font-size: 14.5px;
          font-weight: 500;
          width: 100%;
          height: 50px;
          padding: 0 46px 0 44px;
          background: rgba(255,255,255,0.045);
          border: 1.5px solid rgba(41,146,139,0.18);
          border-radius: var(--wr1-radius-input);
          color: var(--wr1-text);
          transition: border-color 0.22s, box-shadow 0.22s, background 0.22s;
          outline: none;
          letter-spacing: 0.025em;
        }
        .wr1-input::placeholder {
          color: var(--wr1-muted);
          font-weight: 400;
          letter-spacing: 0.01em;
        }
        .wr1-input:focus {
          border-color: var(--wr1-primary);
          background: rgba(41,146,139,0.07);
          box-shadow: 0 0 0 3px rgba(41,146,139,0.14), 0 2px 8px rgba(0,0,0,0.25);
        }
        .wr1-input-icon-left,
        .wr1-input-icon-right {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(41,146,139,0.65);
          transition: color 0.2s;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 0;
        }
        .wr1-input-icon-left  { left: 14px;  pointer-events: none; }
        .wr1-input-icon-right { right: 14px; }
        .wr1-input-icon-right:hover { color: var(--wr1-light); }

        /* ════════════════════════════════════════════════
           Error message
        ════════════════════════════════════════════════ */
        @keyframes wr1-shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX( 5px); }
        }
        .wr1-error {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 14px;
          border-radius: 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.28);
          color: #F87171;
          font-size: 12.5px;
          font-weight: 500;
          letter-spacing: 0.01em;
          animation: wr1-shake 0.4s ease-in-out;
        }

        /* ════════════════════════════════════════════════
           CTA Button
        ════════════════════════════════════════════════ */
        @keyframes wr1-btn-shimmer {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        .wr1-btn {
          font-family: var(--wr1-font);
          width: 100%;
          height: 50px;
          border-radius: var(--wr1-radius-btn);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          position: relative;
          overflow: hidden;
          transition: transform 0.22s var(--wr1-ease), box-shadow 0.22s, opacity 0.2s;
          background: linear-gradient(
            105deg,
            #1A6B66 0%,
            #29928B 30%,
            #24ADA0 60%,
            #52C1B6 85%,
            #29928B 100%
          );
          background-size: 250% 100%;
          color: #ffffff;
          box-shadow:
            0 4px 24px rgba(41, 146, 139, 0.5),
            0 1px 4px rgba(0,0,0,0.35),
            inset 0 1px 0 rgba(255,255,255,0.18);
        }
        .wr1-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 55%);
          border-radius: inherit;
          pointer-events: none;
        }
        .wr1-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          background-position: 0% center;
          box-shadow:
            0 8px 32px rgba(41, 146, 139, 0.6),
            0 2px 8px rgba(0,0,0,0.35),
            inset 0 1px 0 rgba(255,255,255,0.22);
          animation: wr1-btn-shimmer 2s linear infinite;
        }
        .wr1-btn:active:not(:disabled) {
          transform: translateY(0);
          box-shadow:
            0 2px 12px rgba(41, 146, 139, 0.4),
            0 1px 3px rgba(0,0,0,0.3);
        }
        .wr1-btn:disabled {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
        }

        /* ════════════════════════════════════════════════
           Lucky Draw badge
        ════════════════════════════════════════════════ */
        .wr1-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 14px;
          border-radius: 99px;
          background: rgba(41,146,139,0.1);
          border: 1px solid rgba(41,146,139,0.28);
          backdrop-filter: blur(8px);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--wr1-light);
        }

        @keyframes wr1-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50%       { transform: scale(1.4); opacity: 0.6; }
        }
        .wr1-badge-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: var(--wr1-light);
          animation: wr1-pulse 2s ease-in-out infinite;
          flex-shrink: 0;
        }

        /* ════════════════════════════════════════════════
           Section heading above card
        ════════════════════════════════════════════════ */
        .wr1-section-label {
          font-family: var(--wr1-font);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.3);
          margin-top: 6px;
        }

        /* ════════════════════════════════════════════════
           Footer
        ════════════════════════════════════════════════ */
        .wr1-footer {
          font-size: 11px;
          color: rgba(255,255,255,0.22);
          letter-spacing: 0.05em;
          text-align: center;
          font-weight: 400;
          font-family: var(--wr1-font);
        }
        .wr1-footer strong {
          color: rgba(82,193,182,0.7);
          font-weight: 600;
        }

        /* ── Spin for loading ── */
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>

      <div className="wr1-root">
        {/* ── Layered Background ── */}
        <div className="wr1-bg" />
        <div className="wr1-grid" />

        {/* Ambient orbs */}
        <div className="wr1-orb wr1-orb-1" />
        <div className="wr1-orb wr1-orb-2" />
        <div className="wr1-orb wr1-orb-3" />

        {/* Diamond decorations */}
        <div className="wr1-diamond" style={{ width: 100, height: 100, top: "10%",  left: "6%",  opacity: 0.12 }} />
        <div className="wr1-diamond" style={{ width: 150, height: 150, top:  "6%",  left: "9%",  opacity: 0.06 }} />
        <div className="wr1-diamond" style={{ width:  70, height:  70, top: "10%",  left:"5.5%", opacity: 0.07 }} />
        <div className="wr1-diamond" style={{ width:  72, height:  72, bottom:"14%", right:"6%",  opacity: 0.10 }} />
        <div className="wr1-diamond" style={{ width: 110, height: 110, bottom:"10%", right:"9%",  opacity: 0.05 }} />
        <div className="wr1-diamond" style={{ width:  44, height:  44, top: "38%",  right:"4%",  opacity: 0.09 }} />
        <div className="wr1-diamond" style={{ width:  32, height:  32, top: "22%",  right:"14%", opacity: 0.06 }} />

        {/* Floating particles */}
        {mounted && particles.map((p, i) => (
          <div
            key={i}
            className="wr1-particle"
            style={{
              left: p.left,
              top: p.top,
              width: p.width,
              height: p.height,
              "--p-delay":    p.animationDelay,
              "--p-duration": p.animationDuration,
              "--p-opacity":  p.opacity,
            } as React.CSSProperties}
          />
        ))}

        {/* ══════════════════════════════════════════
            Main content column
        ══════════════════════════════════════════ */}
        <div style={{
          position: "relative",
          zIndex: 10,
          width: "100%",
          padding: "16px 16px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0,
        }}>

          {/* ── Logo ── */}
          <div className="wr1-anim-logo" style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            width: "100%",
            maxWidth: 500,
            marginBottom: "-150px", // Force badge to move up significantly
            position: "relative",
            zIndex: 2,
          }}>
            <Image
              src="/luckydraw/logo-wr1-white.png"
              alt="WR1 Freight – Multi-modal Consolidator"
              width={450}
              height={170}
              style={{ 
                width: "100%",
                height: "auto", 
                objectFit: "contain", 
                filter: "brightness(1.08) drop-shadow(0 0 18px rgba(82,193,182,0.18))" 
              }}
              priority
            />
          </div>

          {/* ── Lucky Draw badge + system label ── */}
          <div className="wr1-anim-badge" style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            marginBottom: 12,
          }}>
            <div className="wr1-badge">
              <span className="wr1-badge-dot" />
              Lucky Draw System
            </div>
            <p className="wr1-section-label">Hệ thống quay số may mắn</p>
          </div>

          {/* ══════════════════════════════════════════
              Glass Card
          ══════════════════════════════════════════ */}
          <div className="wr1-card wr1-anim-card">

            {/* Card header */}
            <div style={{ textAlign: "center", marginBottom: 18 }}>
              <div className="wr1-card-icon" style={{ marginBottom: 14 }}>
                <Lock size={20} color="var(--wr1-light)" strokeWidth={2.2} />
              </div>
              <h2 className="wr1-card-title">Đăng Nhập</h2>
              <p className="wr1-card-subtitle">Nhập mật khẩu để truy cập hệ thống</p>
            </div>

            {/* Shimmer divider */}
            <div className="wr1-divider" style={{ marginBottom: 20 }} />

            {/* Form */}
            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Password field */}
              <div>
                <label className="wr1-label" htmlFor="wr1-password">
                  <Lock size={10} />
                  Mật khẩu truy cập
                </label>
                <div className="wr1-input-wrap">
                  <span className="wr1-input-icon-left">
                    <Lock size={16} />
                  </span>
                  <input
                    ref={inputRef}
                    id="wr1-password"
                    className="wr1-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholder="Nhập mật khẩu..."
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="wr1-input-icon-right"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword
                      ? <EyeOff size={16} />
                      : <Eye size={16} />
                    }
                  </button>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <div className="wr1-error" role="alert">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {error}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                className="wr1-btn"
                disabled={isLoading || !password}
                style={{ marginTop: 6 }}
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} />
                    Đang xác thực...
                  </>
                ) : (
                  <>
                    Đăng Nhập
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* ── Footer ── */}
          <div className="wr1-anim-footer" style={{ marginTop: 24 }}>
            <p className="wr1-footer">
              © 2025 <strong>WR1 Freight</strong> · Multi-modal Consolidator
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
