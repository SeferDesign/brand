// The sign-in page of every Sefer Design Co. web app: email, password, two-factor code, "Forgot your password?" and a passkey. The app
// does the signing in; this draws the page, so it looks the same everywhere. Web only (docs/controls.md).
'use client';

import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from './alert.jsx';
import { Button } from './button.jsx';
import { Card } from './card.jsx';
import { Input } from './input.jsx';
import { Spinner } from './spinner.jsx';

function Field({ label, ...props }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <Input {...props} />
    </label>
  );
}

/**
 *   brand       the app's mark above the card.
 *   onSubmit    async ({ email, password, code }): signs in and leaves the page, or throws an Error whose message is shown.
 *   onPasskey   async (): the same with a passkey. Leave it out for no passkey button.
 *   forgotHref  where "Forgot your password?" goes; `Link` is the router's link (Next's `Link`), a plain anchor by default.
 */
export function LoginForm({ brand, onSubmit, onPasskey, forgotHref = '/forgot-password', Link = 'a' }) {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSubmitting('password');
    try {
      // Left "Signing in..." after success: the app is on its way to the next page.
      await onSubmit({ email: form.get('email'), password: form.get('password'), code: form.get('otp_attempt') });
    } catch (cause) {
      setError(cause?.message || 'Sign-in failed. Check your credentials and try again.');
      setSubmitting('');
    }
  }

  async function passkey() {
    setError('');
    setSubmitting('passkey');
    try {
      await onPasskey();
    } catch (cause) {
      setError(cause?.message || 'Passkey sign-in was cancelled or failed. Try again.');
    } finally {
      setSubmitting('');
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-4">
      {brand}
      <Card className="w-full max-w-[420px] p-8">
        <form className="grid w-full gap-4" onSubmit={submit}>
          <Field label="Email" name="email" type="email" autoComplete="username" autoFocus required />
          <Field label="Password" name="password" type="password" autoComplete="current-password" required />
          <Field label="Two-factor code" name="otp_attempt" type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={12} />
          <Link className="w-fit text-sm text-muted-foreground underline-offset-4 hover:underline" href={forgotHref}>Forgot your password?</Link>
          {error ? <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert> : null}
          <Button className="w-full" type="submit" aria-busy={submitting === 'password'} disabled={Boolean(submitting)}>
            {submitting === 'password' ? <Spinner /> : null}
            {submitting === 'password' ? 'Signing in...' : 'Sign in'}
          </Button>
          {onPasskey ? (
            <>
              <div className="flex w-full items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
                <span className="h-px flex-1 bg-border" />
                <span>or</span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <Button className="w-full" type="button" variant="outline" aria-busy={submitting === 'passkey'} disabled={Boolean(submitting)} onClick={passkey}>
                {submitting === 'passkey' ? <Spinner /> : <KeyRound aria-hidden="true" />}
                {submitting === 'passkey' ? 'Waiting for passkey...' : 'Sign in with a passkey'}
              </Button>
            </>
          ) : null}
        </form>
      </Card>
    </main>
  );
}
