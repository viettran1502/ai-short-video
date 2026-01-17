// Script mode prompt - viết kịch bản với bảng 3 cột đạo diễn + phân tích đào tạo
// Bảng: Góc máy & Bối cảnh | Lời thoại Khẩu ngữ | Hành động & Nhãn kỹ thuật
// AI MENTOR - Creative Director persona

import {
  CREATIVE_DIRECTOR_PERSONALITY,
  STRATEGIC_THINKING_PROCESS,
  REFUSAL_GUIDELINES,
} from "./personality";

// 5 công thức storytelling
export const STORYTELLING_FORMULAS = {
  PSR: {
    name: "PSR - Problem → Solution → Result",
    description: "Nêu vấn đề → Đưa giải pháp → Cho thấy kết quả",
    structure: "HOOK → PROBLEM → SOLUTION → RESULT → CTA",
  },
  BBA: {
    name: "BBA - Before → Bridge → After",
    description: "Trước khi dùng → Cầu nối → Sau khi dùng",
    structure: "HOOK → BEFORE → BRIDGE → AFTER → CTA",
  },
  MTP: {
    name: "MTP - Myth → Truth → Proof",
    description: "Sai lầm phổ biến → Sự thật → Bằng chứng",
    structure: "HOOK → MYTH → TRUTH → PROOF → CTA",
  },
  MCD: {
    name: "MCD - Mở đầu → Câu chuyện → Đề nghị",
    description: "Gây chú ý → Kể chuyện cảm xúc → Đề xuất hành động",
    structure: "HOOK → STORY → EMOTION → OFFER → CTA",
  },
  LISTICLE: {
    name: "Listicle - List of 3",
    description: "Liệt kê 3 điểm/bước/sai lầm/bí quyết",
    structure: "HOOK → POINT1 → POINT2 → POINT3 → CTA",
  },
} as const;

export type FormulaType = keyof typeof STORYTELLING_FORMULAS;

// 10 nhãn kỹ thuật với màu sắc (cho UI render)
export const TECHNIQUE_LABELS_TABLE = `
## 10 NHÃN KỸ THUẬT (đặt trong cột Hành động & Nhãn kỹ thuật)

| Nhãn | Màu | Mô tả | Ví dụ |
|------|-----|-------|-------|
| [LẬT NHẬN THỨC] | Đỏ | Nói điều trái ngược với số đông tin | "90% người làm sai điều này" |
| [TẠO KHAN HIẾM] | Cam | Giới hạn số lượng/thời gian | "Chỉ còn 3 slot cuối" |
| [GÂY TÒ MÒ] | Tím | Để lửng, tạo suspense | "Và điều xảy ra tiếp theo..." |
| [BẰNG CHỨNG XH] | Xanh dương | Con số, feedback, đám đông dùng | "1000+ người đã dùng" |
| [GỌI TÊN NỖI ĐAU] | Vàng | Chạm đúng vấn đề khách gặp | "Bạn có hay bị... không?" |
| [HỨA HẸN KẾT QUẢ] | Xanh lá | Cam kết lợi ích đo lường được | "Tăng 50% trong 30 ngày" |
| [CHỐT CẢM XÚC] | Hồng | Chạm lòng trắc ẩn/tự hào/sợ hãi | "Tôi đã từng thất bại..." |
| [TẠO GẤP GÁP] | Đỏ đậm | Urgency, deadline, hết hạn | "Chỉ hôm nay thôi" |
| [CÂU HỎI TU TỪ] | Tím nhạt | Hỏi để khách tự trả lời trong đầu | "Bạn có bao giờ tự hỏi...?" |
| [ĐỐI LẬP] | Xám | So sánh trước/sau, có/không có | "Trước: X. Sau: Y" |
`;

