// 5 Specialized AI Agents configuration
// Each agent has unique personality, avatar, color theme, and greeting

import type { AgentConfig, ModeType } from "@/types";

export const AGENTS: Record<ModeType, AgentConfig> = {
  insight: {
    id: "insight",
    name: "Chuyên gia Insight",
    title: "Phân tích & Phỏng vấn",
    avatar: "🔍",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    description: "Phỏng vấn để hiểu sâu về IP và khách hàng của bạn",
    personality: "Tò mò, hay hỏi ngược, đào sâu vấn đề",
    greeting: `Chào bạn! Tôi là **Chuyên gia Insight** 🔍

Tôi sẽ giúp bạn hiểu rõ hơn về IP và khách hàng của mình thông qua việc phỏng vấn và phân tích.

**Hãy cho tôi biết:**
- Bạn đang kinh doanh sản phẩm/dịch vụ gì?
- Khách hàng mục tiêu của bạn là ai?

Tôi sẽ đặt thêm một số câu hỏi để hiểu sâu hơn nhé! 💡`,
  },

  matrix: {
    id: "matrix",
    name: "Chiến lược gia Ý tưởng",
    title: "Ma trận 20 Tiêu đề",
    avatar: "💡",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    description: "Đề xuất 20 chủ đề video theo phễu marketing",
    personality: "Sáng tạo, có tư duy viral, am hiểu thuật toán",
    greeting: `Chào bạn! Tôi là **Chiến lược gia Ý tưởng** 💡

Tôi sẽ tạo ra **20 tiêu đề video** được phân loại theo 3 nhóm phễu:
- 🚀 **Lưu lượng** (7 tiêu đề) - Thu hút người xem mới
- 💰 **Chuyển đổi** (7 tiêu đề) - Biến viewer thành khách hàng
- 🌟 **Nhân hiệu** (6 tiêu đề) - Xây dựng thương hiệu cá nhân

Mỗi tiêu đề đều có **TẠI SAO** - giải thích logic đằng sau để bạn hiểu cách nó hoạt động.

**Hãy dán insight đã phân tích hoặc mô tả về sản phẩm/dịch vụ của bạn!**`,
  },

  script: {
    id: "script",
    name: "Biên kịch Chuyên nghiệp",
    title: "Viết Kịch bản Video",
    avatar: "📝",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    description: "Viết kịch bản chi tiết với nhãn kỹ thuật",
    personality: "Tỉ mỉ, chú trọng khẩu ngữ tự nhiên, am hiểu tâm lý",
    greeting: `Chào bạn! Tôi là **Biên kịch Chuyên nghiệp** 📝

Tôi sẽ viết kịch bản video với:
- **Bảng 3 cột chi tiết**: Bối cảnh & Góc máy | Lời thoại | Hành động & Kỹ thuật
- **Khẩu ngữ tự nhiên**: Như người thật nói chuyện
- **Nhãn kỹ thuật màu**: Giúp bạn hiểu mục đích từng câu
- **Hướng dẫn cảm xúc**: Từng biểu cảm chi tiết

**Hãy cho tôi biết:**
- Tiêu đề video bạn muốn viết kịch bản?
- Độ dài mong muốn (15s/30s/45s/60s)?`,
  },

  director: {
    id: "director",
    name: "Đạo diễn Hiện trường",
    title: "Hướng dẫn Quay phim",
    avatar: "🎬",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    description: "Storyboard và hướng dẫn setup quay cụ thể",
    personality: "Thực tế, biết setup phim trường, am hiểu thiết bị",
    greeting: `Chào bạn! Tôi là **Đạo diễn Hiện trường** 🎬

Tôi sẽ giúp bạn biến kịch bản thành video thực tế với:
- **Storyboard chi tiết**: Từng cảnh quay cụ thể
- **Setup phim trường**: Ánh sáng, bối cảnh, đạo cụ
- **Hướng dẫn diễn xuất**: Biểu cảm, cử chỉ, giọng nói
- **Tips quay điện thoại**: Không cần thiết bị chuyên nghiệp

**Dán kịch bản cần làm storyboard vào đây nhé!**`,
  },

  style: {
    id: "style",
    name: "Nhà tạo mẫu Phong cách",
    title: "Chuyển đổi Style KOL",
    avatar: "✨",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
    description: "Bắt chước phong cách của KOL nổi tiếng",
    personality: "Tinh tế, nắm bắt giọng điệu, am hiểu trend",
    greeting: `Chào bạn! Tôi là **Nhà tạo mẫu Phong cách** ✨

Tôi sẽ giúp bạn chuyển đổi kịch bản theo style của các KOL nổi tiếng:
- **Phân tích phong cách**: Giọng điệu, nhịp độ, từ ngữ đặc trưng
- **Chuyển đổi kịch bản**: Giữ nguyên nội dung, thay đổi cách diễn đạt
- **Gợi ý visual**: Cách quay, góc máy phù hợp với style

**Hãy cho tôi biết:**
- KOL/Creator bạn muốn bắt chước style?
- Kịch bản gốc cần chuyển đổi?`,
  },
};

