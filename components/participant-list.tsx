import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Users, Trophy, Download } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import * as XLSX from "xlsx"

interface ParticipantListProps {
  participants: string[]
  winners?: { name: string; prize: string }[]
}

export function ParticipantList({ participants, winners = [] }: ParticipantListProps) {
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
      
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
      const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8" })
      
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "DanhSach_NguoiTrungThuong.xlsx"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error("Lỗi khi tạo file Excel:", error)
      alert("❌ Có lỗi xảy ra khi tạo file Excel. Hãy thử xuất lại.")
    }
  }

  return (
    <Card className="w-full bg-black/40 backdrop-blur-xl border border-white/20 shadow-2xl hover:shadow-[#FFD700]/30 transition-all duration-300 h-[600px] flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <CardTitle className="text-[#FFD700] text-2xl font-bold font-sans flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6" />
            Danh Sách
          </div>
          {participants.length > 0 && (
            <span className="bg-[#FFD700]/30 text-[#FFD700] px-3 py-1 rounded-full text-sm font-semibold border border-[#FFD700]/40 backdrop-blur-sm">
              Đã tải thành công
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex-1 flex flex-col min-h-0">
        <Tabs defaultValue="participants" className="w-full h-full flex flex-col">
          <TabsList className="w-full grid grid-cols-2 bg-black/40 border border-white/10 mb-4 h-12">
             <TabsTrigger value="participants" className="data-[state=active]:bg-[#FFD700]/20 data-[state=active]:text-[#FFD700] text-white">
              <Users className="w-4 h-4 mr-2" />
              Người Tham Gia ({participants.length})
            </TabsTrigger>
            <TabsTrigger value="winners" className="data-[state=active]:bg-[#FFD700]/20 data-[state=active]:text-[#FFD700] text-white">
              <Trophy className="w-4 h-4 mr-2" />
              Người Trúng ({winners.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="participants" className="flex-1 mt-0 min-h-0 data-[state=active]:flex data-[state=active]:flex-col">
            {participants.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <Users className="w-16 h-16 text-gray-400 mb-4 opacity-60" />
                <p className="text-white/80 text-lg">Chưa có người tham gia nào.</p>
                <p className="text-white/60 text-sm mt-2">Tải file Excel để bắt đầu</p>
              </div>
            ) : (
              <ScrollArea className="flex-1 w-full rounded-xl border border-white/20 bg-black/30 backdrop-blur-sm">
                <div className="p-4">
                  <div className="grid gap-2">
                    {participants.map((name, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-3 rounded-lg bg-black/30 hover:bg-black/50 transition-all duration-200 border border-white/10 hover:border-[#FFD700]/40 group backdrop-blur-sm"
                      >
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-[#FFD700]/30 text-[#FFD700] font-bold text-sm border border-[#FFD700]/40 backdrop-blur-sm">
                          {index + 1}
                        </div>
                        <span className="text-white font-medium group-hover:text-[#FFD700] transition-colors duration-200">
                          {name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="winners" className="flex-1 mt-0 min-h-0 data-[state=active]:flex data-[state=active]:flex-col">
            {winners.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                 <Trophy className="w-16 h-16 text-gray-400 mb-4 opacity-60" />
                <p className="text-white/80 text-lg">Chưa có người trúng giải nào.</p>
                <p className="text-white/60 text-sm mt-2">Hãy quay số để tìm người may mắn</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-end mb-2">
                  <Button 
                    onClick={handleExport}
                    variant="outline" 
                    size="sm" 
                    className="border-[#FFD700]/50 text-[#FFD700] hover:bg-[#FFD700]/20 hover:text-[#FFD700] bg-black/40 backdrop-blur-sm flex items-center h-9"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Xuất danh sách
                  </Button>
                </div>
                <ScrollArea className="flex-1 w-full rounded-xl border border-white/20 bg-black/30 backdrop-blur-sm">
                  <div className="p-4">
                    <div className="grid gap-2">
                      {[...winners].reverse().map((winner, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 rounded-lg bg-black/30 hover:bg-black/50 transition-all duration-200 border border-white/10 hover:border-[#FFD700]/40 group backdrop-blur-sm"
                        >
                          <div className="flex items-center gap-3">
                             <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500/30 text-green-400 font-bold text-sm border border-green-500/40 backdrop-blur-sm">
                              {winners.length - index}
                            </div>
                            <span className="text-white font-medium group-hover:text-[#FFD700] transition-colors duration-200">
                              {winner.name}
                            </span>
                          </div>
                          <span className="text-[#FFD700] text-sm font-semibold whitespace-nowrap bg-[#FFD700]/10 px-2 py-1 rounded-md border border-[#FFD700]/20 ml-2">
                            {winner.prize}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollArea>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
