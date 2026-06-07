import { Sidebar } from '@/components/layout/Sidebar';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full overflow-hidden">
      <Sidebar role="teacher" />
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
