"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LuckWheel } from "@/components/luck-wheel"
import { ParticipantList } from "@/components/participant-list"
import { Header } from "@/components/header"
import { LoginScreen } from "@/components/login-screen"
import { Upload, FileSpreadsheet, Users, Trophy, Trash2, AlertCircle, CheckCircle2, Gift } from "lucide-react"
import * as XLSX from "xlsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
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
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />
  }

  // Main app content
  return (
    <>
      {/* ── WR1 Global Styles ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400&display=swap');

        :root {
          --wr1-primary:    #29928B;
          --wr1-secondary:  #24ADA0;
          --wr1-light:      #52C1B6;
          --wr1-lighter:    #7DCFC9;
          --wr1-dark:       #1A6B66;
          --wr1-bg-base:    #060E0D;
          --wr1-text:       rgba(255,255,255,0.93);
          --wr1-subtext:    rgba(255,255,255,0.55);
          --wr1-font:       'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
          --wr1-ease:       cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* ── Cinematic background ── */
        .wr1-main-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          background:
            radial-gradient(ellipse 90% 65% at 5%   5%,  rgba(41,146,139,0.20) 0%, transparent 55%),
            radial-gradient(ellipse 70% 60% at 95%  90%, rgba(36,173,160,0.16) 0%, transparent 55%),
            radial-gradient(ellipse 50% 45% at 65%  15%, rgba(82,193,182,0.09) 0%, transparent 50%),
            radial-gradient(ellipse 40% 35% at 25%  80%, rgba(41,146,139,0.07) 0%, transparent 50%),
            linear-gradient(160deg, #060E0D 0%, #09130F 45%, #060E0D 100%);
        }

        /* Grid overlay */
        .wr1-main-grid {
          position: fixed;
          inset: 0;
          z-index: 1;
          background-image:
            linear-gradient(rgba(41,146,139,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(41,146,139,0.03) 1px, transparent 1px);
          background-size: 80px 80px;
          mask-image: radial-gradient(ellipse 90% 90% at 50% 50%, black 10%, transparent 80%);
          pointer-events: none;
        }

        /* Ambient orbs */
        @keyframes wr1-orb-drift {
          0%,100% { transform: translate(0,0) scale(1); }
          33%      { transform: translate(25px,-18px) scale(1.06); }
          66%      { transform: translate(-12px, 12px) scale(0.97); }
        }
        .wr1-orb {
          position: fixed;
          border-radius: 50%;
          filter: blur(90px);
          pointer-events: none;
          z-index: 1;
        }
        .wr1-orb-1 { width:520px; height:520px; top:-160px; left:-120px;  background: radial-gradient(circle, rgba(41,146,139,0.20) 0%, transparent 70%); animation: wr1-orb-drift 16s ease-in-out infinite; }
        .wr1-orb-2 { width:400px; height:400px; bottom:-120px; right:-100px; background: radial-gradient(circle, rgba(36,173,160,0.16) 0%, transparent 70%); animation: wr1-orb-drift 20s ease-in-out infinite reverse; }
        .wr1-orb-3 { width:240px; height:240px; top:45%; left:58%;       background: radial-gradient(circle, rgba(82,193,182,0.07) 0%, transparent 70%); animation: wr1-orb-drift 26s ease-in-out infinite 5s; }

        /* Diamond motif */
        .wr1-diamond {
          position: fixed;
          border: 1px solid rgba(41,146,139,0.15);
          transform: rotate(45deg);
          border-radius: 6px;
          pointer-events: none;
          z-index: 1;
        }

        /* Floating particles */
        @keyframes wr1-float {
          0%,100% { transform: translateY(0) scale(1);     opacity: var(--p-opacity); }
          50%      { transform: translateY(-20px) scale(1.3); opacity: calc(var(--p-opacity)*0.4); }
        }
        .wr1-particle-main {
          position: fixed;
          border-radius: 50%;
          background: var(--wr1-light);
          pointer-events: none;
          z-index: 2;
          animation: wr1-float var(--p-dur) ease-in-out infinite;
          animation-delay: var(--p-del);
          --p-opacity: 0.12;
          --p-dur: 6s;
          --p-del: 0s;
        }

        /* Page entrance */
        @keyframes wr1-page-in {
          from { opacity:0; transform: translateY(16px); }
          to   { opacity:1; transform: translateY(0); }
        }
        .wr1-page-enter { animation: wr1-page-in 0.6s var(--wr1-ease) both; }
        .wr1-page-enter-2 { animation: wr1-page-in 0.65s var(--wr1-ease) 0.1s both; }
        .wr1-page-enter-3 { animation: wr1-page-in 0.7s var(--wr1-ease) 0.2s both; }

        /* ── Glass card ── */
        .wr1-glass {
          background: rgba(255,255,255,0.038);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          border: 1px solid rgba(41,146,139,0.2);
          border-radius: 20px;
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.04),
            0 8px 40px rgba(0,0,0,0.55),
            inset 0 1px 0 rgba(255,255,255,0.06);
          position: relative;
          overflow: hidden;
          transition: border-color 0.25s, box-shadow 0.25s;
        }
        .wr1-glass::before {
          content: '';
          position: absolute;
          top: 0; left: 50%;
          transform: translateX(-50%);
          width: 55%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(82,193,182,0.5), transparent);
          pointer-events: none;
        }
        .wr1-glass:hover {
          border-color: rgba(41,146,139,0.35);
          box-shadow:
            0 0 0 1px rgba(255,255,255,0.05),
            0 12px 48px rgba(0,0,0,0.6),
            0 0 32px rgba(41,146,139,0.08),
            inset 0 1px 0 rgba(255,255,255,0.08);
        }

        /* Section label */
        .wr1-section-ttl {
          font-family: var(--wr1-font);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--wr1-light);
          display: flex;
          align-items: center;
          gap: 7px;
        }
        .wr1-section-ttl::before {
          content: '';
          display: block;
          width: 3px;
          height: 14px;
          background: linear-gradient(180deg, var(--wr1-secondary), var(--wr1-light));
          border-radius: 999px;
          flex-shrink: 0;
        }

        /* Upload button */
        .wr1-upload-btn {
          font-family: var(--wr1-font);
          flex: 1;
          height: 56px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          position: relative;
          overflow: hidden;
          background: linear-gradient(105deg, #1A6B66 0%, #29928B 35%, #24ADA0 65%, #52C1B6 100%);
          color: #fff;
          box-shadow: 0 4px 24px rgba(41,146,139,0.45), inset 0 1px 0 rgba(255,255,255,0.18);
          transition: transform 0.2s var(--wr1-ease), box-shadow 0.2s;
        }
        .wr1-upload-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 55%);
          border-radius: inherit;
          pointer-events: none;
        }
        .wr1-upload-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(41,146,139,0.60), inset 0 1px 0 rgba(255,255,255,0.22);
        }
        .wr1-upload-btn:active { transform: translateY(0); }

        /* Reset/delete button */
        .wr1-reset-btn {
          font-family: var(--wr1-font);
          height: 56px;
          padding: 0 22px;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.04em;
          border-radius: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: rgba(239,68,68,0.08);
          border: 1.5px solid rgba(239,68,68,0.3);
          color: #F87171;
          transition: all 0.2s;
        }
        .wr1-reset-btn:hover {
          background: rgba(239,68,68,0.16);
          border-color: rgba(239,68,68,0.55);
          color: #FCA5A5;
        }

        /* Success pill */
        .wr1-success-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 14px;
          background: rgba(34,197,94,0.1);
          border: 1px solid rgba(34,197,94,0.28);
          border-radius: 12px;
          color: #86EFAC;
          font-family: var(--wr1-font);
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.01em;
        }

        /* prize select override */
        .wr1-select-trigger {
          width: 100%;
          height: 50px;
          font-family: var(--wr1-font) !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          background: rgba(255,255,255,0.05) !important;
          backdrop-filter: blur(8px);
          color: rgba(255,255,255,0.9) !important;
          border: 1.5px solid rgba(41,146,139,0.22) !important;
          border-radius: 13px !important;
          transition: border-color 0.2s, box-shadow 0.2s !important;
        }
        .wr1-select-trigger:hover, .wr1-select-trigger:focus {
          border-color: var(--wr1-primary) !important;
          box-shadow: 0 0 0 3px rgba(41,146,139,0.14) !important;
        }

        /* Select item override */
        .wr1-select-item {
          font-family: var(--wr1-font) !important;
          font-size: 14px !important;
          padding: 12px 14px !important;
          color: white !important;
          font-weight: 600 !important;
          cursor: pointer !important;
          border-radius: 8px !important;
          transition: all 0.2s !important;
        }
        .wr1-select-item:hover, .wr1-select-item:focus, .wr1-select-item[data-highlighted] {
          background-color: var(--wr1-primary) !important;
          color: white !important;
        }

        /* Selected prize badge */
        .wr1-prize-badge {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background: rgba(41,146,139,0.1);
          border: 1px solid rgba(41,146,139,0.3);
          border-radius: 14px;
          font-family: var(--wr1-font);
          font-size: 14px;
          font-weight: 700;
          color: var(--wr1-light);
          letter-spacing: 0.01em;
        }
        .wr1-prize-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: var(--wr1-light);
          box-shadow: 0 0 8px rgba(82,193,182,0.7);
          flex-shrink: 0;
        }

        /* shimmer divider */
        @keyframes wr1-shimmer { from{background-position:-200% center} to{background-position:200% center} }
        .wr1-shimmer-line {
          height: 1px;
          background: linear-gradient(90deg, transparent 0%, rgba(41,146,139,0.5) 25%, rgba(82,193,182,0.85) 50%, rgba(41,146,139,0.5) 75%, transparent);
          background-size: 200% 100%;
          animation: wr1-shimmer 3.5s linear infinite;
          border: none;
          margin: 0;
        }

        /* Winner banner */
        .wr1-winner-banner {
          background: rgba(41,146,139,0.1);
          border: 1px solid rgba(41,146,139,0.3);
          border-radius: 18px;
          padding: 20px 28px;
          text-align: center;
          backdrop-filter: blur(16px);
          font-family: var(--wr1-font);
        }

        /* Empty wheel placeholder */
        .wr1-wheel-placeholder {
          border-radius: 50%;
          background: rgba(255,255,255,0.025);
          backdrop-filter: blur(24px);
          border: 2px solid rgba(41,146,139,0.22);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 60px rgba(41,146,139,0.08), inset 0 0 40px rgba(41,146,139,0.05);
        }

        /* Credit line */
        .wr1-credit {
          font-family: var(--wr1-font);
          font-size: 11px;
          font-weight: 500;
          color: rgba(255,255,255,0.3);
          letter-spacing: 0.03em;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: color 0.2s;
        }
        .wr1-credit:hover { color: rgba(82,193,182,0.7); }
        .wr1-credit strong { color: rgba(82,193,182,0.7); font-weight: 700; }

        /* Hero title gradient */
        .wr1-hero-title {
          font-family: var(--wr1-font);
          font-size: clamp(52px, 9vw, 96px);
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1;
          background: linear-gradient(135deg,
            #29928B 0%,
            #52C1B6 30%,
            #7DCFC9 50%,
            #52C1B6 70%,
            #24ADA0 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          filter: drop-shadow(0 0 32px rgba(82,193,182,0.28));
        }

        /* Hero subtitle */
        .wr1-hero-sub {
          font-family: var(--wr1-font);
          font-size: 15px;
          font-weight: 500;
          letter-spacing: 0.04em;
          color: rgba(255,255,255,0.5);
          text-transform: uppercase;
        }

        /* Hero badge */
        .wr1-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          border-radius: 99px;
          background: rgba(41,146,139,0.1);
          border: 1px solid rgba(41,146,139,0.28);
          font-family: var(--wr1-font);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--wr1-light);
          margin-bottom: 16px;
        }
        @keyframes wr1-pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.5);opacity:0.5} }
        .wr1-hero-dot {
          width: 5px; height: 5px;
          border-radius: 50%;
          background: var(--wr1-light);
          animation: wr1-pulse 2.2s ease-in-out infinite;
        }

        /* spin for loader */
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>

      {/* ── WR1 Dark Background ── */}
      <div className="wr1-main-bg" />
      <div className="wr1-main-grid" />

      {/* Ambient orbs */}
      <div className="wr1-orb wr1-orb-1" />
      <div className="wr1-orb wr1-orb-2" />
      <div className="wr1-orb wr1-orb-3" />

      {/* Diamond decorations */}
      <div className="wr1-diamond" style={{ width:110,height:110, top:"9%",   left:"4%",  opacity:0.10 }} />
      <div className="wr1-diamond" style={{ width:165,height:165, top:"5%",   left:"7%",  opacity:0.05 }} />
      <div className="wr1-diamond" style={{ width: 70,height: 70, bottom:"12%",right:"5%",  opacity:0.09 }} />
      <div className="wr1-diamond" style={{ width:115,height:115, bottom:"8%", right:"8%",  opacity:0.04 }} />
      <div className="wr1-diamond" style={{ width: 42,height: 42, top:"42%",  right:"3.5%",opacity:0.08 }} />

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="wr1-particle-main"
          style={{
            left: p.left,
            top: p.top,
            width: "2px",
            height: "2px",
            "--p-del": p.animationDelay,
            "--p-dur": p.animationDuration,
            "--p-opacity": "0.15",
          } as React.CSSProperties}
        />
      ))}

      {/* ── Header ── */}
      <Header />

      {/* ── Main Content ── */}
      <main style={{ position: "relative", zIndex: 10, minHeight: "100vh", paddingTop: 64 }}>

        {/* ═══════════════════════════════════════
            Hero Section
        ═══════════════════════════════════════ */}
        <div className="wr1-page-enter" style={{ textAlign: "center", padding: "40px 16px 24px" }}>
          <div className="wr1-hero-badge">
            <span className="wr1-hero-dot" />
            WR1 · Lucky Draw System
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginBottom: 12 }}>
            <div style={{ width: 48, height: 1, background: "linear-gradient(90deg, transparent, rgba(82,193,182,0.4))" }} />
            <h1 className="wr1-hero-title">LUCKY DRAW</h1>
            <div style={{ width: 48, height: 1, background: "linear-gradient(90deg, rgba(82,193,182,0.4), transparent)" }} />
          </div>
          <p className="wr1-hero-sub">Chương trình quay số may mắn chương trình WR1 Launching</p>
        </div>

        {/* ═══════════════════════════════════════
            Main Content Grid
        ═══════════════════════════════════════ */}
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 48px" }}>

          {/* ── Top Row: Upload + Prize | Participant List ── */}
          <div
            className="wr1-page-enter-2"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}
          >
            {/* ── Left Panel ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* Upload Card */}
              <div className="wr1-glass" style={{ padding: "22px 24px" }}>
                <p className="wr1-section-ttl" style={{ marginBottom: 16 }}>
                  Tải Danh Sách Tham Gia
                </p>
                <div style={{ display: "flex", gap: 12 }}>
                  <button className="wr1-upload-btn" onClick={handleFileUpload}>
                    <FileSpreadsheet size={18} />
                    Tải Danh Sách
                  </button>
                  <button
                    className="wr1-reset-btn"
                    onClick={handleResetData}
                    title="Làm mới lại toàn bộ dữ liệu"
                  >
                    <Trash2 size={16} />
                    Xóa
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {participants.length > 0 && (
                  <div className="wr1-success-pill" style={{ marginTop: 14 }}>
                    <Users size={15} />
                    {participants.length} người tham gia — Sẵn sàng quay thưởng!
                  </div>
                )}
              </div>

              {/* Prize Selection Card */}
              <div className="wr1-glass" style={{ padding: "22px 24px", flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                  <p className="wr1-section-ttl">
                    <Trophy size={13} style={{ marginRight: 2 }} />
                    Chọn Giải Thưởng
                  </p>
                  <AdminPanel configs={prizeConfigs} onSave={handleSaveConfig} />
                </div>

                <hr className="wr1-shimmer-line" style={{ marginBottom: 18 }} />

                <div style={{ marginBottom: 10 }}>
                  <label
                    htmlFor="prize-select-wr1"
                    style={{
                      fontFamily: "var(--wr1-font)",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "rgba(255,255,255,0.45)",
                      display: "block",
                      marginBottom: 9,
                    }}
                  >
                    Loại giải thưởng
                  </label>
                  <Select onValueChange={setSelectedPrize} value={selectedPrize || ""}>
                    <SelectTrigger
                      id="prize-select-wr1"
                      className="wr1-select-trigger"
                    >
                      <SelectValue placeholder="🎯 Chọn một giải thưởng" />
                    </SelectTrigger>
                    <SelectContent
                      style={{
                        background: "rgba(6,14,13,0.95)",
                        backdropFilter: "blur(20px)",
                        border: "1px solid rgba(41,146,139,0.3)",
                        borderRadius: 14,
                        fontFamily: "var(--wr1-font)",
                      }}
                    >
                      {prizeConfigs.map((prize) => (
                        <SelectItem
                          key={prize.id}
                          value={prize.id}
                          className="wr1-select-item"
                        >
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "rgba(82,193,182,0.8)", display: "inline-block", flexShrink: 0, boxShadow: "0 0 6px rgba(82,193,182,0.5)" }} />
                            {prize.name}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedPrize && (
                  <div className="wr1-prize-badge" style={{ marginTop: 14 }}>
                    <span className="wr1-prize-dot" />
                    Đã chọn: {prizeConfigs.find((p) => p.id === selectedPrize)?.name}
                  </div>
                )}
              </div>
            </div>

            {/* ── Right Panel: Participant List ── */}
            <div className="wr1-glass" style={{ padding: 0, overflow: "hidden" }}>
              <ParticipantList participants={participants} winners={winnersList} />
            </div>
          </div>

          {/* ══════════════════════════════════════════
              Spinning Wheel Section
          ══════════════════════════════════════════ */}
          {/* ══════════════════════════════════════════
              Spinning Wheel Section
          ══════════════════════════════════════════ */}
          <div className="wr1-page-enter-3 w-full flex flex-col xl:flex-row items-center justify-center gap-8 xl:gap-12" style={{ marginTop: 24 }}>

            {/* ── Left Side: Winner Banner ── */}
            <div className="w-full xl:w-[320px] flex-shrink-0 flex flex-col justify-center order-2 xl:order-1 transition-all">
              {lastWinner && !showWinnerPopup ? (
                <div 
                  className="wr1-winner-banner shadow-[0_0_40px_rgba(41,146,139,0.3)] border border-[rgba(82,193,182,0.3)] rounded-[24px] overflow-hidden relative" 
                  style={{ width: "100%", padding: "32px 24px", background: "linear-gradient(145deg, rgba(6,14,13,0.9) 0%, rgba(20,50,48,0.8) 100%)", backdropFilter: "blur(20px)" }}
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#2de8cd] via-[#29928c] to-[#0a956e]" />
                  
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", gap: 10, marginBottom: 16 }}>
                    <div className="w-10 h-10 rounded-full bg-[rgba(255,215,0,0.15)] border border-[rgba(255,215,0,0.3)] flex items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.2)]">
                      <span style={{ fontSize: 18, filter: "drop-shadow(0 0 5px rgba(255,215,0,0.8))" }}>🏆</span>
                    </div>
                    <span style={{
                      fontFamily: "var(--wr1-font)",
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: "var(--wr1-light)",
                      textShadow: "0 0 10px rgba(82,193,182,0.6)"
                    }}>
                      CHÚC MỪNG
                    </span>
                  </div>

                  <p style={{ fontFamily: "var(--wr1-font)", fontSize: 15, color: "rgba(255,255,255,0.7)", fontWeight: 500, lineHeight: 1.6 }}>
                    <strong style={{ 
                      color: "#ffffff", 
                      fontWeight: 800, 
                      display: "block", 
                      fontSize: 22, 
                      marginBottom: 10, 
                      filter: "drop-shadow(0 0 8px rgba(255,255,255,0.4))",
                      lineHeight: 1.3
                    }}>
                      {lastWinner}
                    </strong>
                    đã xuất sắc trúng giải{" "}
                    <strong style={{ 
                      color: "#FDE047", 
                      fontWeight: 800, 
                      display: "inline-block",
                      marginTop: 4,
                      padding: "4px 10px",
                      background: "rgba(255,215,0,0.1)",
                      borderRadius: "6px",
                      border: "1px solid rgba(255,215,0,0.3)"
                    }}>
                      {lastPrizeName || "Bí mật"}
                    </strong>
                  </p>
                </div>
              ) : <div className="hidden xl:block h-[10px]" />}
            </div>

            {/* ── Right/Center Side: Wheel ── */}
            <div className="flex-shrink-0 flex justify-center items-center order-1 xl:order-2">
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
                <div
                  className="wr1-wheel-placeholder flex flex-col items-center justify-center rounded-full w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[500px] lg:h-[500px]"
                >
                  <Upload
                    size={48}
                    style={{ color: "rgba(82,193,182,0.6)", margin: "0 auto 12px", display: "block" }}
                  />
                  <p style={{
                    fontFamily: "var(--wr1-font)",
                    fontSize: 16,
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.55)",
                    letterSpacing: "0.01em",
                  }}>
                    Tải danh sách để bắt đầu
                  </p>
                </div>
              )}
            </div>
            
            {/* Empty right side balancer to keep wheel centered if needed, but flex-row with gap is fine */}
            <div className="hidden xl:block w-[320px] order-3"></div>
          </div>
        </div>
      </main>

      {/* ── Credit line ── */}
      <div style={{ position: "fixed", bottom: 16, left: 20, zIndex: 30 }}>
        <div className="wr1-credit">
          <span>💡</span>
          Phần mềm được thiết kế bởi <strong>VISA PLUS</strong>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          Dialogs & Popups — logic giữ nguyên
      ══════════════════════════════════════════ */}

      {/* Winner Popup */}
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
              <Label className="text-[#52C1B6] text-lg font-medium">Nhập chữ <strong className="text-red-500 font-black text-xl">OK</strong> để xác nhận chắc chắn muốn xóa:</Label>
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
        <DialogContent className={`sm:max-w-md bg-black/95 border-2 backdrop-blur-3xl text-white ${messageDialog.type === 'error' ? 'border-red-500/60 shadow-[0_0_50px_rgba(239,68,68,0.2)]' : 'border-[#29928B]/60 shadow-[0_0_50px_rgba(41,146,139,0.2)]'}`}>
          <DialogHeader>
            <DialogTitle className={`flex items-center gap-3 text-2xl font-bold ${messageDialog.type === 'error' ? 'text-red-500' : 'text-[#52C1B6]'}`}>
              {messageDialog.type === 'error' ? <AlertCircle className="w-8 h-8" /> : <CheckCircle2 className="w-8 h-8" />}
              {messageDialog.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <div className={`p-5 rounded-xl border ${messageDialog.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-100' : 'bg-[#29928B]/10 border-[#29928B]/30 text-[#7DCFC9]'}`}>
              <div className="text-[17px] font-medium leading-relaxed opacity-90">{messageDialog.message}</div>
            </div>
          </div>
          <DialogFooter className="flex sm:justify-end mt-2">
            <Button
              className={`font-bold h-12 px-8 text-lg ${messageDialog.type === 'error' ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/30' : 'bg-[#29928B] hover:bg-[#24ADA0] text-white shadow-lg shadow-[#29928B]/30'}`}
              onClick={() => setMessageDialog(prev => ({...prev, isOpen: false}))}
            >
              Đã hiểu
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
