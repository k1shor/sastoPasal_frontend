import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { RegisterForm } from '@/components/auth/register-form';
import { AUTH_COOKIE } from '@/lib/auth';

export const metadata = {
  title: 'Register SastoPasal',
  description: 'Create a SastoPasal account.',
};

export default async function RegisterPage() {
  const session = (await cookies()).get(AUTH_COOKIE);

  if (session?.value) {
    redirect('/products');
  }

  return <RegisterForm />;
}
