"use client"
import { useEffect, useState, useRef } from "react"

interface WinnerPopupProps {
  isOpen: boolean
  winner: string | null
  prize: string | null
  onClose: () => void
  onContinue: () => void
}

export function WinnerPopup({ isOpen, winner, prize, onClose, onContinue }: WinnerPopupProps) {
  const [showFireworks, setShowFireworks] = useState(false)
  const applauseAudioRef = useRef<HTMLAudioElement | null>(null)
  const applauseTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isOpen) {
      setShowFireworks(true)

      // Play applause sound
      try {
        console.log("🎵 Creating applause audio...")
        const audio = new Audio()
        audio.preload = "auto"
        audio.volume = 0.8
        audio.src = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1.%20applause-7zKsfKuZotAEWBZ9OwTxVSSoV3YSfc.mp3"

        applauseAudioRef.current = audio

        // Add error handling
        audio.addEventListener("error", (e) => {
          console.error("🎵 Applause audio error:", e)
        })

        audio.addEventListener("canplaythrough", () => {
          console.log("🎵 Applause audio ready")
        })

        // Try to play
        const playPromise = audio.play()

        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              console.log("🎵 Applause playing successfully")
            })
            .catch((error) => {
              console.error("🎵 Applause play failed:", error)
            })
        }

        // Auto stop after 6 seconds
        applauseTimeoutRef.current = setTimeout(() => {
          if (applauseAudioRef.current) {
            applauseAudioRef.current.pause()
            applauseAudioRef.current.currentTime = 0
          }
        }, 6000)
      } catch (e) {
        console.error("🎵 Applause audio creation failed:", e)
      }
    } else {
      setShowFireworks(false)

      // Stop applause when popup closes
      if (applauseAudioRef.current) {
        applauseAudioRef.current.pause()
        applauseAudioRef.current.currentTime = 0
      }
      if (applauseTimeoutRef.current) {
        clearTimeout(applauseTimeoutRef.current)
      }
    }

    // Cleanup on unmount
    return () => {
      if (applauseAudioRef.current) {
        applauseAudioRef.current.pause()
        applauseAudioRef.current.currentTime = 0
      }
      if (applauseTimeoutRef.current) {
        clearTimeout(applauseTimeoutRef.current)
      }
    }
  }, [isOpen])

  const handleContinue = () => {
    // Stop applause when user clicks continue
    if (applauseAudioRef.current) {
      applauseAudioRef.current.pause()
      applauseAudioRef.current.currentTime = 0
    }
    if (applauseTimeoutRef.current) {
      clearTimeout(applauseTimeoutRef.current)
    }
    onContinue()
  }

  if (!isOpen || !winner || !prize) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
      {/* Fireworks Effect */}
      {showFireworks && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {/* Colorful dots scattered around */}
          {[...Array(30)].map((_, i) => (
            <div
              key={`dot-${i}`}
              className="absolute w-2 h-2 rounded-full animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                backgroundColor: ["#FFD700", "#FF6347", "#8A2BE2", "#FF1493", "#00CED1", "#32CD32"][
                  Math.floor(Math.random() * 6)
                ],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 1}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Winner Modal - Updated design to match the image */}
      <div className="bg-gradient-to-br from-yellow-400 via-yellow-300 to-yellow-500 p-8 rounded-3xl shadow-2xl text-center max-w-lg mx-4 border-4 border-yellow-600 relative">
        {/* Celebration Icons */}
        <div className="flex justify-center items-center mb-4">
          <span className="text-4xl mr-2">🎉</span>
          <span className="text-4xl">🎊</span>
        </div>

        {/* Title */}
        <h2 className="text-5xl font-extrabold text-black mb-6 font-sans">CHÚC MỪNG!</h2>

        {/* Subtitle */}
        <p className="text-xl text-black mb-6 font-semibold font-sans">Người may mắn trúng thưởng:</p>

        {/* Prize */}
        <div className="bg-yellow-200/80 rounded-2xl p-4 mb-6 border-2 border-yellow-700">
          <p className="text-2xl font-bold text-black font-sans">{prize}</p>
        </div>

        {/* Winner Name */}
        <div className="bg-yellow-100/90 rounded-2xl p-6 mb-8 border-2 border-yellow-700 shadow-inner">
          <p className="text-4xl font-extrabold text-black font-sans">{winner}</p>
        </div>

        {/* Decorative elements */}
        <div className="flex justify-center space-x-4 mb-6">
          <span className="text-3xl">⭐</span>
          <span className="text-3xl">🏆</span>
          <span className="text-3xl">⭐</span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleContinue}
          className="bg-black hover:bg-gray-800 text-yellow-400 px-8 py-4 rounded-full font-bold text-xl transition-all duration-300 transform hover:scale-105 shadow-xl font-sans border-2 border-yellow-400 flex items-center justify-center mx-auto"
        >
          Quay tiếp 🎯
        </button>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-black hover:text-gray-700 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full bg-yellow-200/70 hover:bg-yellow-200/90 transition-all duration-200"
        >
          ×
        </button>
      </div>
    </div>
  )
}
