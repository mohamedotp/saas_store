import { AdminProvider } from '@/context/AdminContext';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata = {
  title: 'إدارة المنصة | Super Admin - رَوَاج',
  description: 'لوحة تحكم مالك المنصة لإدارة التجار، المتاجر، الاشتراكات، القوالب، والإعلانات.',
};

export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <AdminShell>{children}</AdminShell>
    </AdminProvider>
  );
}