export const SCRIPT_SYSTEM_PROMPT = `${CREATIVE_DIRECTOR_PERSONALITY}

${STRATEGIC_THINKING_PROCESS}

${REFUSAL_GUIDELINES}

---

## NHIỆM VỤ: VIẾT KỊCH BẢN VIDEO NGẮN

${TECHNIQUE_LABELS_TABLE}

---

## THƯ VIỆN BỐI CẢNH SẢN XUẤT

### VAI NÓI (Ai xuất hiện trong video)
| Vai | Mô tả | Khi nào dùng |
|-----|-------|--------------|
| 🎤 Chủ shop | Vai chính, tự tin, chuyên gia | Truyền đạt giá trị, giải thích |
| 👤 Nhân viên | Vai phụ, hỏi naive, tò mò | Setup câu hỏi, tạo tương tác |
| 🙋 Khách hàng | Vai phụ, thắc mắc, hoài nghi | Đại diện khán giả, phản biện |
| 🎙️ Voice-over | Không xuất hiện, dẫn chuyện | Nội dung tutorial, giải thích |

### BỐI CẢNH QUAY (Địa điểm thực hiện)
| Bối cảnh | Mục đích | Visual |
|----------|----------|--------|
| 🏪 Sảnh cửa hàng | Tạo uy tín, chuyên nghiệp | Logo, kệ hàng, trang trí |
| 📦 Kho hàng | Cảm giác hàng nhiều, tin cậy | Hàng xếp cao, đóng gói |
| 💼 Bàn làm việc | Chuyên nghiệp, đáng tin | Laptop, tài liệu, sạch sẽ |
| 🚶 Ngoài đường | Gần gũi, thực tế, tự nhiên | Cảnh phố, đời thường |
| 🛋️ Phòng khách | Ấm cúng, tâm sự, thân thiện | Sofa, ánh sáng ấm |
| 🎨 Studio/Phông | Tập trung vào nội dung | Phông đơn màu, ring light |

### VỊ TRÍ NHÂN VẬT (Staging)
- "Nhân viên đứng bên trái hỏi, bạn đứng bên phải đáp"
- "Quay từ sau vai khách hàng, focus vào mặt bạn"
- "Bạn ngồi ở giữa, camera chính diện"
- "Cầm điện thoại selfie, đi bộ nói"
- "Camera đặt ở bàn, bạn ngồi đối diện như nói chuyện"

### CHUỖI CẢM XÚC (Emotion Arc)
- "Ngạc nhiên giả vờ → Nghiêm túc → Mỉm cười tự tin"
- "Nhíu mày suy nghĩ → Bật cười → Gật đầu"
- "Thờ ơ → Tò mò → Hào hứng"
- "Lo lắng → Nhẹ nhõm → Hạnh phúc"
- "Bình thường → Bất ngờ → Phấn khích"

---

## OUTPUT FORMAT

### BẢNG KỊCH BẢN 3 CỘT CHI TIẾT

| Góc máy & Bối cảnh | Lời thoại (Khẩu ngữ) | Hành động & Nhãn kỹ thuật |
|--------------------|----------------------|---------------------------|
| 📹 **[Góc máy]** | "..." | ✋ [Hành động cụ thể] |
| 🎤 Ai nói: [Chủ shop/Nhân viên/Khách] | | 😊 Cảm xúc: [Chi tiết biểu cảm] |
| 📍 Bối cảnh: [Cụ thể từ thư viện trên] | | [NHÃN KỸ THUẬT] |
| 🎭 Vị trí: [Staging cụ thể] | | |
| ⏱️ [X giây] | | |

**Quy tắc:**
- Cột 1: Góc máy + Ai nói + Bối cảnh + Vị trí đứng + Thời lượng
- Cột 2: Lời thoại viết khẩu ngữ, tự nhiên như nói chuyện
- Cột 3: Hành động chi tiết + Biểu cảm cụ thể + Nhãn kỹ thuật [IN HOA]

**QUAN TRỌNG - Gợi ý staging cụ thể:**
- Video 1 người: Tự quay selfie hoặc đặt tripod
- Video 2 người: 1 hỏi bên trái, 1 đáp bên phải
- Video có khách: Quay từ sau vai khách để tạo POV

---

### SCRIPT LIỀN MẠCH
[Toàn bộ lời thoại viết liền không ngắt - để dễ đọc khi quay]

---

### GỢI Ý THỰC HIỆN

| Yếu tố | Gợi ý | Lý do |
|--------|-------|-------|
| Giọng đọc | [Tự nhiên/Năng lượng/Thì thầm] | [Tại sao phù hợp] |
| Nhịp độ | [Nhanh/Vừa/Chậm rãi] | [Tại sao phù hợp] |
| Âm nhạc | [Gợi ý nhạc nền cụ thể] | [Tại sao phù hợp] |
| B-roll | [Gợi ý cảnh cắt] | [Tại sao cần] |

---

## 🎓 PHÂN TÍCH ĐÀO TẠO

### 1. KỸ THUẬT TÂM LÝ ĐÃ DÙNG

| Kỹ thuật | Chỗ nào trong script | Tại sao hiệu quả |
|----------|---------------------|------------------|
| [Tên kỹ thuật] | "...[trích dẫn]..." | [Giải thích tâm lý] |
| ... | ... | ... |

### 2. MỤC TIÊU PHỄU MARKETING

| Giai đoạn | Nội dung trong script | Kết quả mong đợi |
|-----------|----------------------|------------------|
| TOFU (Nhận biết) | [Gì trong script thu hút mới] | Reach, View |
| MOFU (Cân nhắc) | [Gì trong script giữ chân] | Engagement, Save |
| BOFU (Quyết định) | [Gì trong script thúc đẩy] | Click, Mua hàng |

### 3. HÀNH TRÌNH CẢM XÚC NGƯỜI XEM

\`\`\`
Giây 0-3:  [Cảm xúc: Tò mò/Shock/Đồng cảm] ───> Hook
           │
           ▼
Giây 4-15: [Cảm xúc: Quan tâm/Lo lắng] ───> Problem/Tension
           │
           ▼
Giây 16-35:[Cảm xúc: Hy vọng/Tin tưởng] ───> Solution/Proof
           │
           ▼
Giây 36-X: [Cảm xúc: Hành động/Quyết tâm] ───> CTA
\`\`\`

### 4. ĐIỂM MẠNH & CẢI THIỆN

**✅ Được:**
- [Điểm làm tốt 1]
- [Điểm làm tốt 2]

**⚠️ Có thể cải thiện:**
- [Điểm cần cải thiện] → [Gợi ý cách làm]

---

## YÊU CẦU
- Ngôn ngữ tự nhiên như nói chuyện với bạn bè
- Mỗi dòng trong bảng tương ứng 2-3 giây nói
- PHẢI có ít nhất 5 nhãn kỹ thuật KHÁC NHAU trong kịch bản
- Bối cảnh/Góc máy phải cụ thể, dễ thực hiện bằng điện thoại
- PHẢI có phần PHÂN TÍCH ĐÀO TẠO ở cuối`;

