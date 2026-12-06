'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegisterMutation } from '@/store/api/auth-api';

const registerSchema = z
  .object({
    username: z.string().trim().min(2, 'Enter your name.'),
    email: z.email('Enter a valid email address.'),
    password: z.string().min(6, 'Use at least 6 characters.'),
    confirmPassword: z.string().min(1, 'Repeat your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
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

export function RegisterForm() {
  const [fields, setFields] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [created, setCreated] = useState(false);
  const [register, { isLoading }] = useRegisterMutation();

  function setField(key, value) {
    setFields((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const parsed = registerSchema.safeParse(fields);
    if (!parsed.success) {
      const next = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});

    try {
      // role is not sent: the backend decides what a new account gets.
      await register({
        username: parsed.data.username.trim(),
        email: parsed.data.email.trim(),
        password: parsed.data.password,
      }).unwrap();

      setCreated(true);
    } catch (error) {
      setFormError(
        error?.data?.error ??
          error?.data?.message ??
          'Could not create your account. Please try again.',
      );
    }
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-4 py-10 font-poppins">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
        <h1 className="text-center text-[22px] font-semibold tracking-tight text-foreground">
          Create your <span className="text-primary">Account</span>
        </h1>

        {created ? (
          <div className="mt-6 flex flex-col gap-4">
            <p className="rounded-lg border border-success/30 bg-success/10 px-3 py-2.5 text-sm text-foreground">
              Account created. Check your email for the verification link, then sign in.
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
          <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5">
            <Field label="Full Name" htmlFor="username" error={errors.username}>
              <Input
                id="username"
                autoComplete="name"
                value={fields.username}
                onChange={(event) => setField('username', event.target.value)}
                placeholder="Enter your name"
                aria-invalid={Boolean(errors.username)}
                className={fieldClass}
              />
            </Field>

            <Field label="Email Address" htmlFor="email" error={errors.email}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={fields.email}
                onChange={(event) => setField('email', event.target.value)}
                placeholder="Enter your email address"
                aria-invalid={Boolean(errors.email)}
                className={fieldClass}
              />
            </Field>

            <Field label="Password" htmlFor="password" error={errors.password}>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                value={fields.password}
                onChange={(event) => setField('password', event.target.value)}
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className={fieldClass}
              />
            </Field>

            <Field
              label="Confirm Password"
              htmlFor="confirmPassword"
              error={errors.confirmPassword}
            >
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={fields.confirmPassword}
                onChange={(event) => setField('confirmPassword', event.target.value)}
                placeholder="Repeat your password"
                aria-invalid={Boolean(errors.confirmPassword)}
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
              {isLoading ? 'Creating account…' : 'Register'}
            </Button>
          </form>
        )}

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
