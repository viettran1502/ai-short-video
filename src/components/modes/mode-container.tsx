interface ModeContainerProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function ModeContainer({
  title,
  description,
  children,
}: ModeContainerProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-gray-600">{description}</p>
        )}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
