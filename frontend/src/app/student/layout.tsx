import { Sidebar } from '@/components/layout/Sidebar';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full">
      <Sidebar role="student" />
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
