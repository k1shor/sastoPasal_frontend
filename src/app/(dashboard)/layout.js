import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { AUTH_COOKIE } from '@/lib/auth';

export default async function DashboardLayout({ children }) {
  const session = (await cookies()).get(AUTH_COOKIE);

  if (!session?.value) {
    redirect('/login');
  }

  return <DashboardShell>{children}</DashboardShell>;
}
