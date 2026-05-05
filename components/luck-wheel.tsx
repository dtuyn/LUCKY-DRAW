"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"

interface LuckWheelProps {
  participants: string[]
  onSpinEnd: (winner: string) => void
  isSpinning: boolean
  onSpinStart: () => void
  onRemoveWinner: (winner: string) => void
  predeterminedWinner?: string | null
  selectedPrize?: string | null // Thêm prop để kiểm tra giải thưởng đã chọn
}

function LuckWheelComponent({
  participants,
  onSpinEnd,
  isSpinning,
  onSpinStart,
  onRemoveWinner,
  predeterminedWinner,
  selectedPrize,
}: LuckWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null)
  const currentRotationRef = useRef(0)
  const [isSpinningFast, setIsSpinningFast] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)

  const animationFrameRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)

  const segmentColors = [
    "#29928c", // WR1 Primary Teal
    "#52ffa0", // WR1 Bright Green
    "#2dc1ac", // WR1 Mid Teal
    "#0a956e", // WR1 Dark Green
    "#2de8cd", // WR1 Light Cyan
    "#1a7772", // WR1 Deep Teal (Contrast)
    "#97ffd2", // WR1 Pale Mint
    "#2fd3bf", // WR1 Cyan
  ]

  const numSegments = participants.length > 0 ? participants.length : 8
  const segmentAngle = 360 / numSegments

  // Function to start continuous slow counter-clockwise spin
  const startContinuousSpin = useCallback(() => {
    const animate = (time: DOMHighResTimeStamp) => {
      if (!lastTimeRef.current) lastTimeRef.current = time
      const deltaTime = time - lastTimeRef.current
      lastTimeRef.current = time

      // Rotate counter-clockwise at a very slow speed (2 degrees per second)
      currentRotationRef.current = (currentRotationRef.current - (deltaTime / 1000) * 2) % 360
      if (wheelRef.current) {
        wheelRef.current.style.transform = `translateZ(0) rotate(${currentRotationRef.current}deg)`
      }
      animationFrameRef.current = requestAnimationFrame(animate)
    }
    animationFrameRef.current = requestAnimationFrame(animate)
  }, [])

  const stopContinuousSpin = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
    lastTimeRef.current = 0
  }, [])

  useEffect(() => {
    if (!isSpinning && !isSpinningFast) {
      startContinuousSpin()
    } else {
      stopContinuousSpin()
    }
    return () => stopContinuousSpin()
  }, [isSpinning, isSpinningFast, startContinuousSpin, stopContinuousSpin])

  const createSuspenseMusic = useCallback(() => {
    if (!audioEnabled) {
      return null
    }

    try {
      const audio = new Audio()

      // Set up error handler first
      audio.addEventListener("error", (e) => {
        setAudioEnabled(false)
      })

      // Set up success handlers
      audio.addEventListener("canplay", () => {})

      audio.addEventListener("play", () => {})

      // Configure audio
      audio.volume = 0.7
      audio.loop = false
      audio.preload = "auto"

      // Set source
      audio.src = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2.%20nhac%20xs-Gm7OKUPHWGRRoihqE5OGsqw8KVu4V0.MP3"

      // Try to play with timeout fallback
      const playWithTimeout = () => {
        const playPromise = audio.play()

        if (playPromise !== undefined) {
          // Set a timeout to disable audio if it takes too long
          const timeoutId = setTimeout(() => {
            setAudioEnabled(false)
          }, 2000)

          playPromise
            .then(() => {
              clearTimeout(timeoutId)
            })
            .catch((error) => {
              clearTimeout(timeoutId)
              setAudioEnabled(false)
            })
        }
      }

      // Try to play immediately or on canplay
      if (audio.readyState >= 3) {
        playWithTimeout()
      } else {
        audio.addEventListener("canplay", playWithTimeout, { once: true })

        // Fallback: disable audio if it doesn't load within 3 seconds
        setTimeout(() => {
          if (audio.readyState === 0) {
            setAudioEnabled(false)
          }
        }, 3000)
      }

      return audio
    } catch (e) {
      setAudioEnabled(false)
      return null
    }
  }, [audioEnabled])

  // FIXED: Sửa lại hàm handleSpin để kiểm tra giải thưởng đã chọn
  const handleSpin = () => {
    // Kiểm tra xem đã chọn giải thưởng chưa
    if (!selectedPrize) {
      alert("⚠️ Vui lòng chọn một giải thưởng trước khi quay!")
      return // Dừng ngay, không cho quay
    }

    if (participants.length === 0 || isSpinning) return

    console.log("🎯 Starting spin with predetermined winner:", predeterminedWinner)
    console.log("Selected participants:", participants)
    onSpinStart()
    stopContinuousSpin()
    setIsSpinningFast(true)

    // Tạo rotation ngẫu nhiên để bánh xe dừng ở vị trí khác nhau mỗi lần
    let randomStopAngle = Math.floor(Math.random() * 360)

    // Nếu có người trúng giải đã được cơ cấu, tính toán góc dừng để bánh xe dừng ở vị trí của người đó
    if (predeterminedWinner) {
      // Đảm bảo người trúng giải có trong danh sách
      let winnerIndex = participants.indexOf(predeterminedWinner)

      // Nếu không tìm thấy người trúng giải trong danh sách, thêm họ vào
      if (winnerIndex === -1) {
        console.error(
          `Predetermined winner ${predeterminedWinner} not found in participants list. This should not happen.`,
        )
        // Sử dụng vị trí ngẫu nhiên
        winnerIndex = Math.floor(Math.random() * participants.length)
      }

      // Tính toán góc giữa của segment chứa người trúng giải
      const segmentMiddleAngle = (winnerIndex * segmentAngle + segmentAngle / 2) % 360
      // Điều chỉnh góc dừng để bánh xe dừng ở vị trí của người trúng giải
      // Thêm một góc ngẫu nhiên nhỏ để tạo cảm giác tự nhiên
      const randomOffset = Math.random() * (segmentAngle * 0.6) - segmentAngle * 0.3 // Offset +/- 30% của segmentAngle
      randomStopAngle = (360 - segmentMiddleAngle + 90 + randomOffset) % 360
      console.log(
        `Predetermined winner: ${predeterminedWinner}, index: ${winnerIndex}, segment angle: ${segmentAngle}, middle angle: ${segmentMiddleAngle}, stop angle: ${randomStopAngle}`,
      )
    }

    const currentRot = currentRotationRef.current
    let diff = (randomStopAngle - currentRot) % 360
    if (diff < 0) diff += 360
    const totalRotationValue = currentRot + diff + 5760 // 16 full rotations + target angle

    // Cập nhật CSS transform và transition trực tiếp trên DOM
    if (wheelRef.current) {
      wheelRef.current.style.transition = "transform 10s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
      wheelRef.current.style.transform = `translateZ(0) rotate(${totalRotationValue}deg)`
    }

    // Phát nhạc quay số (nếu có thể)
    const spinningAudio = createSuspenseMusic()

    // Sau 10 giây, dừng và tính winner
    setTimeout(() => {
      console.log("🏆 Spin completed!")

      // Dừng nhạc quay số (nếu có)
      if (spinningAudio) {
        try {
          spinningAudio.pause()
          spinningAudio.currentTime = 0
        } catch (e) {}
      }

      setIsSpinningFast(false)

      if (wheelRef.current) {
        wheelRef.current.style.transition = "none"
        currentRotationRef.current = totalRotationValue % 360
        wheelRef.current.style.transform = `translateZ(0) rotate(${currentRotationRef.current}deg)`
      }

      // *** FIX CHÍNH: LUÔN sử dụng predeterminedWinner nếu có ***
      if (predeterminedWinner) {
        console.log("✅ Using predetermined winner:", predeterminedWinner)
        onSpinEnd(predeterminedWinner) // Chỉ gọi callback để parent component xử lý
        return // QUAN TRỌNG: return ngay để không chạy code random bên dưới
      }

      // Chỉ chạy code này nếu KHÔNG có predeterminedWinner (tức là Giải Khuyến khích)
      console.log("🎲 No predetermined winner, calculating random winner...")

      // Tính toán vị trí cuối cùng của bánh xe
      const finalRotation = randomStopAngle % 360
      // Vị trí tương đối của mũi tên trên bánh xe
      const pointerPositionOnWheel = (360 - finalRotation) % 360
      // Điều chỉnh vị trí mũi tên để so sánh với segments (cộng 90° để offset)
      const adjustedPointerPosition = (pointerPositionOnWheel + 90) % 360
      // Tìm segment chứa vị trí mũi tên
      const winningSegmentIndex = Math.floor(adjustedPointerPosition / segmentAngle) % participants.length
      const actualWinner = participants[winningSegmentIndex]

      console.log(
        "Final rotation:",
        finalRotation,
        "Pointer position on wheel:",
        pointerPositionOnWheel,
        "Adjusted pointer position:",
        adjustedPointerPosition,
        "Segment angle:",
        segmentAngle,
        "Winner index:",
        winningSegmentIndex,
        "Winner:",
        actualWinner,
      )

      onSpinEnd(actualWinner) // Chỉ gọi callback để parent component xử lý
    }, 10000)
  }

  return (
    <div className="flex flex-col items-center max-w-full">
      {/* Container */}
      <div className="relative w-[340px] h-[340px] sm:w-[450px] sm:h-[450px] md:w-[500px] md:h-[500px] lg:w-[600px] lg:h-[600px] xl:w-[680px] xl:h-[680px] flex items-center justify-center flex-shrink-0">
      {/* Wheel Container */}
      <div
        ref={wheelRef}
        className={cn(
          "relative w-full h-full rounded-full shadow-2xl border-2 border-gold-accent sm:border-3 lg:border-4"
        )}
        style={{
          willChange: "transform",
          transform: "translateZ(0)",
        }}
      >
        {participants.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800/70 text-white text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold rounded-full px-4 text-center font-sans">
            Chưa có danh sách người tham gia
          </div>
        ) : (
          <svg className="w-full h-full" viewBox="0 0 500 500">
            {participants.map((participant, index) => {
              const startAngle = (index * segmentAngle - 90) * (Math.PI / 180)
              const endAngle = ((index + 1) * segmentAngle - 90) * (Math.PI / 180)
              const midAngle = (startAngle + endAngle) / 2

              const x1 = 250 + 250 * Math.cos(startAngle)
              const y1 = 250 + 250 * Math.sin(startAngle)
              const x2 = 250 + 250 * Math.cos(endAngle)
              const y2 = 250 + 250 * Math.sin(endAngle)

              const largeArcFlag = segmentAngle > 180 ? 1 : 0

              const pathData = [`M 250 250`, `L ${x1} ${y1}`, `A 250 250 0 ${largeArcFlag} 1 ${x2} ${y2}`, `Z`].join(
                " ",
              )

              // Dynamic font size based on number of participants (smaller to fit better)
              const fontSize =
                participants.length > 50 ? 9 : participants.length > 30 ? 10 : participants.length > 15 ? 12 : 14

              // Fixed text radius at exact middle of available space (radius ~100 to 250 -> middle is 175)
              const textRadius = 175
              const textX = 250 + textRadius * Math.cos(midAngle)
              const textY = 250 + textRadius * Math.sin(midAngle)
              const textAngle = (midAngle * 180) / Math.PI

              // Hide predetermined winner by assigning normal colors.
              const fillColor = segmentColors[index % segmentColors.length]

              // Truncate long names to prevent spilling out of the wheel
              // Available width is ~140px. Average char width is roughly fontSize * 0.55
              const maxChars = Math.max(10, Math.floor(140 / (fontSize * 0.55)))
              const displayName = participant.length > maxChars 
                ? participant.substring(0, maxChars - 2) + ".." 
                : participant

              return (
                <g key={index}>
                  <path d={pathData} fill={fillColor} stroke="#ffffff" strokeWidth="2" />
                  <text
                    x={textX}
                    y={textY}
                    fill="white"
                    stroke="rgba(0,0,0,0.7)"
                    strokeWidth={fontSize > 12 ? "2.5" : "1.5"}
                    fontSize={fontSize}
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textAngle > 90 && textAngle < 270 ? textAngle + 180 : textAngle}, ${textX}, ${textY})`}
                    style={{
                      paintOrder: "stroke fill",
                      fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                    }}
                  >
                    {displayName}
                  </text>
                </g>
              )
            })}
          </svg>
        )}

        {/* Central Circle - New Sunburst Design */}
        <div className="absolute inset-[33%] sm:inset-[35%] lg:inset-[37%] xl:inset-[38%] rounded-full flex items-center justify-center">
          <button
            onClick={handleSpin}
            disabled={participants.length === 0 || isSpinning}
            className={cn(
              "relative rounded-full shadow-[0_0_30px_rgba(41,146,139,0.5)] hover:shadow-[0_0_50px_rgba(82,193,182,0.7)] transition-all duration-500 transform hover:scale-105",
              "w-full h-full",
              "flex items-center justify-center overflow-hidden cursor-pointer",
              "disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-[0_0_50px_rgba(41,146,139,0.5)]",
              "border-[3px] border-[rgba(82,193,182,0.3)] hover:border-[rgba(82,193,182,0.6)]",
            )}
            style={{
              background: `linear-gradient(135deg, rgba(6,14,13,0.95) 0%, rgba(26,107,102,0.85) 50%, rgba(36,173,160,0.6) 100%)`,
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          >
            {/* Glowing ambient orb behind logo */}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(82,193,182,0.4)_0%,transparent_70%)] opacity-90" />

            {/* Refined concentric rings for technical aesthetic */}
            <div className="absolute inset-3 sm:inset-4 rounded-full border border-white/20 border-dashed" />
            <div className="absolute inset-6 sm:inset-8 rounded-full border border-[rgba(82,193,182,0.4)]" />

            {/* Glowing sweep effect default */}
            <div className="absolute inset-0 rounded-full opacity-30 animate-spin" style={{ background: "conic-gradient(from 0deg, transparent 0deg, transparent 180deg, rgba(255,255,255,0.4) 360deg)", animationDuration: "5s" }} />

            {/* Center Logo */}
            <div className="relative z-10 w-[75%] h-[75%] flex items-center justify-center">
              <img
                src="/luckydraw/logo-wr1-white.png"
                alt="WR1 Logo"
                className={cn(
                  "w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(82,193,182,0.8)] transition-all duration-300",
                  isSpinning && "opacity-80 scale-95",
                )}
              />
            </div>

            {/* High-speed spin rings Overlay */}
            {isSpinning && (
              <div
                className="absolute inset-0 rounded-full animate-spin"
                style={{
                  background: `conic-gradient(from 0deg,
                    transparent 0deg,
                    rgba(82,193,182,0.8) 90deg,
                    transparent 180deg,
                    rgba(82,193,182,0.8) 270deg,
                    transparent 360deg
                  )`,
                  animationDuration: "1s",
                }}
              />
            )}
          </button>
        </div>
      </div>
    </div>
    </div>
  )
}

// Bọc memo để ngăn re-render khi parent state thay đổi không liên quan
export const LuckWheel = React.memo(LuckWheelComponent)
