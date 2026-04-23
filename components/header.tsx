"use client"

import Link from "next/link"
import { useState } from "react"
import { Sparkles, ExternalLink, Phone, User } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function Header() {
  const [isAuthorPopupOpen, setIsAuthorPopupOpen] = useState(false)

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-xl border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-[#FFD700] animate-pulse" />
                <div>
                  <h1 className="text-2xl font-bold text-[#FFD700] font-sans tracking-wide">INTERLOG</h1>
                  <p className="text-sm text-white/90 font-medium">20 YEARS ANNIVERSARY CELEBRATION</p>
                </div>
              </div>
            </div>

            <nav className="flex items-center gap-4">
              <Link
                href="https://interlogistics.com.vn/vi"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/30 hover:bg-[#FFD700]/20 text-white/90 hover:text-[#FFD700] transition-all duration-300 border border-white/20 hover:border-[#FFD700]/40 backdrop-blur-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span className="font-medium">Tìm hiểu Interlog</span>
              </Link>

              <Link
                href="https://interlogistics.com.vn/vi/lien-he"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/30 hover:bg-[#FFD700]/20 text-white/90 hover:text-[#FFD700] transition-all duration-300 border border-white/20 hover:border-[#FFD700]/40 backdrop-blur-sm"
              >
                <Phone className="w-4 h-4" />
                <span className="font-medium">Liên hệ</span>
              </Link>

              <button
                onClick={() => setIsAuthorPopupOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-black/30 hover:bg-[#FFD700]/20 text-white/90 hover:text-[#FFD700] transition-all duration-300 border border-white/20 hover:border-[#FFD700]/40 backdrop-blur-sm"
              >
                <User className="w-4 h-4" />
                <span className="font-medium">Tác giả</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Author Popup */}
      <Dialog open={isAuthorPopupOpen} onOpenChange={setIsAuthorPopupOpen}>
        <DialogContent className="bg-black/90 backdrop-blur-xl border-2 border-[#FFD700]/40 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-[#FFD700] text-center mb-4">Thông tin tác giả</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-4xl">💡</span>
              <div className="text-lg">
                <p className="text-white/90 mb-2">Phần mềm được thiết kế bởi</p>
                <p className="text-2xl font-bold text-[#FFD700]">VISA PLUS</p>
                <p className="text-lg text-white/90">(Đan Tuyên)</p>
              </div>
            </div>
            <div className="mt-6 p-4 bg-[#FFD700]/20 rounded-xl border border-[#FFD700]/40 backdrop-blur-sm">
              <p className="text-sm text-white/90 italic">Chương trình quay số may mắn kỷ niệm 20 năm INTERLOG</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
