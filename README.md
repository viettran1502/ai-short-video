# AI Short Video - Trợ lý Kịch bản Video Ngắn

Web app giúp người kinh doanh nhỏ tại Việt Nam tạo kịch bản video ngắn (TikTok, Reels) với AI.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS
- **AI:** Deepseek API (deepseek-chat model)
- **Storage:** LocalStorage

## Features

### 5 AI Modes

1. **Insight** - Phân tích insight khách hàng (nỗi đau, khao khát, nỗi sợ, trigger)
2. **Matrix** - Tạo 20 tiêu đề theo 3 nhóm phễu (Lưu lượng/Chuyển đổi/Nhân hiệu)
3. **Script** - Viết kịch bản bảng 3 cột + phân tích hiệu quả
4. **Director** - Hướng dẫn quay với storyboard 3 cột
5. **Style** - Chuyển đổi phong cách theo KOL

### Workflow

```
INSIGHT → MATRIX → SCRIPT → DIRECTOR
           ↓          ↑
         STYLE ───────┘
```

## Setup

```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Add your Deepseek API key to .env.local
DEEPSEEK_API_KEY=your_key_here

# Run development server
npm run dev
```

## Project Structure

```
src/
├── app/
│   ├── api/generate/     # AI streaming endpoint
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Main app
├── components/
│   ├── layout/           # Header, sidebar, workflow indicator
│   ├── modes/            # 5 AI mode components
│   └── ui/               # Reusable UI components
├── contexts/             # Workflow state management
├── hooks/                # useStreaming, useHistory
├── lib/
│   ├── prompts/          # Vietnamese prompts for each mode
│   ├── deepseek-client.ts
│   └── storage.ts
└── types/                # TypeScript definitions
```

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Production server
npm run lint     # ESLint check
```

## Key Implementation Details

- **Streaming:** SSE-based streaming từ Deepseek API
- **Duration:** AI hỏi user thời lượng video trong conversation (không dropdown cố định)
- **History:** LocalStorage lưu 10 items gần nhất per mode
- **Responsive:** Mobile-first với sidebar toggle
