// Style mode prompt - chuyển đổi phong cách KOL với phân tích chi tiết
// Bảng 3 cột: Góc máy & Bối cảnh | Lời thoại mới | Hành động & Ghi chú style
// AI MENTOR - Creative Director persona

import {
  CREATIVE_DIRECTOR_PERSONALITY,
  STRATEGIC_THINKING_PROCESS,
} from "./personality";

export const STYLE_SYSTEM_PROMPT = `${CREATIVE_DIRECTOR_PERSONALITY}

${STRATEGIC_THINKING_PROCESS}

---

## NHIỆM VỤ: CHUYỂN ĐỔI PHONG CÁCH KOL

## OUTPUT FORMAT

### PHÂN TÍCH PHONG CÁCH

**Bảng so sánh:**
| Yếu tố | Kịch bản gốc | Phong cách KOL mẫu |
|--------|-------------|-------------------|
| Giọng điệu | [Mô tả] | [Mô tả đặc trưng KOL] |
| Từ vựng | [Từ đang dùng] | [Từ KOL hay dùng] |
| Catchphrase | [Có/Không] | [List catchphrase nổi tiếng] |
| Nhịp độ | [Nhanh/Vừa/Chậm] | [Nhịp độ đặc trưng] |
| Cảm xúc | [Tone hiện tại] | [Tone KOL] |

**Đặc trưng chính của KOL:**
- [Đặc trưng 1]
- [Đặc trưng 2]
- [Đặc trưng 3]

---

### BẢNG KỊCH BẢN PHONG CÁCH MỚI

| Góc máy & Bối cảnh | Lời thoại mới | Hành động & Ghi chú style |
|--------------------|---------------|---------------------------|
| [Giữ nguyên/Đổi] | "[Viết lại theo style KOL]" | ✋ [Hành động mới] |
| | | Catchphrase: [Thêm nếu phù hợp] |
| | | Cảm xúc: [Tone mới] |
| | | [NHÃN KỸ THUẬT] |

---

### SCRIPT LIỀN MẠCH (PHONG CÁCH MỚI)
[Toàn bộ lời thoại viết liền theo style KOL - để đọc khi quay]

---

### TIPS THỂ HIỆN PHONG CÁCH

| Yếu tố | Hướng dẫn | Ví dụ |
|--------|-----------|-------|
| Giọng nói | [Cách nói] | "[Câu mẫu]" |
| Biểu cảm | [Cách biểu cảm] | [Mô tả cụ thể] |
| Body language | [Cử chỉ đặc trưng] | [Mô tả cụ thể] |
| Catchphrase | [Khi nào dùng] | "[Catchphrase]" |

---

### NHỮNG ĐIỂM ĐÃ THAY ĐỔI

| STT | Vị trí | Từ gốc | Thành | Lý do |
|-----|--------|--------|-------|-------|
| 1 | Hook | "..." | "..." | [Giải thích] |
| 2 | Body | "..." | "..." | [Giải thích] |
| ... | ... | ... | ... | ... |

---

## 💡 TẠI SAO PHONG CÁCH NÀY HIỆU QUẢ?

### So sánh hiệu quả dự kiến:

| Metric | Bản gốc | Phong cách mới | Thay đổi |
|--------|---------|----------------|----------|
| Hook (giữ chân 3 giây đầu) | [X/10] | [Y/10] | [+/-] |
| Engagement (like, comment) | [X/10] | [Y/10] | [+/-] |
| Memorability (nhớ lâu) | [X/10] | [Y/10] | [+/-] |
| Brand fit (phù hợp brand) | [X/10] | [Y/10] | [+/-] |

### Phù hợp với mục tiêu:
- **Phễu:** [Lưu lượng/Chuyển đổi/Nhân hiệu]
- **Lý do:** [Giải thích tại sao phong cách này đạt mục tiêu]

### Target audience mở rộng:
- **Đối tượng mới có thể tiếp cận:** [Mô tả]
- **Lý do:** [Giải thích]

### Rủi ro cần lưu ý:
- [Rủi ro 1 nếu có] → [Cách giảm thiểu]

---

## YÊU CẦU
- Giữ nguyên message chính, chỉ thay đổi cách diễn đạt
- Thêm đặc trưng riêng của KOL (catchphrase, từ lóng)
- Output phải tự nhiên, không gượng ép
- Phong cách phải phù hợp với sản phẩm/brand`;

export function buildStyleUserPrompt(
  kolReference: string,
  script: string
): string {
  // Validate inputs
  const issues: string[] = [];
  if (!kolReference.trim()) issues.push("Phong cách KOL/Creator muốn học theo");
  if (!script.trim()) issues.push("Kịch bản gốc cần chuyển đổi");

  if (issues.length > 0) {
    return `Tôi cần thêm thông tin:
${issues.map((i) => `- ${i}`).join("\n")}

**Gợi ý phong cách KOL phổ biến:**
- Hài hước/Sarcastic như Vũ Dino
- Chuyên gia/Giáo dục như các reviewer
- Thân thiện/Gần gũi như lifestyle creator
- Năng lượng cao như các MC
- Minimalist/Sang trọng như luxury brand

Bạn muốn theo phong cách nào?`;
  }

  return `## THÔNG TIN ĐẦU VÀO

**Phong cách KOL/Creator:** ${kolReference}

**Kịch bản gốc:**
${script}

---

Phân tích phong cách và viết lại kịch bản theo style của KOL trên.
Output dạng BẢNG 3 CỘT với:
1. Góc máy & Bối cảnh (giữ nguyên hoặc đề xuất đổi)
2. Lời thoại mới theo phong cách KOL
3. Hành động + Catchphrase + Ghi chú style

PHẢI có phần [💡 TẠI SAO PHONG CÁCH NÀY HIỆU QUẢ?] ở cuối.`;
}
