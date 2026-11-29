import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth/login-form';
import { AUTH_COOKIE } from '@/lib/auth';

export const metadata = {
  title: 'Sign in SastoPasal',
  description: 'Sign in to the SastoPasal vendor and admin dashboard.',
};

export default async function LoginPage() {
  const session = (await cookies()).get(AUTH_COOKIE);

  if (session?.value) {
    redirect('/products');
  }

  return <LoginForm />;
}
