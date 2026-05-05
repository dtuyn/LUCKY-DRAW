"use client"

import Link from "next/link"
import Image from "next/image"
import type React from "react"
import { useState } from "react"
import { ExternalLink, Phone, User } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface HeaderProps {
  adminPanel?: React.ReactNode
}

export function Header({ adminPanel }: HeaderProps) {
  const [isAuthorPopupOpen, setIsAuthorPopupOpen] = useState(false)

  return (
    <>
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: "rgba(6, 14, 13, 0.75)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(41, 146, 139, 0.18)",
          boxShadow: "0 1px 0 rgba(255,255,255,0.03), 0 4px 24px rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>

            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Image
                src="/luckydraw/logo-wr1-white.png"
                alt="WR1 Freight"
                width={240}
                height={90}
                style={{ objectFit: "contain", filter: "brightness(1.1) drop-shadow(0 0 15px rgba(82,193,182,0.35))" }}
                priority
              />
              <div
                style={{
                  width: 1,
                  height: 32,
                  background: "rgba(41,146,139,0.3)",
                  borderRadius: 999,
                }}
              />
              <div>
                <p style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "rgba(82,193,182,0.8)",
                  lineHeight: 1,
                  marginBottom: 3,
                }}>
                  Lucky Draw
                </p>
                <p style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 9,
                  fontWeight: 500,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "rgba(255,255,255,0.35)",
                  lineHeight: 1,
                }}>
                  Event Management System
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Link
                href="https://wr1.com.vn/"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 10,
                  background: "rgba(41,146,139,0.08)",
                  border: "1px solid rgba(41,146,139,0.2)",
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: "none",
                  transition: "all 0.2s",
                  letterSpacing: "0.01em",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(41,146,139,0.18)"
                  ;(e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(82,193,182,0.45)"
                  ;(e.currentTarget as HTMLAnchorElement).style.color = "rgba(82,193,182,1)"
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(41,146,139,0.08)"
                  ;(e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(41,146,139,0.2)"
                  ;(e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.7)"
                }}
              >
                <ExternalLink size={13} />
                Tìm hiểu WR1
              </Link>

              <Link
                href="https://wr1.com.vn/contact-us/"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 10,
                  background: "rgba(41,146,139,0.08)",
                  border: "1px solid rgba(41,146,139,0.2)",
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: "none",
                  transition: "all 0.2s",
                  letterSpacing: "0.01em",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(41,146,139,0.18)"
                  ;(e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(82,193,182,0.45)"
                  ;(e.currentTarget as HTMLAnchorElement).style.color = "rgba(82,193,182,1)"
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.background = "rgba(41,146,139,0.08)"
                  ;(e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(41,146,139,0.2)"
                  ;(e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.7)"
                }}
              >
                <Phone size={13} />
                Liên hệ
              </Link>

              <button
                onClick={() => setIsAuthorPopupOpen(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 14px",
                  borderRadius: 10,
                  background: "rgba(41,146,139,0.08)",
                  border: "1px solid rgba(41,146,139,0.2)",
                  color: "rgba(255,255,255,0.7)",
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  letterSpacing: "0.01em",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(41,146,139,0.18)"
                  ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(82,193,182,0.45)"
                  ;(e.currentTarget as HTMLButtonElement).style.color = "rgba(82,193,182,1)"
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "rgba(41,146,139,0.08)"
                  ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(41,146,139,0.2)"
                  ;(e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.7)"
                }}
              >
                <User size={13} />
                Tác giả
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Author Popup */}
      <Dialog open={isAuthorPopupOpen} onOpenChange={setIsAuthorPopupOpen}>
        <DialogContent className="bg-black/90 backdrop-blur-xl border-2 border-[#29928B]/40 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-[#52C1B6] text-center mb-4">Thông tin tác giả</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-4xl">💡</span>
              <div className="text-lg">
                <p className="text-white/90 mb-2">Phần mềm được thiết kế bởi</p>
                <p className="text-2xl font-bold text-[#52C1B6]">VISA PLUS</p>
                <p className="text-lg text-white/90">(Đan Tuyên)</p>
              </div>
            </div>
            <div className="mt-6 p-4 bg-[#29928B]/20 rounded-xl border border-[#29928B]/40 backdrop-blur-sm">
              <p className="text-sm text-white/90 italic">Chương trình quay số may mắn chương trình WR1 Launching</p>
            </div>

            {/* Hidden Admin Panel - accessible from here */}
            {adminPanel && (
              <div className="mt-6 flex justify-center">
                {adminPanel}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