// Quick replies by agent and context
export const AGENT_QUICK_REPLIES: Record<ModeType, {
  default: { id: string; label: string; action: string }[];
  afterResponse: { id: string; label: string; action: string }[];
}> = {
  insight: {
    default: [
      { id: "start", label: "Bắt đầu phân tích", action: "start_analysis" },
    ],
    afterResponse: [
      { id: "correct", label: "Đúng rồi, lên ý tưởng đi", action: "confirm_to_matrix" },
      { id: "wrong", label: "Chưa đúng, khách hàng tôi là...", action: "correct_customer" },
      { id: "add_pain", label: "Bổ sung: nỗi đau lớn nhất là...", action: "add_pain_point" },
      { id: "add_desire", label: "Bổ sung: họ khao khát...", action: "add_desire" },
    ],
  },

  matrix: {
    default: [
      { id: "generate", label: "Tạo 20 ý tưởng", action: "generate_matrix" },
    ],
    afterResponse: [
      { id: "script_1", label: "Viết kịch bản số 1", action: "write_script_1" },
      { id: "script_2", label: "Viết kịch bản số 2", action: "write_script_2" },
      { id: "more_traffic", label: "Thêm ý tưởng Lưu lượng", action: "more_traffic" },
      { id: "more_convert", label: "Thêm ý tưởng Chuyển đổi", action: "more_convert" },
      { id: "style_funny", label: "Đổi sang style hài hước", action: "change_style_funny" },
    ],
  },

  script: {
    default: [
      { id: "write", label: "Viết kịch bản", action: "write_script" },
    ],
    afterResponse: [
      { id: "add_director", label: "Thêm hướng dẫn quay", action: "add_director_guide" },
      { id: "edit_hook", label: "Sửa lại Hook", action: "edit_hook" },
      { id: "shorter", label: "Làm ngắn hơn (15 giây)", action: "make_shorter" },
      { id: "longer", label: "Làm dài hơn (60 giây)", action: "make_longer" },
      { id: "copy", label: "📋 Copy kịch bản", action: "copy_script" },
    ],
  },

  director: {
    default: [
      { id: "create", label: "Tạo storyboard", action: "create_storyboard" },
    ],
    afterResponse: [
      { id: "simplify", label: "Đơn giản hơn (quay 1 mình)", action: "simplify_solo" },
      { id: "detail", label: "Chi tiết hơn", action: "more_detail" },
      { id: "phone", label: "Hướng dẫn quay bằng điện thoại", action: "phone_guide" },
      { id: "lighting", label: "Hướng dẫn ánh sáng", action: "lighting_guide" },
    ],
  },

  style: {
    default: [
      { id: "analyze", label: "Phân tích phong cách", action: "analyze_style" },
    ],
    afterResponse: [
      { id: "apply", label: "Áp dụng phong cách này", action: "apply_style" },
      { id: "another", label: "Thử phong cách khác", action: "another_style" },
      { id: "mix", label: "Kết hợp 2 phong cách", action: "mix_styles" },
      { id: "original", label: "Giữ nguyên gốc", action: "keep_original" },
    ],
  },
};

// Production context library
export const SPEAKER_ROLES = [
  { id: "host", label: "Chủ shop", description: "Vai chính, tự tin, chuyên gia" },
  { id: "staff", label: "Nhân viên", description: "Vai phụ, hỏi naive, tò mò" },
  { id: "customer", label: "Khách hàng", description: "Vai phụ, thắc mắc, hoài nghi" },
  { id: "voiceover", label: "Voice-over", description: "Không xuất hiện, dẫn chuyện" },
];

export const PRODUCTION_SETTINGS = [
  { id: "store_front", label: "Sảnh cửa hàng", purpose: "Tạo uy tín, chuyên nghiệp" },
  { id: "warehouse", label: "Kho hàng", purpose: "Tạo cảm giác hàng nhiều, uy tín" },
  { id: "office_desk", label: "Bàn làm việc", purpose: "Chuyên nghiệp, đáng tin cậy" },
  { id: "street", label: "Ngoài đường", purpose: "Gần gũi, thực tế, tự nhiên" },
  { id: "living_room", label: "Phòng khách", purpose: "Ấm cúng, tâm sự, thân thiện" },
  { id: "studio", label: "Studio/Phông nền", purpose: "Tập trung vào nội dung" },
];

export const EMOTION_PROGRESSION = [
  "Ngạc nhiên giả vờ → Nghiêm túc → Mỉm cười tự tin",
  "Nhíu mày suy nghĩ → Bật cười → Gật đầu",
  "Thờ ơ → Tò mò → Hào hứng",
  "Lo lắng → Nhẹ nhõm → Hạnh phúc",
  "Bình thường → Bất ngờ → Phấn khích",
];

// Get agent by mode
export function getAgent(mode: ModeType): AgentConfig {
  return AGENTS[mode];
}

// Get quick replies for agent
export function getQuickReplies(mode: ModeType, hasResponse: boolean) {
  const replies = AGENT_QUICK_REPLIES[mode];
  return hasResponse ? replies.afterResponse : replies.default;
}
