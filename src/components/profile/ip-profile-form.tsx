"use client";

// IP Profile form - displays in sidebar, persists user information
// This info is sent with every AI request for consistent context

import { useState } from "react";
import { useIPProfile } from "@/contexts/ip-profile-context";
import { cn } from "@/lib/utils";

interface IPProfileFormProps {
  className?: string;
  collapsed?: boolean;
}

export function IPProfileForm({ className, collapsed = false }: IPProfileFormProps) {
  const { profile, updateProfile, isProfileComplete } = useIPProfile();
  const [isExpanded, setIsExpanded] = useState(true);

  if (collapsed) {
    return (
      <div className={cn("p-2", className)}>
        <button
          className="w-full rounded-lg bg-gray-100 p-2 text-center"
          title="Mở rộng hồ sơ IP"
        >
          👤
        </button>
      </div>
    );
  }

  return (
    <div className={cn("border-t border-gray-200", className)}>
      {/* Header - collapsible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">👤</span>
          <span className="text-sm font-medium text-gray-700">Hồ sơ IP</span>
          {isProfileComplete && (
            <span className="rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-medium text-green-700">
              ✓
            </span>
          )}
        </div>
        <span className="text-gray-400">{isExpanded ? "▼" : "▶"}</span>
      </button>

      {isExpanded && (
        <div className="space-y-3 px-3 pb-3">
          {/* Basic info section */}
          <div className="space-y-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Thông tin cơ bản
            </p>
            <input
              type="text"
              placeholder="Tên/Biệt danh của bạn"
              value={profile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
            <input
              type="text"
              placeholder="Ngành hàng (VD: Mỹ phẩm)"
              value={profile.industry}
              onChange={(e) => updateProfile({ industry: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
            <input
              type="text"
              placeholder="Sản phẩm/Dịch vụ chính"
              value={profile.mainProduct}
              onChange={(e) => updateProfile({ mainProduct: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Mức giá"
                value={profile.priceRange}
                onChange={(e) => updateProfile({ priceRange: e.target.value })}
                className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
              <input
                type="text"
                placeholder="Địa điểm"
                value={profile.location}
                onChange={(e) => updateProfile({ location: e.target.value })}
                className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
            </div>
          </div>

          {/* Customer info section */}
          <div className="space-y-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Khách hàng mục tiêu
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Độ tuổi (25-35)"
                value={profile.customerAge}
                onChange={(e) => updateProfile({ customerAge: e.target.value })}
                className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />
              <select
                value={profile.customerGender}
                onChange={(e) => updateProfile({ customerGender: e.target.value })}
                className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
              >
                <option value="">Giới tính</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Cả hai">Cả hai</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Nỗi đau chính của khách hàng"
              value={profile.mainPainPoint}
              onChange={(e) => updateProfile({ mainPainPoint: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
            <input
              type="text"
              placeholder="Khao khát chính của khách hàng"
              value={profile.mainDesire}
              onChange={(e) => updateProfile({ mainDesire: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
          </div>

          {/* Style section */}
          <div className="space-y-2">
            <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Phong cách nội dung
            </p>
            <div className="flex gap-1">
              {(["funny", "expert", "friendly"] as const).map((tone) => (
                <button
                  key={tone}
                  onClick={() => updateProfile({ tone })}
                  className={cn(
                    "flex-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors",
                    profile.tone === tone
                      ? "bg-blue-500 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  {tone === "funny" && "😄 Hài hước"}
                  {tone === "expert" && "🎓 Chuyên gia"}
                  {tone === "friendly" && "🤗 Gần gũi"}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder='Từ cửa miệng (VD: "Nói thật nha", "Mình thấy...")'
              value={profile.catchphrases.join(", ")}
              onChange={(e) =>
                updateProfile({
                  catchphrases: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs focus:border-blue-300 focus:outline-none focus:ring-1 focus:ring-blue-300"
            />
          </div>

          {/* Status indicator */}
          <div
            className={cn(
              "rounded-lg p-2 text-center text-xs",
              isProfileComplete
                ? "bg-green-50 text-green-700"
                : "bg-yellow-50 text-yellow-700"
            )}
          >
            {isProfileComplete
              ? "✓ Đã lưu - AI sẽ nhớ thông tin này"
              : "⚠️ Điền thêm để AI hiểu bạn hơn"}
          </div>
        </div>
      )}
    </div>
  );
}
