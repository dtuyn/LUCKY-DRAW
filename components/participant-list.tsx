"use client"

import { useState } from "react"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Users, Trophy, Download } from "lucide-react"
import * as XLSX from "xlsx"

interface ParticipantListProps {
  participants: string[]
  winners?: { name: string; prize: string }[]
}

export function ParticipantList({ participants, winners = [] }: ParticipantListProps) {
  const [activeTab, setActiveTab] = useState<"participants" | "winners">("participants")

  // ── Export logic – KHÔNG THAY ĐỔI ─────────────────────────────
  const handleExport = () => {
    if (winners.length === 0) {
      alert("Chưa có danh sách người trúng thưởng để xuất!")
      return
    }
    try {
      const data = winners.map((w, index) => ({
        "STT": index + 1,
        "Họ Tên Khách Mời": w.name,
        "Giải Thưởng": w.prize,
      }))
      const worksheet = XLSX.utils.json_to_sheet(data)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachTrungThuong")
      
      // Ép kiểu mảng nhị phân chuẩn Excel
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
      
      // Tạo Blob với MIME type tuyệt đối chính xác 
      const blob = new Blob([excelBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      })
      
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.style.display = "none"
      link.href = url
      
      // Gắn tên định dạng .xlsx rõ ràng
      link.setAttribute("download", "DanhSachTrungThuong_WR1.xlsx")
      link.setAttribute("target", "_blank")
      
      document.body.appendChild(link)
      
      // Trigger click
      link.click()
      
      // Dọn dẹp rác bộ nhớ an toàn (Delay 100ms để trình duyệt kịp xử lý request file trước khi bị xóa DOM)
      setTimeout(() => {
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      }, 200)
    } catch (error) {
      console.error("Lỗi khi tạo file Excel:", error)
      alert("❌ Có lỗi xảy ra khi tạo file Excel. Hãy thử xuất lại.")
    }
  }
  // ──────────────────────────────────────────────────────────────

  const tabActive: React.CSSProperties = {
    background: "rgba(41,146,139,0.18)",
    borderColor: "rgba(82,193,182,0.45)",
    color: "rgba(82,193,182,1)",
    boxShadow: "0 2px 10px rgba(41,146,139,0.18)",
  }
  const tabInactive: React.CSSProperties = {
    background: "rgba(255,255,255,0.025)",
    borderColor: "rgba(41,146,139,0.15)",
    color: "rgba(255,255,255,0.45)",
    boxShadow: "none",
  }

  return (
    <>
      <style>{`
        .pl-root { width:100%; height:100%; display:flex; flex-direction:column; font-family:'Montserrat',sans-serif; }
        .pl-header { display:flex; align-items:center; justify-content:space-between; padding:20px 22px 14px; border-bottom:1px solid rgba(41,146,139,0.15); flex-shrink:0; }
        .pl-title { font-size:12px; font-weight:700; letter-spacing:0.12em; text-transform:uppercase; color:rgba(82,193,182,0.9); display:flex; align-items:center; gap:8px; }
        .pl-badge { font-size:10px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; padding:4px 10px; border-radius:99px; background:rgba(34,197,94,0.1); border:1px solid rgba(34,197,94,0.28); color:#86EFAC; }
        .pl-tab-row { display:grid; grid-template-columns:1fr 1fr; gap:8px; padding:12px 16px; flex-shrink:0; }
        .pl-tab-btn { display:flex; align-items:center; justify-content:center; gap:6px; padding:9px 8px; border-radius:12px; font-family:'Montserrat',sans-serif; font-size:11.5px; font-weight:600; letter-spacing:0.02em; cursor:pointer; transition:all 0.22s; border-width:1.5px; border-style:solid; }
        .pl-item { display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:12px; background:rgba(255,255,255,0.025); border:1px solid rgba(255,255,255,0.07); margin-bottom:5px; transition:all 0.18s; }
        .pl-item:hover { background:rgba(41,146,139,0.08); border-color:rgba(41,146,139,0.22); }
        .pl-num { display:flex; align-items:center; justify-content:center; width:26px; height:26px; border-radius:50%; background:rgba(41,146,139,0.12); border:1px solid rgba(41,146,139,0.28); color:rgba(82,193,182,0.9); font-size:10px; font-weight:700; flex-shrink:0; }
        .pl-name { font-size:13px; font-weight:500; color:rgba(255,255,255,0.78); flex:1 0 auto; white-space:nowrap; transition:color 0.18s; }
        .pl-item:hover .pl-name { color:rgba(82,193,182,0.95); }
        .pl-winner-item { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 12px; border-radius:12px; background:rgba(255,255,255,0.025); border:1px solid rgba(255,255,255,0.07); margin-bottom:5px; transition:all 0.18s; }
        .pl-winner-item:hover { background:rgba(41,146,139,0.08); border-color:rgba(41,146,139,0.22); }
        .pl-winner-num { display:flex; align-items:center; justify-content:center; width:26px; height:26px; border-radius:50%; background:rgba(34,197,94,0.12); border:1px solid rgba(34,197,94,0.3); color:#86EFAC; font-size:10px; font-weight:700; flex-shrink:0; }
        .pl-winner-prize { font-size:10px; font-weight:700; padding:3px 8px; border-radius:7px; background:rgba(41,146,139,0.1); border:1px solid rgba(41,146,139,0.25); color:rgba(82,193,182,0.9); white-space:nowrap; flex-shrink:0; letter-spacing:0.01em; }
        .pl-export-btn { display:flex; align-items:center; gap:6px; padding:6px 12px; border-radius:9px; background:rgba(41,146,139,0.1); border:1px solid rgba(41,146,139,0.25); color:rgba(82,193,182,0.85); font-family:'Montserrat',sans-serif; font-size:11px; font-weight:700; cursor:pointer; transition:all 0.18s; }
        .pl-export-btn:hover { background:rgba(41,146,139,0.18); border-color:rgba(82,193,182,0.4); color:rgba(82,193,182,1); }
        .pl-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; height:200px; text-align:center; gap:8px; color:rgba(255,255,255,0.3); }
        .pl-empty p { font-size:13px; font-weight:500; margin:0; }
        .pl-empty span { font-size:11px; color:rgba(255,255,255,0.2); }
        .pl-scroll-zone { flex:1; min-height:0; padding:0 14px 14px; overflow:hidden; display:flex; flex-direction:column; }
      `}</style>

      <div className="pl-root">
        {/* Header */}
        <div className="pl-header">
          <div className="pl-title">
            <Users size={13} />
            Danh Sách
          </div>
          {participants.length > 0 && (
            <span className="pl-badge">Đã tải thành công</span>
          )}
        </div>

        {/* Tab Buttons */}
        <div className="pl-tab-row">
          <button
            className="pl-tab-btn"
            style={activeTab === "participants" ? tabActive : tabInactive}
            onClick={() => setActiveTab("participants")}
          >
            <Users size={12} />
            Người Tham Gia ({participants.length})
          </button>
          <button
            className="pl-tab-btn"
            style={activeTab === "winners" ? tabActive : tabInactive}
            onClick={() => setActiveTab("winners")}
          >
            <Trophy size={12} />
            Người Trúng ({winners.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="pl-scroll-zone">
          {activeTab === "participants" ? (
            participants.length === 0 ? (
              <div className="pl-empty">
                <Users size={36} style={{ opacity: 0.2 }} />
                <p>Chưa có người tham gia nào.</p>
                <span>Tải file Excel để bắt đầu</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <ScrollArea
                  style={{
                    flex: 1,
                    borderRadius: 13,
                    border: "1px solid rgba(41,146,139,0.12)",
                    background: "rgba(255,255,255,0.015)",
                    maxHeight: "326px", // Đã trả lại chiều cao như cũ
                  }}
                >
                  <div style={{ padding: "10px 10px", overflowX: "auto", width: "100%" }}>
                    <div style={{ minWidth: "max-content", paddingBottom: "8px" }}>
                      {participants.map((name, index) => (
                        <div key={index} className="pl-item">
                          <div className="pl-num">{index + 1}</div>
                          <span className="pl-name">{name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
                {participants.length > 6 && (
                  <div style={{ textAlign: "center", fontSize: "11px", color: "rgba(82,193,182,0.6)", marginTop: "8px", fontWeight: 600 }}>
                    <span style={{ animation: "wr1-pulse 2s infinite" }}>↓ Cuộn danh sách để xem thêm ({participants.length} người) ↓</span>
                  </div>
                )}
              </div>
            )
          ) : (
            winners.length === 0 ? (
              <div className="pl-empty">
                <Trophy size={36} style={{ opacity: 0.2 }} />
                <p>Chưa có người trúng giải nào.</p>
                <span>Hãy quay số để tìm người may mắn</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
                  <button className="pl-export-btn" onClick={handleExport}>
                    <Download size={11} />
                    Xuất danh sách
                  </button>
                </div>
                <ScrollArea
                  style={{
                    flex: 1,
                    borderRadius: 13,
                    border: "1px solid rgba(41,146,139,0.12)",
                    background: "rgba(255,255,255,0.015)",
                    maxHeight: "326px", // Đã trả lại chiều cao như cũ
                  }}
                >
                  <div style={{ padding: "10px 10px", overflowX: "auto", width: "100%" }}>
                    <div style={{ minWidth: "max-content", paddingBottom: "8px" }}>
                      {[...winners].reverse().map((winner, index) => (
                        <div key={index} className="pl-winner-item" style={{ justifyContent: "flex-start", gap: "10px" }}>
                          <div className="pl-winner-num">{winners.length - index}</div>
                          <span className="pl-name" style={{ flex: "0 1 auto", marginRight: "6px" }}>{winner.name}</span>
                          <span className="pl-winner-prize">{winner.prize}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>
                {winners.length > 6 && (
                  <div style={{ textAlign: "center", fontSize: "11px", color: "rgba(82,193,182,0.6)", marginTop: "8px", fontWeight: 600 }}>
                    <span style={{ animation: "wr1-pulse 2s infinite" }}>↓ Cuộn danh sách để xem thêm ({winners.length} người) ↓</span>
                  </div>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </>
  )
}
