"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { LuckWheel } from "@/components/luck-wheel"
import { ParticipantList } from "@/components/participant-list"
import { Header } from "@/components/header"
import { AnniversaryLogin } from "@/components/anniversary-login"
import { Upload, FileSpreadsheet, Users, Trophy, Sparkles, Trash2, AlertCircle, CheckCircle2 } from "lucide-react"
import * as XLSX from "xlsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

// Import the new WinnerPopup component
import { WinnerPopup } from "@/components/winner-popup"
import { AdminPanel } from "@/components/admin-panel"
import type { PrizeConfig } from "@/lib/types"

const DEFAULT_PRIZE_CONFIGS: PrizeConfig[] = [
  { id: 'khuyenkhich', name: 'Giải Khuyến khích', isPredetermined: false, excelCell: '' },
  { id: 'ba3', name: 'Giải Ba lần 3', isPredetermined: true, excelCell: 'B31' },
  { id: 'ba2', name: 'Giải Ba lần 2', isPredetermined: true, excelCell: 'B4' },
  { id: 'ba1', name: 'Giải Ba lần 1', isPredetermined: true, excelCell: 'B21' },
  { id: 'nhi', name: 'Giải Nhì', isPredetermined: true, excelCell: 'B53' },
  { id: 'nhat', name: 'Giải Nhất', isPredetermined: true, excelCell: 'B40' },
]

