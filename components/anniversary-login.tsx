"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Lock, Sparkles } from "lucide-react"

interface AnniversaryLoginProps {
  onLogin: () => void
}

export function AnniversaryLogin({ onLogin }: AnniversaryLoginProps) {
  const [particles, setParticles] = useState<{ left: string; top: string; animationDelay: string; animationDuration: string }[]>([])
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error" | "">("")

  useEffect(() => {
    setParticles([...Array(50)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 3}s`,
      animationDuration: `${2 + Math.random() * 2}s`,
    })))
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage("")
    setMessageType("")

    // Simulate loading delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    if (password.toUpperCase() === "DANTUYEN") {
      setMessage("Đăng nhập thành công!")
      setMessageType("success")
      // Gọi onLogin ngay lập tức để chuyển trang nhanh hơn
      onLogin()
    } else {
      setMessage("Mật khẩu không chính xác. Vui lòng thử lại!")
      setMessageType("error")
      setPassword("")
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/luckydraw/images/login-background.jpg')",
        }}
      >
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Animated Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-yellow-400/30 rounded-full animate-pulse"
            style={p}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          {/* Login Box */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
            {/* Glassmorphism Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-transparent to-yellow-600/10 rounded-3xl"></div>
            <div className="absolute inset-0 border border-yellow-400/30 rounded-3xl shadow-[0_0_50px_rgba(255,215,0,0.3)]"></div>

            <div className="relative z-10">
              {/* Header */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-6">
                  <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse mr-3" />
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg">
                    <Lock className="w-6 h-6 text-white" />
                  </div>
                  <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse ml-3" />
                </div>

                <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 mb-2 tracking-wide uppercase font-sans">
                  INTERLOG
                </h1>
                <p className="text-lg md:text-xl font-bold text-white/90 uppercase tracking-wider font-sans">
                  20 Years Anniversary
                </p>
                <p className="text-lg md:text-xl font-bold text-white/90 uppercase tracking-wider font-sans">
                  Celebration
                </p>

                <div className="mt-4 h-1 w-24 bg-gradient-to-r from-transparent via-yellow-400 to-transparent mx-auto rounded-full"></div>
              </div>

              {/* Login Form */}
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-3">
                  <Label
                    htmlFor="password"
                    className="text-white/90 font-semibold text-lg flex items-center gap-2 font-sans"
                  >
                    <Lock className="w-5 h-5 text-yellow-400" />
                    Mật khẩu
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu của bạn..."
                      className="w-full h-14 bg-white/10 border-2 border-white/30 text-white text-lg placeholder-white/50 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/30 transition-all duration-300 pr-12 rounded-xl backdrop-blur-sm font-sans"
                      required
                      disabled={isLoading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-yellow-400 transition-colors duration-200"
                      disabled={isLoading}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Message Display */}
                {message && (
                  <div
                    className={`p-4 rounded-xl border text-center font-semibold transition-all duration-300 font-sans ${
                      messageType === "success"
                        ? "bg-green-500/20 border-green-400/50 text-green-300"
                        : "bg-red-500/20 border-red-400/50 text-red-300"
                    }`}
                  >
                    {message}
                  </div>
                )}

                {/* Login Button */}
                <Button
                  type="submit"
                  disabled={isLoading || !password.trim()}
                  className="w-full h-14 bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold text-lg rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 border-2 border-yellow-500/50 font-sans"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 border-3 border-black/30 border-t-black rounded-full animate-spin"></div>
                      <span>Đang xác thực...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5" />
                      <span>Đăng nhập</span>
                    </div>
                  )}
                </Button>
              </form>

              {/* Additional Info */}
              <div className="mt-8 text-center">
                <p className="text-white/60 text-sm font-sans">Chương trình quay số may mắn</p>
                <p className="text-yellow-400/80 text-sm font-semibold font-sans">Kỷ niệm 20 năm thành lập INTERLOG</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - UPDATED */}
      <div className="absolute bottom-6 left-6 z-20">
        <div className="flex items-center gap-2 text-sm font-sans">
          <span className="text-base">💡</span>
          <span className="text-white/60 font-medium">
            Phần mềm được thiết kế bởi{" "}
            <span className="text-xl font-black text-yellow-400 tracking-wide drop-shadow-lg">VISA PLUS</span>
          </span>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800;900&display=swap');
        
        .font-sans {
          font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes glow {
          0%, 100% {
            box-shadow: 0 0 30px rgba(255, 215, 0, 0.3);
          }
          50% {
            box-shadow: 0 0 60px rgba(255, 215, 0, 0.6);
          }
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }

        /* Responsive adjustments */
        @media (max-width: 640px) {
          .backdrop-blur-xl {
            margin: 1rem;
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  )
}
