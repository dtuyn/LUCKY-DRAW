"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Eye, EyeOff, Lock, Sparkles, Shield } from "lucide-react"

interface LoginScreenProps {
  onLogin: () => void
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [particles, setParticles] = useState<{ left: string; top: string; animationDelay: string; animationDuration: string }[]>([])
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    setParticles([...Array(30)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 3}s`,
      animationDuration: `${2 + Math.random() * 2}s`,
    })))
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Simulate loading delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 1000))

    if (password === "DANTUYEN") {
      onLogin()
    } else {
      setError("Mật khẩu không chính xác!")
      setPassword("")
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1B2A] via-[#0F2235] to-[#1A2B3D] text-white overflow-hidden relative">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating particles */}
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[#FFD700] rounded-full opacity-20 animate-pulse"
            style={p}
          />
        ))}

        {/* Gradient orbs */}
        <div className="absolute top-20 left-10 w-96 h-96 bg-[#FFD700]/5 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-20 right-10 w-80 h-80 bg-[#FFD700]/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1.5s" }}
        />
        <div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#FFD700]/3 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "3s" }}
        />

        {/* Geometric shapes */}
        <div
          className="absolute top-1/4 right-1/4 w-2 h-2 bg-[#FFD700]/30 rotate-45 animate-spin"
          style={{ animationDuration: "20s" }}
        />
        <div
          className="absolute bottom-1/3 left-1/3 w-3 h-3 bg-[#FFD700]/20 rotate-45 animate-spin"
          style={{ animationDuration: "15s", animationDirection: "reverse" }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="w-10 h-10 text-[#FFD700] animate-pulse" />
            <div className="relative">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-r from-[#FFD700] via-[#FFA500] to-[#FFD700] bg-clip-text text-transparent font-sans animate-glow">
                INTERLOG
              </h1>
              <div className="absolute inset-0 text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-[#FFD700]/20 blur-sm animate-pulse">
                INTERLOG
              </div>
            </div>
            <Sparkles className="w-10 h-10 text-[#FFD700] animate-pulse" />
          </div>
          <div className="relative">
            <p className="text-xl md:text-2xl font-bold text-gray-300 tracking-wide uppercase">
              20 Years Anniversary Celebration
            </p>
            <div className="absolute inset-0 text-xl md:text-2xl font-bold text-[#FFD700]/10 blur-sm">
              20 Years Anniversary Celebration
            </div>
          </div>
          <div className="mt-4 h-1 w-32 bg-gradient-to-r from-transparent via-[#FFD700] to-transparent mx-auto animate-pulse" />
        </div>

        {/* Login Card */}
        <Card className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl hover:shadow-[#FFD700]/20 transition-all duration-500 animate-slide-up">
          <CardContent className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FFD700]/20 rounded-full mb-4 border border-[#FFD700]/30">
                <Shield className="w-8 h-8 text-[#FFD700]" />
              </div>
              <h2 className="text-2xl font-bold text-[#FFD700] mb-2">Đăng Nhập Hệ Thống</h2>
              <p className="text-gray-400 text-sm">Nhập mật khẩu để truy cập chương trình quay số</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Mật khẩu
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu..."
                    className="w-full h-12 bg-white/10 border-2 border-white/20 text-white placeholder-gray-400 focus:border-[#FFD700] focus:ring-2 focus:ring-[#FFD700]/20 transition-all duration-300 pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#FFD700] transition-colors duration-200"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 text-sm animate-shake">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !password}
                className="w-full h-12 bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-[#0A1B2A] font-bold text-lg rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-[#0A1B2A]/30 border-t-[#0A1B2A] rounded-full animate-spin" />
                    Đang xác thực...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Đăng Nhập
                  </div>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">Chương trình quay số may mắn kỷ niệm 20 năm INTERLOG</p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <p className="text-sm text-gray-400">
            ©2025 <span className="text-[#FFD700] font-semibold">VISA PLUS</span>
          </p>
        </div>
      </div>

      {/* Custom Styles */}
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes glow {
          0%, 100% {
            text-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
          }
          50% {
            text-shadow: 0 0 40px rgba(255, 215, 0, 0.6);
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .animate-glow {
          animation: glow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
