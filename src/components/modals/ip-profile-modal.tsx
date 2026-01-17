"use client";

// IP Profile Setup Modal
// Allows users to configure their personal/brand profile
// Used for first-time setup or editing existing profile

import { memo, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useIPProfile } from "@/contexts/ip-profile-context";
import type { IPProfile } from "@/types";

interface IPProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

// Form steps
const STEPS = [
  { id: "basic", title: "Thông tin cơ bản", icon: "👤" },
  { id: "customer", title: "Khách hàng mục tiêu", icon: "🎯" },
  { id: "style", title: "Phong cách nội dung", icon: "✨" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

export const IPProfileModal = memo(function IPProfileModal({
  isOpen,
  onClose,
  onComplete,
}: IPProfileModalProps) {
  const { profile, updateProfile } = useIPProfile();
  const [currentStep, setCurrentStep] = useState<StepId>("basic");
  const [formData, setFormData] = useState<IPProfile>(profile);

  // Sync form data with profile when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(profile);
      setCurrentStep("basic");
    }
  }, [isOpen, profile]);

  // Update form field
  const handleChange = useCallback(
    (field: keyof IPProfile, value: string | string[]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  // Navigate between steps
  const goToStep = useCallback((step: StepId) => {
    setCurrentStep(step);
  }, []);

  const goNext = useCallback(() => {
    const currentIndex = STEPS.findIndex((s) => s.id === currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCurrentStep(STEPS[currentIndex + 1].id);
    }
  }, [currentStep]);

  const goPrev = useCallback(() => {
    const currentIndex = STEPS.findIndex((s) => s.id === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(STEPS[currentIndex - 1].id);
    }
  }, [currentStep]);

  // Save and close
  const handleSave = useCallback(() => {
    updateProfile(formData);
    onComplete?.();
    onClose();
  }, [formData, updateProfile, onComplete, onClose]);

  // Skip setup
  const handleSkip = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!isOpen) return null;

  const currentStepIndex = STEPS.findIndex((s) => s.id === currentStep);
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleSkip}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Thiết lập Hồ sơ IP
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                Giúp AI hiểu bạn tốt hơn
              </p>
            </div>
            <button
              onClick={handleSkip}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center gap-2 mt-4">
            {STEPS.map((step, index) => (
              <button
                key={step.id}
                onClick={() => goToStep(step.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                  currentStep === step.id
                    ? "bg-purple-600 text-white"
                    : index < currentStepIndex
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-500"
                )}
              >
                <span>{step.icon}</span>
                <span className="hidden sm:inline">{step.title}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-[60vh] overflow-y-auto">
          {currentStep === "basic" && (
            <BasicInfoStep formData={formData} onChange={handleChange} />
          )}
          {currentStep === "customer" && (
            <CustomerStep formData={formData} onChange={handleChange} />
          )}
          {currentStep === "style" && (
            <StyleStep formData={formData} onChange={handleChange} />
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={handleSkip}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Bỏ qua
          </button>

          <div className="flex items-center gap-3">
            {!isFirstStep && (
              <button
                onClick={goPrev}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                ← Quay lại
              </button>
            )}

            {isLastStep ? (
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
              >
                Hoàn tất ✓
              </button>
            ) : (
              <button
                onClick={goNext}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
              >
                Tiếp theo →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

// Step 1: Basic Info
function BasicInfoStep({
  formData,
  onChange,
}: {
  formData: IPProfile;
  onChange: (field: keyof IPProfile, value: string | string[]) => void;
}) {
  return (
    <div className="space-y-4">
      <FormField
        label="Tên hoặc Biệt danh"
        placeholder="VD: Chị Hương Bakery, Anh Minh Review..."
        value={formData.name}
        onChange={(v) => onChange("name", v)}
      />

      <FormField
        label="Ngành hàng"
        placeholder="VD: F&B, Thời trang, Mỹ phẩm..."
        value={formData.industry}
        onChange={(v) => onChange("industry", v)}
      />

      <FormField
        label="Sản phẩm/Dịch vụ chính"
        placeholder="VD: Bánh sinh nhật, Quần áo nam, Skincare..."
        value={formData.mainProduct}
        onChange={(v) => onChange("mainProduct", v)}
      />

      <FormField
        label="Phân khúc giá"
        placeholder="VD: Bình dân (50-200k), Trung cấp (500k-2tr)..."
        value={formData.priceRange}
        onChange={(v) => onChange("priceRange", v)}
      />

      <FormField
        label="Địa điểm kinh doanh"
        placeholder="VD: HCM, Hà Nội, Online toàn quốc..."
        value={formData.location}
        onChange={(v) => onChange("location", v)}
      />
    </div>
  );
}

// Step 2: Customer Info
function CustomerStep({
  formData,
  onChange,
}: {
  formData: IPProfile;
  onChange: (field: keyof IPProfile, value: string | string[]) => void;
}) {
  return (
    <div className="space-y-4">
      <FormField
        label="Độ tuổi khách hàng"
        placeholder="VD: 25-35 tuổi, Gen Z (18-24), Trung niên..."
        value={formData.customerAge}
        onChange={(v) => onChange("customerAge", v)}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Giới tính khách hàng
        </label>
        <div className="flex gap-2">
          {["Nam", "Nữ", "Cả hai"].map((option) => (
            <button
              key={option}
              onClick={() => onChange("customerGender", option)}
              className={cn(
                "flex-1 py-2 px-4 rounded-lg text-sm font-medium border-2 transition-all",
                formData.customerGender === option
                  ? "border-purple-500 bg-purple-50 text-purple-700"
                  : "border-gray-200 text-gray-600 hover:border-gray-300"
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <FormField
        label="Nỗi đau chính của khách hàng"
        placeholder="VD: Không có thời gian nấu ăn, Da mụn không biết chữa..."
        value={formData.mainPainPoint}
        onChange={(v) => onChange("mainPainPoint", v)}
        multiline
      />

      <FormField
        label="Khao khát chính của khách hàng"
        placeholder="VD: Muốn được khen xinh, Muốn tiết kiệm thời gian..."
        value={formData.mainDesire}
        onChange={(v) => onChange("mainDesire", v)}
        multiline
      />
    </div>
  );
}

// Step 3: Content Style
function StyleStep({
  formData,
  onChange,
}: {
  formData: IPProfile;
  onChange: (field: keyof IPProfile, value: string | string[]) => void;
}) {
  const toneOptions = [
    { id: "funny", label: "Hài hước", icon: "😄", desc: "Dí dỏm, tạo tiếng cười" },
    { id: "expert", label: "Chuyên gia", icon: "🎓", desc: "Uy tín, đáng tin cậy" },
    { id: "friendly", label: "Thân thiện", icon: "🤗", desc: "Gần gũi, như bạn bè" },
  ] as const;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Giọng điệu nội dung
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {toneOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => onChange("tone", option.id)}
              className={cn(
                "flex flex-col items-center p-3 rounded-xl border-2 transition-all",
                formData.tone === option.id
                  ? "border-purple-500 bg-purple-50"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <span className="text-2xl mb-1">{option.icon}</span>
              <span
                className={cn(
                  "text-sm font-medium",
                  formData.tone === option.id ? "text-purple-700" : "text-gray-700"
                )}
              >
                {option.label}
              </span>
              <span className="text-[10px] text-gray-500 mt-0.5">
                {option.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Từ cửa miệng / Catchphrases (nếu có)
        </label>
        <textarea
          value={formData.catchphrases.join("\n")}
          onChange={(e) => onChange("catchphrases", e.target.value.split("\n").filter(Boolean))}
          placeholder="VD:&#10;Ngon lắm nha&#10;Bà con ơi..."
          rows={3}
          className={cn(
            "w-full px-4 py-3 rounded-xl",
            "border border-gray-200 bg-gray-50",
            "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent",
            "text-sm placeholder:text-gray-400 resize-none"
          )}
        />
        <p className="text-xs text-gray-500 mt-1">
          Mỗi catchphrase một dòng
        </p>
      </div>

      {/* Preview */}
      <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
        <h4 className="text-sm font-semibold text-gray-800 mb-2">
          📋 Tóm tắt hồ sơ
        </h4>
        <div className="text-xs text-gray-600 space-y-1">
          <p>
            <strong>IP:</strong> {formData.name || "Chưa nhập"} - {formData.industry || "Chưa có ngành"}
          </p>
          <p>
            <strong>Sản phẩm:</strong> {formData.mainProduct || "Chưa nhập"}
          </p>
          <p>
            <strong>Khách hàng:</strong> {formData.customerAge || "?"}, {formData.customerGender || "?"}
          </p>
          <p>
            <strong>Phong cách:</strong>{" "}
            {toneOptions.find((t) => t.id === formData.tone)?.label || "Thân thiện"}
          </p>
        </div>
      </div>
    </div>
  );
}

// Reusable form field component
function FormField({
  label,
  placeholder,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
}) {
  const inputClass = cn(
    "w-full px-4 py-3 rounded-xl",
    "border border-gray-200 bg-gray-50",
    "focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent",
    "text-sm placeholder:text-gray-400"
  );

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          className={cn(inputClass, "resize-none")}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
    </div>
  );
}
