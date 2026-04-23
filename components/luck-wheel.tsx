"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback } from "react"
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

export function LuckWheel({
  participants,
  onSpinEnd,
  isSpinning,
  onSpinStart,
  onRemoveWinner,
  predeterminedWinner,
  selectedPrize,
}: LuckWheelProps) {
  const wheelRef = useRef<HTMLDivElement>(null)
  const [currentRotation, setCurrentRotation] = useState(0)
  const [isSpinningFast, setIsSpinningFast] = useState(false)
  const [totalRotation, setTotalRotation] = useState(0)
  const [audioEnabled, setAudioEnabled] = useState(true)

  const animationFrameRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)

  const segmentColors = [
    "#FF6347", // Tomato
    "#FF4500", // OrangeRed
    "#FF8C00", // DarkOrange
    "#FFD700", // Gold
    "#8A2BE2", // BlueViolet
    "#DA70D6", // Orchid
    "#FF1493", // DeepPink
    "#FF69B4", // HotPink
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
      setCurrentRotation((prev) => (prev - (deltaTime / 1000) * 2) % 360)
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

    const totalRotationValue = 5760 + randomStopAngle // 16 vòng + góc dừng
    setTotalRotation(totalRotationValue)

    // Cập nhật CSS custom property để animation biết dừng ở đâu
    if (wheelRef.current) {
      wheelRef.current.style.setProperty("--final-rotation", `${totalRotationValue}deg`)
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

      // *** FIX CHÍNH: LUÔN sử dụng predeterminedWinner nếu có ***
      if (predeterminedWinner) {
        console.log("✅ Using predetermined winner:", predeterminedWinner)
        onSpinEnd(predeterminedWinner) // Chỉ gọi callback để parent component xử lý
        setCurrentRotation(randomStopAngle)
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

      // Set rotation về vị trí cuối cùng thực tế
      setCurrentRotation(randomStopAngle)
    }, 10000)
  }

  return (
    <div className="relative w-[700px] h-[700px] sm:w-[800px] sm:h-[800px] lg:w-[900px] lg:h-[900px] xl:w-[1000px] xl:h-[1000px] flex items-center justify-center">
      {/* Wheel Container */}
      <div
        ref={wheelRef}
        className={cn(
          "relative w-full h-full rounded-full shadow-2xl border-2 border-gold-accent sm:border-3 lg:border-4",
          isSpinningFast && "animate-spin-wheel-fast",
        )}
        style={
          {
            transform: isSpinningFast ? undefined : `rotate(${currentRotation}deg)`,
            "--final-rotation": `${totalRotation}deg`,
          } as React.CSSProperties
        }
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

              // Text position - adjust based on number of participants
              const textRadius = participants.length > 12 ? 150 : 180
              const textX = 250 + textRadius * Math.cos(midAngle)
              const textY = 250 + textRadius * Math.sin(midAngle)
              const textAngle = (midAngle * 180) / Math.PI

              // Dynamic font size based on number of participants
              const fontSize =
                participants.length > 20 ? 14 : participants.length > 15 ? 16 : participants.length > 10 ? 18 : 20

              // Highlight the predetermined winner if available
              const isWinner = participant === predeterminedWinner
              const fillColor = isWinner
                ? "#FFD700" // Gold color for winner
                : segmentColors[index % segmentColors.length]

              return (
                <g key={index}>
                  <path d={pathData} fill={fillColor} stroke="#ffffff" strokeWidth="2" />
                  <text
                    x={textX}
                    y={textY}
                    fill="white"
                    fontSize={fontSize}
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textAngle > 90 && textAngle < 270 ? textAngle + 180 : textAngle}, ${textX}, ${textY})`}
                    style={{
                      textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                      filter: "drop-shadow(1px 1px 2px rgba(0,0,0,0.8))",
                      fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                    }}
                  >
                    {participant}
                  </text>
                </g>
              )
            })}
          </svg>
        )}

        {/* Central Circle - New Sunburst Design */}
        <div className="absolute inset-[35%] sm:inset-[37%] lg:inset-[39%] xl:inset-[41%] rounded-full flex items-center justify-center">
          <button
            onClick={handleSpin}
            disabled={participants.length === 0 || isSpinning}
            className={cn(
              "relative rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105",
              "w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-52 lg:h-52 xl:w-60 xl:h-60",
              "flex items-center justify-center overflow-hidden",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100",
              isSpinning && "animate-pulse",
            )}
            style={{
              background: `
                radial-gradient(circle at center, 
                  rgba(255,255,255,1) 0%, 
                  rgba(255,255,255,1) 30%, 
                  rgba(255,215,0,0.3) 50%, 
                  rgba(255,215,0,0.1) 70%, 
                  transparent 100%
                ),
                conic-gradient(from 0deg,
                  #FF6B6B 0deg,
                  #FF8E53 20deg,
                  #FF6B9D 40deg,
                  #C44569 60deg,
                  #F8B500 80deg,
                  #FF6B6B 100deg,
                  #4ECDC4 120deg,
                  #45B7D1 140deg,
                  #96CEB4 160deg,
                  #FFEAA7 180deg,
                  #DDA0DD 200deg,
                  #98D8C8 220deg,
                  #F7DC6F 240deg,
                  #BB8FCE 260deg,
                  #85C1E9 280deg,
                  #F8C471 300deg,
                  #EC7063 320deg,
                  #AF7AC5 340deg,
                  #FF6B6B 360deg
                )
              `,
            }}
          >
            {/* Sunburst rays effect */}
            <div className="absolute inset-0 rounded-full overflow-hidden">
              {[...Array(60)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-0.5 bg-gradient-to-r from-transparent via-white to-transparent opacity-60"
                  style={{
                    height: "50%",
                    top: "50%",
                    left: "50%",
                    transformOrigin: "0 0",
                    transform: `rotate(${i * 6}deg) translateX(-50%)`,
                  }}
                />
              ))}
            </div>

            {/* Concentric circles */}
            <div className="absolute inset-2 rounded-full border-4 border-white/30"></div>
            <div className="absolute inset-4 rounded-full border-2 border-white/20"></div>
            <div className="absolute inset-6 rounded-full border border-white/10"></div>

            {/* Center white circle with logo */}
            <div className="relative z-10 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gold-accent">
              <img
                src="/images/20namlogo.png"
                alt="INTERLOG 20 Years Logo"
                className={cn(
                  "w-full h-full object-contain p-1 transition-all duration-300",
                  isSpinning && "opacity-70",
                )}
              />
            </div>

            {/* Rotating animation overlay when spinning */}
            {isSpinning && (
              <div
                className="absolute inset-0 rounded-full animate-spin"
                style={{
                  background: `conic-gradient(from 0deg,
                    transparent 0deg,
                    rgba(255,215,0,0.3) 90deg,
                    transparent 180deg,
                    rgba(255,215,0,0.3) 270deg,
                    transparent 360deg
                  )`,
                  animationDuration: "2s",
                }}
              />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
