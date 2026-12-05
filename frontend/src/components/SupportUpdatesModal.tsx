import { useState, useEffect } from 'react';
import { X, Heart, Coffee, Mail, Sparkles, CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

interface SupportUpdatesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const KOFI_URL = 'https://ko-fi.com/glitchframestudio';
const GITHUB_SPONSORS_URL = 'https://github.com/sponsors/GlitchframeStudio';
const STUDIO_EMAIL = 'app@glitchframe.studio';

export function SupportUpdatesModal({ isOpen, onClose }: SupportUpdatesModalProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'subscribed' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('SentryTemp_subscribed_email');
    if (saved) {
      setEmail(saved);
      setStatus('subscribed');
    }
  }, []);

  if (!isOpen) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setStatus('submitting');
    setErrorMsg('');

    const webhookUrl =
      (import.meta as any).env?.VITE_UPDATES_WEBHOOK_URL ||
      'https://glitchframe.studio/api/subscribe';
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: trimmed,
          source: 'sentrytemp-opensource',
          segment: 'open-source-tools',
          subscribedAt: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error('Subscription request failed');
    } catch {
      setStatus('error');
      setErrorMsg('Could not reach signup server. Use the direct email link below.');
      return;
    }

    localStorage.setItem('SentryTemp_subscribed_email', trimmed);
    setStatus('subscribed');
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-accent/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">
                SentryTemp Open-Source <span className="text-xs font-mono text-primary ml-1">v1.0.0</span>
              </h2>
              <p className="text-xs text-muted-foreground">
                Support development &amp; get free upcoming tools
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close modal">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-5 space-y-6">
          {/* Donations Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Support the Project
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              SentryTemp is 100% free and MIT open-source. If it saves your team time, consider backing future releases and security tools by Glitchframe Studio.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={GITHUB_SPONSORS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-accent/30 hover:bg-accent text-foreground text-xs font-medium transition-colors"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>GitHub Sponsors</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
              <a
                href={KOFI_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-xs font-medium transition-opacity"
              >
                <Coffee className="w-4 h-4" />
                <span>Support on Ko-fi</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
            </div>
          </div>

          <div className="border-t border-border" />

          {/* Email Capture Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Get Updates &amp; Free Upcoming Tools
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Drop your email to receive SentryTemp release notes, security patches, and early access to new free open-source tools.
            </p>

            {status === 'subscribed' ? (
              <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      Subscribed: {email}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Check your inbox for a welcome email — you&apos;ll get release updates &amp; free tools.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('SentryTemp_subscribed_email');
                    setStatus('idle');
                  }}
                  className="text-[11px] text-muted-foreground hover:text-foreground underline flex-shrink-0"
                >
                  Change
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2.5">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="flex-1 text-sm"
                    required
                  />
                  <Button type="submit" disabled={status === 'submitting'} className="whitespace-nowrap">
                    {status === 'submitting' ? 'Saving...' : 'Notify Me'}
                  </Button>
                </div>
                {status === 'error' && (
                  <p className="text-xs text-rose-400">{errorMsg}</p>
                )}
                {!(import.meta as any).env?.VITE_UPDATES_WEBHOOK_URL && (
                  <p className="text-[11px] text-muted-foreground">
                    Prefer direct email?{' '}
                    <a
                      href={`mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent('SentryTemp Updates & Free Tools')}&body=${encodeURIComponent(`Please add ${email || 'my email'} to SentryTemp updates and free upcoming tools.`)}`}
                      className="text-primary hover:underline"
                    >
                      Send signup via email
                    </a>
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
