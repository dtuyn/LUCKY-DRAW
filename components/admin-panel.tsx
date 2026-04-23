"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Settings, Plus, Trash2, Save, X } from "lucide-react"
import type { PrizeConfig } from "@/lib/types"

interface AdminPanelProps {
  configs: PrizeConfig[]
  onSave: (newConfigs: PrizeConfig[]) => void
}

export function AdminPanel({ configs, onSave }: AdminPanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [localConfigs, setLocalConfigs] = useState<PrizeConfig[]>([])

  useEffect(() => {
    if (isOpen) {
      setLocalConfigs(JSON.parse(JSON.stringify(configs)))
    }
  }, [isOpen, configs])

  const handleAddPrize = () => {
    const newPrize: PrizeConfig = {
      id: `prize_${Date.now()}`,
      name: "Tên giải thưởng mới",
      isPredetermined: false,
      excelCell: "",
    }
    setLocalConfigs([...localConfigs, newPrize])
  }

  const handleUpdatePrize = (index: number, updates: Partial<PrizeConfig>) => {
    const updated = [...localConfigs]
    updated[index] = { ...updated[index], ...updates }
    setLocalConfigs(updated)
  }

  const handleRemovePrize = (index: number) => {
    const updated = [...localConfigs]
    updated.splice(index, 1)
    setLocalConfigs(updated)
  }

  const handleSave = () => {
    onSave(localConfigs)
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.05em",
            padding: "6px 12px",
            height: 34,
            background: "rgba(41,146,139,0.1)",
            border: "1.5px solid rgba(41,146,139,0.28)",
            color: "rgba(82,193,182,0.85)",
            borderRadius: 10,
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(41,146,139,0.2)"
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(82,193,182,0.45)"
            ;(e.currentTarget as HTMLButtonElement).style.color = "rgba(82,193,182,1)"
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(41,146,139,0.1)"
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(41,146,139,0.28)"
            ;(e.currentTarget as HTMLButtonElement).style.color = "rgba(82,193,182,0.85)"
          }}
        >
          <Settings className="w-4 h-4 mr-2" />
          Cấu hình Giải Thưởng
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] bg-black/95 border-2 border-[#29928B]/40 text-white max-h-[85vh] flex flex-col backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#52C1B6] flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Cấu hình Cơ Cấu Giải Thưởng
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto pr-4 mt-4 space-y-6">
          <div className="bg-[#29928B]/10 p-4 rounded-lg border border-[#29928B]/30 text-sm text-gray-300">
            <p><strong className="text-[#52C1B6]">Hướng dẫn:</strong> Bật chế độ "Cơ cấu Excel" nếu bạn muốn người trúng giải được lấy từ một ô cụ thể trong file Excel.</p>
            <p className="mt-1">Ví dụ: Nếu giải Nhất lấy từ ô <strong className="text-[#52C1B6]">B40</strong>, hãy điền B40 vào ô tương ứng.</p>
          </div>

          <div className="space-y-4">
            {localConfigs.map((prize, index) => (
              <div key={prize.id} className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-4 relative">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <Label className="text-[#52C1B6]">Tên Giải Thưởng</Label>
                    <Input
                      value={prize.name}
                      onChange={(e) => handleUpdatePrize(index, { name: e.target.value })}
                      className="bg-black/50 border-white/20 text-white"
                      placeholder="VD: Giải Nhất"
                    />
                  </div>
                  
                  <div className="w-32 space-y-2">
                    <Label className="text-[#52C1B6] block text-center">Cơ cấu Excel?</Label>
                    <div className="flex justify-center items-center h-10">
                      <Switch
                        checked={prize.isPredetermined}
                        onCheckedChange={(checked) => handleUpdatePrize(index, { isPredetermined: checked })}
                      />
                    </div>
                  </div>
                </div>

                {prize.isPredetermined && (
                  <div className="flex items-center gap-4 bg-[#29928B]/10 p-3 rounded-lg border border-[#29928B]/30">
                    <Label className="text-[#52C1B6] min-w-[100px]">Ô Excel chứa tên:</Label>
                    <Input
                      value={prize.excelCell}
                      onChange={(e) => handleUpdatePrize(index, { excelCell: e.target.value.toUpperCase() })}
                      className="bg-black/50 border-[#29928B]/30 text-white focus-visible:ring-[#29928B]"
                      placeholder="VD: B40 hoặc B1-B6"
                    />
                  </div>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 text-red-500 hover:text-red-400 hover:bg-red-500/20"
                  onClick={() => handleRemovePrize(index)}
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            onClick={handleAddPrize}
            variant="outline"
            className="w-full border-dashed border-[#29928B]/40 text-[#52C1B6] hover:bg-[#29928B]/10 hover:text-[#52C1B6] hover:border-[#29928B]/60 bg-transparent h-12"
          >
            <Plus className="w-5 h-5 mr-2" />
            Thêm Giải Thưởng
          </Button>
        </div>

        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/10">
          <Button variant="ghost" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/10">
            Hủy
          </Button>
          <Button onClick={handleSave} className="bg-[#29928B] text-white hover:bg-[#24ADA0] font-bold shadow-lg shadow-[#29928B]/30">
            <Save className="w-5 h-5 mr-2" />
            Lưu Cấu Hình
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
