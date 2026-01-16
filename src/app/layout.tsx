import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trợ lý Kịch bản Video Ngắn",
  description: "Tạo kịch bản video TikTok, Reels cho doanh nghiệp nhỏ Việt Nam",
  keywords: ["video ngắn", "kịch bản", "TikTok", "Reels", "AI", "marketing"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  );
}
