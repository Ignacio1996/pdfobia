export default function EditorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-zinc-100 dark:bg-zinc-900">
      {children}
    </div>
  );
}
