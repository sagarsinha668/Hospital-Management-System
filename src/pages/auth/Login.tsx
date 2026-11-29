import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  LogIn,
  Activity,
  Lock,
  Mail,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Stethoscope,
  Building2,
  Package,
  CalendarCheck,
  ExternalLink,
  Copy,
  Check,
  Github,
} from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '@/components/common/SEO';

// Seeded by backend/src/scripts/pmsSeed.ts (role: manager)
const DEMO_EMAIL = 'manager@hms.demo';
const DEMO_PASSWORD = 'manager@123';
const REPO_URL = 'https://github.com/sagarsinha668/Hospital-Management-System';

const ROLES = [
  { label: 'Admin', icon: Building2, color: 'text-primary' },
  { label: 'Doctor', icon: Stethoscope, color: 'text-blue-600' },
  { label: 'Reception', icon: CheckCircle2, color: 'text-emerald-600' },
  { label: 'Pharmacy', icon: Package, color: 'text-amber-600' },
];

const CopyButton: React.FC<{ value: string; label: string }> = ({ value, label }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Copy failed');
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className="shrink-0 p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDemoSubmitting, setIsDemoSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  const leadApiUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/api/leads`;

  const signIn = async (e: string, p: string, setBusy: (b: boolean) => void) => {
    setBusy(true);
    try {
      await login(e, p);
      toast.success('Welcome to Special Hospital');
    } catch (error) {
      toast.error((error as Error).message || 'Login failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }
    signIn(email, password, setIsSubmitting);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 relative overflow-hidden px-4 py-6">
      <SEO
        title="Sign In & Guest Demo Explorer"
        description="Sign in to Special Hospital Open Source Hospital Management System. Try all 4 dashboards with a demo manager account: full doctor, reception and pharmacy access."
        keywords="open source hospital management system login, open source EMR login, open source clinic management demo, HMIS portal"
        canonical="https://hospital-management-system-phi-three.vercel.app/login"
      />
      <div className="absolute top-[-15%] right-[-10%] w-[45%] h-[45%] bg-primary/5 rounded-full blur-3xl" aria-hidden />
      <div className="absolute bottom-[-15%] left-[-10%] w-[35%] h-[35%] bg-indigo-500/5 rounded-full blur-3xl" aria-hidden />

      <div className="w-full max-w-5xl z-10">
        {/* Brand row */}
        <header className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/25">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">Special Hospital</h1>
              <p className="text-xs text-slate-500 mt-1">Hospital management: online booking, reception, doctor and pharmacy</p>
            </div>
          </div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 bg-white rounded-lg px-3 py-1.5 transition-colors"
          >
            <Github className="h-3.5 w-3.5" /> Source code
          </a>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-4 items-stretch">
          {/* Sign in */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50 p-6 flex flex-col">
            <h2 className="text-lg font-bold text-slate-900">Sign in</h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">Staff access to your hospital dashboard</p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-700">Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@hospital.com"
                    className="pl-9 h-10 text-sm"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">Password</Label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-9 pr-10 h-10 text-sm"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full h-10 font-semibold cursor-pointer gap-2" disabled={isSubmitting || isDemoSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-auto pt-5">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                <p className="text-xs font-semibold text-slate-800">How it is built</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                  React 19 + TypeScript, Node/Express API, MongoDB. Role-based access enforced on the server, and slot
                  locking so two patients can never book the same seat.
                </p>
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline mt-1.5">
                  View the code on GitHub <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </section>

          {/* Demo */}
          <section className="rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/90 via-white to-white shadow-lg shadow-indigo-100/50 p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-indigo-600 text-white"><ShieldCheck className="h-4 w-4" /></div>
                <div>
                  <h2 className="text-lg font-bold text-indigo-950 leading-tight">Try the live demo</h2>
                  <p className="text-xs text-indigo-700/80">For recruiters, clients and evaluators</p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 whitespace-nowrap">Manager access</span>
            </div>

            {/* Step 1: dashboards */}
            <div className="rounded-xl bg-white border border-indigo-100 p-3.5">
              <p className="text-xs font-semibold text-slate-800 mb-2">
                <span className="text-indigo-600">1.</span> Run the hospital with sample data
              </p>
              <p className="text-[11px] text-slate-500 -mt-1 mb-2">
                Full access to Doctor, Reception and Pharmacy. Admin is view-only.
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {ROLES.map(({ label, icon: Icon, color }) => (
                  <span key={label} className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700">
                    <Icon className={`h-3 w-3 ${color}`} /> {label}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1 text-xs mb-3">
                <span className="text-slate-500">Email</span>
                <code className="font-mono font-semibold text-slate-900 truncate">{DEMO_EMAIL}</code>
                <CopyButton value={DEMO_EMAIL} label="demo email" />
                <span className="text-slate-500">Password</span>
                <code className="font-mono font-semibold text-slate-900">{DEMO_PASSWORD}</code>
                <CopyButton value={DEMO_PASSWORD} label="demo password" />
              </div>
              <Button
                type="button"
                onClick={() => signIn(DEMO_EMAIL, DEMO_PASSWORD, setIsDemoSubmitting)}
                disabled={isSubmitting || isDemoSubmitting}
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-700 font-semibold cursor-pointer gap-2"
              >
                {isDemoSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                {isDemoSubmitting ? 'Opening demo…' : 'Open demo dashboards'}
              </Button>
            </div>

            {/* Step 2: patient flow */}
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5">
              <p className="text-xs font-semibold text-emerald-950">
                <span className="text-emerald-700">2.</span> Book an appointment as a patient
              </p>
              <p className="text-[11px] text-emerald-900/80 mt-0.5 mb-2.5">
                Fill a short form, then pick consultation type, hospital, doctor and slot. No login needed.
              </p>
              <a
                href="/book/start"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CalendarCheck className="h-4 w-4" /> Try appointment booking <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Lead API */}
            <div className="text-[11px] text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Lead API</span> for website forms:{' '}
                <code className="font-mono font-bold">POST</code> name, email, phoneNumber, city, healthIssue. Returns{' '}
                <code className="font-mono">_id</code> for <code className="font-mono">/book?leadId=_id</code>.
              </p>
              <div className="mt-1.5 flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1">
                <code className="font-mono text-[11px] text-slate-800 truncate flex-1" title={leadApiUrl}>{leadApiUrl}</code>
                <CopyButton value={leadApiUrl} label="Lead API URL" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Login;
