interface HeaderProps {
  title?: string;
}

export function Header({ title = "Trợ lý Kịch bản Video" }: HeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white px-4 py-3">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
        <span className="text-xs text-gray-500">Powered by AI</span>
      </div>
    </header>
  );
}
