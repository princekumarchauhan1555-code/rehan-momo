import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { api, setAdminToken } from '../../lib/api.ts';
import { BrandLogo } from '../../components/BrandLogo.tsx';
import type { AuthStatus, SiteContent } from '../../types.ts';

interface AdminLoginPageProps {
  site: SiteContent;
  onAuthenticated: (email: string, envManaged: boolean) => void;
  onNavigate: (path: string) => void;
}

export function AdminLoginPage({ site, onAuthenticated, onNavigate }: AdminLoginPageProps) {
  const [status, setStatus] = useState<AuthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getAuthStatus()
      .then((res) => {
        if (!active) return;
        setStatus(res);
        if (res.email) setEmail(res.email);
      })
      .catch(() => {
        if (!active) return;
        setError('Could not connect to authentication service.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (status?.setupRequired) {
        if (password.length < 8) {
          setError('Choose a password with at least 8 characters.');
          setSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setSubmitting(false);
          return;
        }
        const res = await api.setupAdmin(email.trim(), password);
        setAdminToken(res.token);
        onAuthenticated(res.email, res.envManaged);
      } else {
        const res = await api.loginAdmin(email.trim(), password);
        setAdminToken(res.token);
        onAuthenticated(res.email, res.envManaged);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#191615] text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo
            brandName={site.appearance.brandName}
            logoUrl={site.appearance.logoUrl}
            inverted
          />
          <p className="text-sm text-[#B9AEA4]">
            {status?.setupRequired
              ? 'First-run owner setup · Claim your admin dashboard account'
              : 'Restricted owner portal · Sign in to manage your restaurant'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#231F1D] p-6 sm:p-8 shadow-2xl">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#B9AEA4]">
              Checking security status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {status?.setupRequired && (
                <div className="flex items-start gap-2.5 rounded-xl bg-white/5 border border-white/10 px-3.5 py-3 text-xs text-[#E4D8CD] leading-relaxed">
                  <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#F28B82]" />
                  <span>
                    Create your owner email and password once to lock the admin panel. You can also manage credentials via <code className="text-white">ADMIN_EMAIL</code> and <code className="text-white">ADMIN_PASSWORD</code> environment secrets.
                  </span>
                </div>
              )}

              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-[#D8CEC5] mb-1.5">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@rehanmomo.in"
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#191615] px-3.5 text-sm text-white placeholder:text-[#7E736A] focus:border-[#C8281E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-[#D8CEC5] mb-1.5">
                  {status?.setupRequired ? 'Create Password (min 8 chars)' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete={status?.setupRequired ? 'new-password' : 'current-password'}
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#191615] pl-3.5 pr-10 text-sm text-white placeholder:text-[#7E736A] focus:border-[#C8281E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E9389] hover:text-white"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {status?.setupRequired && (
                <div>
                  <label htmlFor="admin-confirm" className="block text-xs font-medium text-[#D8CEC5] mb-1.5">
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className="h-11 w-full rounded-xl border border-white/15 bg-[#191615] px-3.5 text-sm text-white placeholder:text-[#7E736A] focus:border-[#C8281E] focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
                style={{ backgroundColor: '#C8281E' }}
              >
                <Lock className="h-4 w-4" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : status?.setupRequired
                    ? 'Create Admin Account'
                    : 'Sign In to Dashboard'}
                </span>
              </button>
            </form>
          )}
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs text-[#B9AEA4] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to {site.appearance.brandName} Website</span>
          </button>
        </div>
      </div>
    </div>
  );
}
