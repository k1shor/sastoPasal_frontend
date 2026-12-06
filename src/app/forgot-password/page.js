import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';

export const metadata = {
  title: 'Reset password SastoPasal',
  description: 'Request a password reset link for your SastoPasal account.',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