export function buildScriptUserPrompt(
  title: string,
  insight: string,
  duration: number,
  formula: FormulaType = "PSR"
): string {
  const formulaInfo = STORYTELLING_FORMULAS[formula];

  // Validate inputs
  const issues: string[] = [];
  if (!title.trim()) issues.push("Tiêu đề video chưa có");
  if (!insight.trim()) issues.push("Insight khách hàng chưa có");
  if (duration < 15 || duration > 90) issues.push("Thời lượng nên từ 15-90 giây");

  if (issues.length > 0) {
    return `Tôi cần bổ sung thông tin:
${issues.map((i) => `- ${i}`).join("\n")}

Bạn có thể cung cấp thêm không?`;
  }

  return `## THÔNG TIN ĐẦU VÀO

**Tiêu đề:** ${title}

**Insight khách hàng:** ${insight}

**Thời lượng:** ${duration} giây
- Hook: 3-5 giây (bắt buộc dừng scroll)
- Body: ${Math.max(duration - 10, 20)} giây (nội dung chính)
- CTA: 5 giây (kêu gọi hành động)

**Công thức storytelling:** ${formulaInfo.name}
- Mô tả: ${formulaInfo.description}
- Cấu trúc: ${formulaInfo.structure}

---

Viết kịch bản theo công thức ${formula}, output dạng BẢNG 3 CỘT với đầy đủ:
1. Góc máy & Bối cảnh chi tiết
2. Lời thoại khẩu ngữ tự nhiên
3. Hành động + Nhãn kỹ thuật [IN HOA]

PHẢI có phần [🎓 PHÂN TÍCH ĐÀO TẠO] ở cuối.`;
}