export default function HomePage() {
  // ALL HOOKS MUST BE DECLARED FIRST, BEFORE ANY CONDITIONAL LOGIC
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [participants, setParticipants] = useState<string[]>([])
  const [isSpinning, setIsSpinning] = useState(false)
  const [lastWinner, setLastWinner] = useState<string | null>(null)
  const [lastPrizeName, setLastPrizeName] = useState<string | null>(null)
  const [selectedPrize, setSelectedPrize] = useState<string | null>(null)
  
  // Dynamic prize config state
  const [prizeConfigs, setPrizeConfigs] = useState<PrizeConfig[]>(DEFAULT_PRIZE_CONFIGS)
  const [mappedWinners, setMappedWinners] = useState<Record<string, string[]>>({})
  
  const [excludedParticipants, setExcludedParticipants] = useState<string[]>([])
  const [rawExcelData, setRawExcelData] = useState<any[][]>([])
  const [predeterminedWinner, setPredeterminedWinner] = useState<string | null>(null)
  const [khuyenKhichParticipants, setKhuyenKhichParticipants] = useState<string[]>([])
  const [winnersList, setWinnersList] = useState<{name: string, prize: string}[]>([])

  // Reset Modal States
  const [isResetModalOpen, setIsResetModalOpen] = useState(false)
  const [resetConfirmation, setResetConfirmation] = useState("")

  // Notification Dialog States
  const [messageDialog, setMessageDialog] = useState<{isOpen: boolean, title: string, message: React.ReactNode, type: 'error'|'success'}>({
    isOpen: false,
    title: "",
    message: "",
    type: "success"
  })

  // Helper for showing unified messages
  const showMessage = (title: string, message: React.ReactNode, type: 'error'|'success' = 'success') => {
    setMessageDialog({ isOpen: true, title, message, type })
  }

  // New state for controlling the winner popup
  const [showWinnerPopup, setShowWinnerPopup] = useState(false)
  const [actualWinner, setActualWinner] = useState<string | null>(null)
  const [actualPrize, setActualPrize] = useState<string | null>(null)
  const [particles, setParticles] = useState<{ left: string; top: string; animationDelay: string; animationDuration: string }[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Tải cấu hình từ localStorage nếu có
    try {
      const saved = localStorage.getItem('vpp_prize_configs')
      if (saved) {
        setPrizeConfigs(JSON.parse(saved))
      }

      // Khôi phục trạng thái danh sách người chơi (nếu bị F5, rớt mạng)
      const savedParts = localStorage.getItem('vpp_participants')
      if (savedParts) setParticipants(JSON.parse(savedParts))

      const savedExcluded = localStorage.getItem('vpp_excluded')
      if (savedExcluded) setExcludedParticipants(JSON.parse(savedExcluded))

      const savedKhuyenKhich = localStorage.getItem('vpp_khuyenkhich')
      if (savedKhuyenKhich) setKhuyenKhichParticipants(JSON.parse(savedKhuyenKhich))

      const savedMapped = localStorage.getItem('vpp_mapped_winners')
      if (savedMapped) setMappedWinners(JSON.parse(savedMapped))

      const savedWinnersList = localStorage.getItem('vpp_winners_list')
      if (savedWinnersList) setWinnersList(JSON.parse(savedWinnersList))
    } catch (e) {
      console.warn("Could not load saved state", e)
    }

    setParticles([...Array(15)].map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 3}s`,
      animationDuration: `${2 + Math.random() * 2}s`,
    })))
  }, [])

  // Tự động Lưu trạng thái mỗi khi có sự thay đổi về danh sách người chơi
  useEffect(() => {
    if (participants.length > 0) {
      localStorage.setItem('vpp_participants', JSON.stringify(participants))
      localStorage.setItem('vpp_excluded', JSON.stringify(excludedParticipants))
      localStorage.setItem('vpp_khuyenkhich', JSON.stringify(khuyenKhichParticipants))
      localStorage.setItem('vpp_mapped_winners', JSON.stringify(mappedWinners))
    }
  }, [participants, excludedParticipants, khuyenKhichParticipants, mappedWinners])

  // Tự động lưu states cho liên quan đến winners
  useEffect(() => {
    // Luôn lưu, kể cả khi rỗng, để có thể xoá all
    localStorage.setItem('vpp_winners_list', JSON.stringify(winnersList))
  }, [winnersList])

  const handleSaveConfig = (newConfigs: PrizeConfig[]) => {
    setPrizeConfigs(newConfigs)
    localStorage.setItem('vpp_prize_configs', JSON.stringify(newConfigs))
    showMessage("Đã Lưu Cấu Hình", "Cấu hình giải thưởng đã được lưu thành công! Vui lòng tải lại danh sách Excel nếu có thay đổi đến vị trí các ô khai báo.", "success")
  }

  // Xóa hàm extractNameAfterColon và thay thế bằng hàm đơn giản hơn
  const extractName = (text: string): string => {
    if (!text) return ""
    return String(text).trim()
  }

  const handleFileUpload = () => {
    fileInputRef.current?.click()
  }

  // Xoá getCorrectWinner vì wheelWinner đã đảm bảo tính đúng đắn

  // Sửa lại hàm handleFileChange để ẩn thông tin cơ cấu
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: "array" })

      // Get the first worksheet
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]

      // Convert worksheet to JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
      setRawExcelData(jsonData as any[][])

      // Debug info - CHỈ LOG RA CONSOLE, KHÔNG HIỂN THỊ CHO USER
      console.log("Đang phân tích file Excel theo cấu trúc mới...")
      console.log("Lấy dữ liệu từ cột D để xem các giải đã được cơ cấu")
      console.log("Lấy tên người trúng thưởng từ các vị trí cụ thể trong cột B:")
      console.log("- Giải Nhất: B40")
      console.log("- Giải Nhì: B53")
      console.log("- Giải Ba lần 1: B21")
      console.log("- Giải Ba lần 2: B4")
      console.log("- Giải Ba lần 3: B31")

      // Lấy danh sách người tham gia bằng mảng jsonData để tự động bỏ qua cột rỗng như code cũ
      const participantNames: string[] = []
      for (let i = 0; i < jsonData.length; i++) {
        const row = jsonData[i] as any[]
        if (row && row[1] && typeof row[1] === "string" && row[1].trim()) {
          participantNames.push(row[1].trim())
        }
      }

      if (participantNames.length === 0) {
        showMessage("Lỗi Dữ Liệu", "Không tìm thấy dữ liệu tên khách mời trong file bạn vừa tải. Vui lòng kiểm tra lại nội dung file Excel.", "error")
        return
      }

      console.log(`Đã tìm thấy ${participantNames.length} người tham gia từ file`)

      // Extract predetermined winners from specific cells based on config
      const excluded: string[] = []
      const newMappedWinners: Record<string, string[]> = {}

      prizeConfigs.forEach(prize => {
        if (prize.isPredetermined && prize.excelCell) {
          const rangeMatch = prize.excelCell.match(/^([a-zA-Z]+)(\d+)-([a-zA-Z]+)(\d+)$/)
          const singleMatch = prize.excelCell.match(/^([a-zA-Z]+)(\d+)$/)
          
          const possibleWinners: string[] = []

          if (rangeMatch) {
            const startRow = parseInt(rangeMatch[2], 10) - 1
            const endRow = parseInt(rangeMatch[4], 10) - 1
            const minRow = Math.min(startRow, endRow)
            const maxRow = Math.max(startRow, endRow)

            for (let r = minRow; r <= maxRow; r++) {
              // Luôn lấy index 1 (cột thứ 2 có dữ liệu) để đồng nhất với danh sách participantNames!
              if (jsonData[r] && jsonData[r][1]) {
                const val = String(jsonData[r][1]).trim()
                if (val && !possibleWinners.includes(val)) {
                  possibleWinners.push(val)
                  excluded.push(val)
                }
              }
            }
          } else if (singleMatch) {
            const rowIdx = parseInt(singleMatch[2], 10) - 1
            if (jsonData[rowIdx] && jsonData[rowIdx][1]) {
              const val = String(jsonData[rowIdx][1]).trim()
              if (val) {
                possibleWinners.push(val)
                excluded.push(val)
              }
            }
          }

          if (possibleWinners.length > 0) {
            newMappedWinners[prize.id] = possibleWinners
            console.log(`Giải ${prize.name} (${prize.excelCell}): [${possibleWinners.join(", ")}]`)
          }
        }
      })

      console.log(`Tổng cộng ${excluded.length} người đã được cơ cấu giải`)

      // Update state with extracted winners
      setMappedWinners(newMappedWinners)

      console.log("Extracted winners from specific Excel cells:", newMappedWinners)

      // Create list for Giải Khuyến khích (all participants except predetermined winners)
      const khuyenKhichList = participantNames.filter((name) => !excluded.includes(name))
      console.log(
        `Danh sách Giải Khuyến khích: ${khuyenKhichList.length} người (tất cả trừ những người đã được cơ cấu)`,
      )

      // Check if predetermined winners exist in participant list
      const missingWinners: string[] = []
      Object.entries(newMappedWinners).forEach(([prizeId, winnersArray]) => {
        winnersArray.forEach(winnerName => {
          if (winnerName && !participantNames.includes(winnerName)) {
            const pName = prizeConfigs.find(p => p.id === prizeId)?.name
            missingWinners.push(`${pName}: ${winnerName}`)
          }
        })
      })

      if (missingWinners.length > 0) {
        const warningMsg = `Cảnh báo: Một số người trúng giải cơ cấu không có trong danh sách người tham gia:\n${missingWinners.join("\n")}`
        console.warn(warningMsg) // CHỈ LOG, KHÔNG ALERT
      }

      setExcludedParticipants(excluded)
      setParticipants(participantNames)
      setKhuyenKhichParticipants(khuyenKhichList)
      setLastWinner(null)
      setSelectedPrize(null)
      setPredeterminedWinner(null)

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }

      // CHỈ HIỂN THỊ SỐ LƯỢNG NGƯỜI THAM GIA, KHÔNG NHẮC ĐẾN GIẢI CƠ CẤU
      showMessage(
        "Tải Dữ Liệu Thành Công", 
        <>
          <p className="mb-2"><strong>Tổng cộng:</strong> {participantNames.length} người tham gia được nhận diện.</p>
          <p>🎯 Đã sẵn sàng để bắt đầu quay thưởng!</p>
        </>, 
        "success"
      )
    } catch (error) {
      console.error("Error reading Excel file:", error)
      showMessage("Lỗi Khi Đọc File", "Có lỗi xảy ra khi đọc file Excel. Vui lòng kiểm tra lại định dạng file của bạn.", "error")
    }
  }

  // Pre-calculate predetermined winner whenever prize selection or candidates change
  useEffect(() => {
    const prizeConfig = prizeConfigs.find((p) => p.id === selectedPrize)
    if (prizeConfig?.isPredetermined && selectedPrize) {
      const candidates = mappedWinners[selectedPrize] || []
      if (candidates.length > 0) {
        // Chỉ chọn mới nếu chưa có, hoặc predeterminedWinner hiện tại không còn trong list (do đã bị xoá lúc nãy)
        if (!predeterminedWinner || !candidates.includes(predeterminedWinner)) {
          const randomIndex = Math.floor(Math.random() * candidates.length)
          setPredeterminedWinner(candidates[randomIndex])
        }
      } else {
        setPredeterminedWinner(null)
      }
    } else {
      setPredeterminedWinner(null)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPrize, mappedWinners])

  const handleSpinStart = () => {
    if (!selectedPrize) {
      showMessage(
        "Chưa Chọn Giải Thưởng", 
        "Bạn quên chưa chọn Loại Giải Thưởng mất rồi! Vui lòng bấm vào ô chọn giải thưởng bên trái màn hình trước khi bắt đầu Vòng quay.", 
        "error"
      )
      return
    }

    const prizeConfig = prizeConfigs.find(p => p.id === selectedPrize)

    // Nếu giải cơ cấu nhưng hết người (quay hết range), log ra và để null để vòng quay tự random
    if (prizeConfig?.isPredetermined && !predeterminedWinner) {
      console.log(`Tiếp tục quay ${prizeConfig.name} nhưng đã hết người trong cấu hình, tự động fallback quay random...`)
    }

    // Thêm người trúng giải vào danh sách nếu họ chưa có ở vòng quay
    if (predeterminedWinner && !participants.includes(predeterminedWinner)) {
      setParticipants((prev) => [...prev, predeterminedWinner])
    }

    console.log("=== BẮT ĐẦU QUAY, PREDETERMINED WINNER ===:", predeterminedWinner)
    setLastWinner(null)
    setLastPrizeName(null)
    setIsSpinning(true)
  }

  // Modified handleSpinEnd to correctly manage remaining participants
  const handleSpinEnd = (wheelWinner: string) => {
    setIsSpinning(false)

    // Sử dụng wheelWinner từ vòng quay, nó đã được LuckWheel quyết định
    const finalWinner = wheelWinner
    const prizeConfig = prizeConfigs.find(p => p.id === selectedPrize)

    // Lấy tên hiện tại của giải thưởng cho actualPrize
    const currentPrizeName = prizeConfig?.name || selectedPrize
    
    // Nếu giải thưởng là từ range cấu hình -> Loại người trúng khởi mappedWinners
    setMappedWinners((prev) => {
      const newMap = { ...prev }
      if (selectedPrize && newMap[selectedPrize]) {
         newMap[selectedPrize] = newMap[selectedPrize].filter(w => w !== finalWinner)
      }
      return newMap
    })

    console.log("=== HANDLE SPIN END ===")
    console.log("Wheel winner (Final):", finalWinner)
    console.log("Selected prize:", currentPrizeName)

    setActualWinner(finalWinner)
    setActualPrize(currentPrizeName)
    setShowWinnerPopup(true)
    setLastWinner(finalWinner)
    setLastPrizeName(currentPrizeName)
  }

  const handleRemoveWinner = (winner: string) => {
    if (actualPrize && winner) {
      setWinnersList((prev) => [...prev, { name: winner, prize: actualPrize }])
    }
    
    setParticipants((prev) => prev.filter((participant) => participant !== winner))
    setKhuyenKhichParticipants((prev) => prev.filter((participant) => participant !== winner))
    setShowWinnerPopup(false)
    setActualWinner(null)
    setActualPrize(null)
    // Giữ lại state lastWinner và lastPrizeName để hiển thị banner chúc mừng bên dưới vòng quay
    setSelectedPrize(null)
    setPredeterminedWinner(null)
  }

  const handleConfirmReset = () => {
    if (resetConfirmation === "OK" || resetConfirmation === "ok" || resetConfirmation === "Ok") {
      setParticipants([])
      setExcludedParticipants([])
      setKhuyenKhichParticipants([])
      setMappedWinners({})
      setWinnersList([])
      setLastWinner(null)
      setSelectedPrize(null)
      setPredeterminedWinner(null)
      setRawExcelData([])
      
      // Clear localStorage items related to user data (kept configs)
      localStorage.removeItem('vpp_participants')
      localStorage.removeItem('vpp_excluded')
      localStorage.removeItem('vpp_khuyenkhich')
      localStorage.removeItem('vpp_mapped_winners')
      localStorage.removeItem('vpp_winners_list')
      
      setIsResetModalOpen(false)
      showMessage("Đã Làm Mới Dữ Liệu", "Hệ thống đã reset toàn bộ danh sách khách mời và lịch sử trúng giải. Thông số cấu hình giải thưởng vẫn được giữ nguyên.", "success")
    }
  }

  const handleResetData = () => {
    // Chỉ mở popup để xác nhận, thay cho window.prompt hay bị khóa
    setResetConfirmation("")
    setIsResetModalOpen(true)
  }

  // Sửa lại hàm getWheelParticipants để đảm bảo hiển thị đúng danh sách người tham gia
  const getWheelParticipants = () => {
    console.log("Getting wheel participants for prize ID:", selectedPrize)

    const prizeConfig = prizeConfigs.find(p => p.id === selectedPrize)

    // Giải Khuyến khích (không cơ cấu): quay trong danh sách chung trừ người đã trúng
    if (prizeConfig && !prizeConfig.isPredetermined) {
      const list =
        khuyenKhichParticipants.length > 0
          ? khuyenKhichParticipants
          : participants.filter((p) => !excludedParticipants.includes(p))
      console.log("[Khuyến khích] Danh sách:", list)
      return list
    }

    // Giải cơ cấu: HIỆN THỊ toàn bộ người tham gia để không lộ kết quả
    // (Vòng quay sẽ âm thầm dừng đúng người trong range qua predeterminedWinner)
    // Đảm bảo người được chọn từ range có trong danh sách
    if (prizeConfig?.isPredetermined && selectedPrize) {
      const baseList = participants.filter((p) => !excludedParticipants.includes(p))
      const candidates = mappedWinners[selectedPrize] || []
      // Thêm những người trong range vào danh sách nếu chưa có
      // (trong trưỜng hợp người trong range không có trong danh sách tổng quát)
      const fullList = [...baseList]
      candidates.forEach(c => {
        if (!fullList.includes(c)) fullList.push(c)
      })
      console.log(`[${prizeConfig.name}] Wheel hiển thị ${fullList.length} người, winner sẽ được force từ candidates:`, candidates)
      return fullList
    }

    // Fallback
    return [...participants]
  }

  // Debug effect to log state changes
  useEffect(() => {
    console.log("Current state:")
    console.log("- Selected prize ID:", selectedPrize)
    console.log("- Predetermined winner:", predeterminedWinner)
    console.log("- Excluded participants:", excludedParticipants)
    console.log("- Khuyến khích participants:", khuyenKhichParticipants)
    console.log("- Mapped Winners:", mappedWinners)
  }, [
    mappedWinners,
    selectedPrize,
    predeterminedWinner,
    excludedParticipants,
    khuyenKhichParticipants,
  ])

  // NOW HANDLE CONDITIONAL RENDERING AFTER ALL HOOKS ARE DECLARED
  if (!isLoggedIn) {
    return <AnniversaryLogin onLogin={() => setIsLoggedIn(true)} />
  }

  // Main app content
  return (
    <div className="relative min-h-screen text-white overflow-hidden">
      {/* Custom Background with Image */}
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url('/images/elegant-background.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Dark overlay for better contrast */}
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* Animated Floating Particles */}
      <div className="fixed inset-0 z-10 overflow-hidden pointer-events-none">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-[#FFD700] rounded-full opacity-40 animate-pulse"
            style={p}
          />
        ))}
      </div>

      <Header />

      <main className="relative z-20 min-h-screen pt-20">
        {/* Hero Section */}
        <div className="text-center py-12 px-4">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="w-8 h-8 text-[#FFD700] animate-pulse" />
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-black tracking-tight bg-gradient-to-r from-[#FFD700] via-[#FFA500] to-[#FFD700] bg-clip-text text-transparent font-sans drop-shadow-2xl">
              LUCKY DRAW
            </h1>
            <Sparkles className="w-8 h-8 text-[#FFD700] animate-pulse" />
          </div>
          <p className="text-xl text-white font-medium drop-shadow-lg">
            Chương trình quay số may mắn kỷ niệm 20 năm INTERLOG
          </p>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 pb-12">
          {/* Top Row - Prize Selection and Participant List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Left Panel - Upload Button and Prize Selection */}
            <div>
              {/* Upload Button - MOVED TO TOP */}
              <Card className="bg-black/40 backdrop-blur-xl border border-white/20 shadow-2xl hover:shadow-[#FFD700]/30 transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <Button
                      onClick={handleFileUpload}
                      className="flex-1 h-16 text-lg bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-black font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-4 border-2 border-[#FFD700]/50"
                    >
                      <FileSpreadsheet className="w-6 h-6" />
                      Tải Danh Sách
                    </Button>
                    <Button
                      onClick={handleResetData}
                      variant="outline"
                      className="h-16 px-6 bg-black/40 border-red-500/50 text-red-500 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500 font-bold rounded-xl shadow-xl transition-all duration-300"
                      title="Làm mới lại toàn bộ dữ liệu"
                    >
                      <Trash2 className="w-6 h-6" />
                      Xóa
                    </Button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {participants.length > 0 && (
                    <div className="mt-4 p-3 bg-green-500/30 backdrop-blur-sm rounded-lg border border-green-400/50">
                      <div className="flex items-center gap-2 text-green-300">
                        <Users className="w-5 h-5" />
                        <span className="font-semibold">Đã tải người tham gia thành công</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Prize Selection - MOVED BELOW UPLOAD */}
              <Card className="mt-6 bg-black/40 backdrop-blur-xl border border-white/20 shadow-2xl hover:shadow-[#FFD700]/30 transition-all duration-300">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Trophy className="w-6 h-6 text-[#FFD700]" />
                      <h2 className="text-2xl font-bold text-[#FFD700] font-sans">Chọn Giải Thưởng</h2>
                    </div>
                    <AdminPanel configs={prizeConfigs} onSave={handleSaveConfig} />
                  </div>

                  <div className="space-y-4">
                    <Label htmlFor="prize-select" className="text-white text-lg font-medium">
                      Loại giải thưởng:
                    </Label>
                    <Select onValueChange={setSelectedPrize} value={selectedPrize || ""}>
                      <SelectTrigger
                        id="prize-select"
                        className="w-full h-14 text-lg font-semibold bg-black/30 backdrop-blur-sm text-white border-2 border-[#FFD700]/40 hover:border-[#FFD700] transition-all duration-300 shadow-lg"
                      >
                        <SelectValue placeholder="🎯 Chọn một giải thưởng" className="text-lg" />
                      </SelectTrigger>
                      <SelectContent className="bg-black/90 backdrop-blur-xl text-white border-2 border-[#FFD700]/40 text-lg">
                        {prizeConfigs.map((prize) => (
                          <SelectItem
                            key={prize.id}
                            value={prize.id}
                            className="text-lg py-4 hover:bg-[#FFD700]/20 focus:bg-[#FFD700]/20"
                          >
                            ⭐ {prize.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {selectedPrize && (
                      <div className="mt-6 p-4 bg-[#FFD700]/20 backdrop-blur-sm rounded-xl border border-[#FFD700]/50">
                        <div className="flex items-center gap-2">
                          <span className="text-[#FFD700] text-2xl">✅</span>
                          <span className="text-[#FFD700] font-bold text-lg">
                            Đã chọn: {prizeConfigs.find((p) => p.id === selectedPrize)?.name}
                          </span>
                        </div>
                      </div>
                    )}

                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Panel - Participant List */}
            <div>
              <ParticipantList participants={participants} winners={winnersList} />
            </div>
          </div>

          {/* Bottom Row - Spinning Wheel */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative">
              {participants.length > 0 ? (
                <LuckWheel
                  participants={getWheelParticipants()}
                  onSpinEnd={handleSpinEnd}
                  isSpinning={isSpinning}
                  onSpinStart={handleSpinStart}
                  onRemoveWinner={handleRemoveWinner}
                  predeterminedWinner={predeterminedWinner}
                  selectedPrize={selectedPrize}
                />
              ) : (
                <div className="w-[400px] h-[400px] lg:w-[600px] lg:h-[600px] xl:w-[700px] xl:h-[700px] rounded-full bg-black/40 backdrop-blur-xl border-2 border-[#FFD700]/40 flex items-center justify-center shadow-2xl">
                  <div className="text-center">
                    <Upload className="w-16 h-16 text-[#FFD700] mx-auto mb-4 animate-bounce" />
                    <p className="text-xl text-white font-medium">Tải danh sách để bắt đầu</p>
                  </div>
                </div>
              )}
            </div>

            {lastWinner && !showWinnerPopup && (
              <Card className="mt-8 bg-gradient-to-r from-[#FFD700]/30 to-[#FFA500]/30 backdrop-blur-xl border border-[#FFD700]/60 shadow-2xl max-w-lg">
                <CardContent className="p-6 text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-3xl">🎉</span>
                    <span className="text-2xl font-bold text-[#FFD700]">CHÚC MỪNG!</span>
                    <span className="text-3xl">🎉</span>
                  </div>
                  <p className="text-xl text-white">
                    <span className="font-bold text-[#FFD700]">{lastWinner}</span> đã trúng{" "}
                    <span className="font-bold text-[#FFD700]">
                      {lastPrizeName || "một giải thưởng"}
                    </span>!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* Credit Line - Bottom Left Corner */}
      <div className="fixed bottom-4 left-4 z-30">
        <div className="flex items-center gap-2 text-sm italic font-medium text-white/90 hover:text-[#FFD700] transition-colors duration-300 drop-shadow-lg">
          <span className="text-base">💡</span>
          <span className="font-medium">
            Phần mềm được thiết kế bởi <span className="text-lg font-bold text-[#FFD700]">VISA PLUS</span>
          </span>
        </div>
      </div>

      {/* Winner Popup Component */}
      <WinnerPopup
        isOpen={showWinnerPopup}
        winner={actualWinner}
        prize={actualPrize}
        onClose={() => setShowWinnerPopup(false)}
        onContinue={() => {
          if (actualWinner) {
            handleRemoveWinner(actualWinner)
          }
        }}
      />

      {/* Reset Confirmation Dialog */}
      <Dialog open={isResetModalOpen} onOpenChange={setIsResetModalOpen}>
        <DialogContent className="sm:max-w-md bg-black/90 border-2 border-red-500/50 text-white backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="text-red-500 flex items-center gap-2 text-2xl font-bold">
              <Trash2 className="w-8 h-8" /> Cảnh Báo Xóa Dữ Liệu
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-6">
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-gray-200 text-base leading-relaxed">
                Thao tác này sẽ xóa <strong>toàn bộ danh sách khách mời</strong> đang có và <strong>lịch sử đã trúng giải</strong>. Mọi thứ sẽ trở về mốc bắt đầu.
              </p>
            </div>
            <div className="space-y-3">
              <Label className="text-[#FFD700] text-lg font-medium">Nhập chữ <strong className="text-red-500 font-black text-xl">OK</strong> để xác nhận chắc chắn muốn xóa:</Label>
              <Input 
                value={resetConfirmation} 
                onChange={(e) => setResetConfirmation(e.target.value.toUpperCase())} 
                className="bg-black/60 border-red-500/50 text-white text-xl h-14 uppercase font-bold text-center tracking-widest placeholder:text-gray-600 placeholder:font-normal placeholder:lowercase focus-visible:ring-red-500" 
                placeholder="ok"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && resetConfirmation === "OK") {
                    handleConfirmReset()
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex sm:justify-end gap-3 mt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsResetModalOpen(false)} 
              className="border-white/20 text-gray-300 hover:text-white hover:bg-white/10 h-12 px-6"
            >
              Hủy bỏ
            </Button>
            <Button 
              variant="destructive" 
              className="bg-red-600 hover:bg-red-700 text-white font-bold h-12 px-6 shadow-lg shadow-red-600/20"
              disabled={resetConfirmation !== "OK"}
              onClick={handleConfirmReset}
            >
              Tiến hành Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Universal Message Dialog */}
      <Dialog open={messageDialog.isOpen} onOpenChange={(open) => setMessageDialog(prev => ({...prev, isOpen: open}))}>
        <DialogContent className={`sm:max-w-md bg-black/95 border-2 backdrop-blur-3xl text-white ${messageDialog.type === 'error' ? 'border-red-500/60 shadow-[0_0_50px_rgba(239,68,68,0.2)]' : 'border-green-500/60 shadow-[0_0_50px_rgba(34,197,94,0.2)]'}`}>
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-3 text-2xl font-bold ${messageDialog.type === 'error' ? 'text-red-500' : 'text-green-500'}`}>
              {messageDialog.type === 'error' ? <AlertCircle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
              {messageDialog.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className={`p-5 rounded-xl border ${messageDialog.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-100' : 'bg-green-500/10 border-green-500/30 text-green-100'}`}>
              <div className="text-[17px] font-medium leading-relaxed opacity-90">{messageDialog.message}</div>
            </div>
          </div>
          <DialogFooter className="flex sm:justify-end mt-2">
            <Button 
              className={`font-bold h-12 px-8 text-lg ${messageDialog.type === 'error' ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30' : 'bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-600/30'}`}
              onClick={() => setMessageDialog(prev => ({...prev, isOpen: false}))}
            >
              Đã hiểu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
