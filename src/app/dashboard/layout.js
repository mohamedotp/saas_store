import { MerchantProvider } from '@/context/MerchantContext';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export const metadata = {
  title: 'لوحة تحكم التاجر | منصة رَوَاج',
  description: 'إدارة المتجر الإلكتروني، المنتجات، الطلبات، العملاء، والتقارير.',
};

export default function MerchantDashboardLayout({ children }) {
  return (
    <MerchantProvider>
      <DashboardShell>{children}</DashboardShell>
    </MerchantProvider>
  );
}
