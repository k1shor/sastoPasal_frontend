'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForgotPasswordMutation } from '@/store/api/auth-api';

const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address.'),
});

const fieldClass = 'h-11 rounded-xl px-3 text-sm';

function Field({ label, htmlFor, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const parsed = forgotPasswordSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }

    setError('');

    try {
      await forgotPassword({ email: parsed.data.email }).unwrap();
      setSentTo(parsed.data.email);
    } catch (err) {
      // The Express controller replies with { error }; docs/API_CONTRACT.md uses { message }.
      setFormError(
        err?.data?.error ??
          err?.data?.message ??
          'Could not send the reset link right now. Please try again.',
      );
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-10 font-poppins">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <h1 className="text-center text-[22px] font-semibold tracking-tight text-foreground">
          Forgot your <span className="text-primary">Password</span>
        </h1>

        {sentTo ? (
          <div className="mt-6 flex flex-col gap-4">
            <p
              role="status"
              className="rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-foreground"
            >
              If an account exists for <span className="font-medium">{sentTo}</span>, we sent a link
              to reset your password. Check your inbox.
            </p>
            <Button
              size="lg"
              className="h-11 w-full rounded-xl text-sm font-semibold"
              render={<Link href="/login" />}
              nativeButton={false}
            >
              Back to login
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              Enter your email address and we&apos;ll send you a reset link.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
              <Field label="Email Address" htmlFor="email" error={error}>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your email address"
                  aria-invalid={Boolean(error)}
                  className={fieldClass}
                />
              </Field>

              {formError ? (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                >
                  {formError}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="h-11 w-full rounded-xl text-sm font-semibold"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {isLoading ? 'Sending…' : 'Send reset link'}
              </Button>
            </form>
          </>
        )}

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
          Remembered it?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
