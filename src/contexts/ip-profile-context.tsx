"use client";

// IP Profile Context - stores user profile that persists across all AI requests
// This context provides profile data to be included in every AI prompt

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { IPProfile } from "@/types";

const DEFAULT_PROFILE: IPProfile = {
  name: "",
  industry: "",
  mainProduct: "",
  priceRange: "",
  location: "",
  customerAge: "",
  customerGender: "",
  mainPainPoint: "",
  mainDesire: "",
  tone: "friendly",
  catchphrases: [],
};

interface IPProfileContextType {
  profile: IPProfile;
  updateProfile: (updates: Partial<IPProfile>) => void;
  resetProfile: () => void;
  isProfileComplete: boolean;
  getProfilePrompt: () => string;
}

const IPProfileContext = createContext<IPProfileContextType | null>(null);

const STORAGE_KEY = "ai-mentor-ip-profile";

export function IPProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<IPProfile>(DEFAULT_PROFILE);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setProfile({ ...DEFAULT_PROFILE, ...parsed });
      }
    } catch (err) {
      console.error("Failed to load IP profile:", err);
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      } catch (err) {
        console.error("Failed to save IP profile:", err);
      }
    }
  }, [profile, isHydrated]);

  const updateProfile = useCallback((updates: Partial<IPProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // Check if profile has enough info
  const isProfileComplete = Boolean(
    profile.name && profile.mainProduct && profile.customerAge
  );

  // Generate prompt string to include in AI requests
  const getProfilePrompt = useCallback(() => {
    if (!profile.name && !profile.mainProduct) {
      return "";
    }

    const toneMap = {
      funny: "Hài hước, dí dỏm, tạo tiếng cười",
      expert: "Chuyên gia, đáng tin cậy, có kiến thức sâu",
      friendly: "Gần gũi, thân thiện, như người quen",
    };

    return `
## HỒ SƠ IP (Luôn nhớ thông tin này)

### Thông tin cơ bản:
- Tên/Biệt danh: ${profile.name || "Chưa có"}
- Ngành hàng: ${profile.industry || "Chưa có"}
- Sản phẩm/Dịch vụ: ${profile.mainProduct || "Chưa có"}
- Mức giá: ${profile.priceRange || "Chưa có"}
- Địa điểm: ${profile.location || "Chưa có"}

### Khách hàng mục tiêu:
- Độ tuổi: ${profile.customerAge || "Chưa có"}
- Giới tính: ${profile.customerGender || "Chưa có"}
- Nỗi đau chính: ${profile.mainPainPoint || "Chưa có"}
- Khao khát chính: ${profile.mainDesire || "Chưa có"}

### Phong cách nội dung:
- Giọng điệu: ${toneMap[profile.tone]}
${profile.catchphrases.length > 0 ? `- Từ cửa miệng: "${profile.catchphrases.join('", "')}"` : ""}

---
`.trim();
  }, [profile]);

  return (
    <IPProfileContext.Provider
      value={{
        profile,
        updateProfile,
        resetProfile,
        isProfileComplete,
        getProfilePrompt,
      }}
    >
      {children}
    </IPProfileContext.Provider>
  );
}

export function useIPProfile() {
  const context = useContext(IPProfileContext);
  if (!context) {
    throw new Error("useIPProfile must be used within IPProfileProvider");
  }
  return context;
}
