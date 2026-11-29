import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Loader2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '@/components/common/SEO';
import { createLead } from '@/services/api';
import './BookingApp.css';

const COMMON_CONCERNS = [
  'Joint Pain', 'Diabetes', 'Hypertension', 'Thyroid', 'Migraine', 'Gastritis / Acidity',
  'Skin Allergy', 'Hair Fall', 'PCOS', 'Asthma', 'Insomnia', 'Stress & Anxiety', 'Back Pain',
];

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name'),
  // Indian mobile: optional +91 / 0 prefix, then 10 digits starting 6-9
  phoneNumber: z
    .string()
    .transform((v) => v.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, ''))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')),
  email: z.string().trim().email('Enter a valid email address'),
  healthIssue: z.string().trim().min(2, 'Tell us your health concern'),
  city: z.string().trim().optional(),
});

type FormValues = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

const Field: React.FC<{ label: string; error?: string; htmlFor: string; optional?: boolean; children: React.ReactNode }> = ({
  label, error, htmlFor, optional, children,
}) => (
  <div className="space-y-1.5">
    <label htmlFor={htmlFor} className="text-sm font-semibold text-[var(--booking-text)]">
      {label} {optional && <span className="font-normal text-[var(--booking-text-light)]">(optional)</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-600">{error}</p>}
  </div>
);

const inputClass =
  'w-full h-11 rounded-lg border border-[var(--booking-border)] bg-white px-3 text-sm outline-none transition focus:border-[var(--booking-secondary)] focus:ring-2 focus:ring-[var(--booking-secondary)]/25';

/** Public entry to the booking flow: collect lead details, then continue to /book/type. */
const LeadFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues, unknown, FormOutput>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormOutput) => {
    setSubmitting(true);
    try {
      const leadId = await createLead({
        name: values.name,
        phoneNumber: values.phoneNumber,
        email: values.email,
        healthIssue: values.healthIssue,
        city: values.city || 'Not specified',
      });
      navigate(`/book/type?leadId=${leadId}`);
    } catch {
      toast.error('Could not save your details. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="booking-app-wrapper">
      <SEO
        title="Book an Appointment"
        description="Book an Ayurvedic consultation online or in clinic. Share your details and pick a hospital, doctor and time slot."
        canonical="https://hospital-management-system-phi-three.vercel.app/book/start"
      />
      <div className="booking-container">
        <div className="booking-nav">
          <div className="booking-logo">Special Hospital</div>
          <span className="hidden sm:flex text-xs text-[var(--booking-text-light)] items-center gap-1">
            <Lock className="h-3 w-3" /> Your details stay private
          </span>
        </div>

        <div className="booking-card-main">
          <div className="booking-step-content">
            <div className="max-w-lg mx-auto">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[var(--booking-primary)] text-center">
                Book your consultation
              </h1>
              <p className="text-sm text-[var(--booking-text-light)] text-center mt-2 mb-6">
                Tell us a little about yourself. Next you will choose online or in-clinic, a doctor and a time slot.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Field label="Full name" htmlFor="name" error={errors.name?.message}>
                  <input id="name" autoComplete="name" placeholder="e.g. Amit Sharma" className={inputClass} {...register('name')} />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Mobile number" htmlFor="phoneNumber" error={errors.phoneNumber?.message}>
                    <input id="phoneNumber" type="tel" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" className={inputClass} {...register('phoneNumber')} />
                  </Field>
                  <Field label="Email" htmlFor="email" error={errors.email?.message}>
                    <input id="email" type="email" autoComplete="email" placeholder="you@example.com" className={inputClass} {...register('email')} />
                  </Field>
                </div>

                <Field label="Health concern" htmlFor="healthIssue" error={errors.healthIssue?.message}>
                  <input id="healthIssue" list="concerns" placeholder="e.g. Joint Pain, Diabetes, Acidity" className={inputClass} {...register('healthIssue')} />
                  <datalist id="concerns">
                    {COMMON_CONCERNS.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </Field>

                <Field label="City" htmlFor="city" optional>
                  <input id="city" autoComplete="address-level2" placeholder="e.g. Pune" className={inputClass} {...register('city')} />
                </Field>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition hover:opacity-95 disabled:opacity-70 cursor-pointer"
                  style={{ background: 'var(--gradient-ayurveda)' }}
                >
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {submitting ? 'Saving…' : 'Continue to booking'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
                <p className="text-[11px] text-center text-[var(--booking-text-light)]">
                  By continuing you agree to be contacted about your appointment.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadFormPage;
