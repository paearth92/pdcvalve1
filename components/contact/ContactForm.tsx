'use client';

import { useRef, useState } from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { FormField, FormTextArea, FormSelect } from '@/components/rfq/FormField';
import { contactData, contactInquiryTypes } from '@/data/contact';
import InquiryVerification from '@/components/shared/InquiryVerification';
import { submitInquiry } from '@/lib/submit-inquiry';

interface ContactFormState {
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactFormState, string>>;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(data: ContactFormState): ContactErrors {
  const errors: ContactErrors = {};
  if (!data.firstName.trim()) errors.firstName = 'First name is required.';
  if (!data.lastName.trim()) errors.lastName = 'Last name is required.';
  if (!data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(data.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!data.inquiryType) errors.inquiryType = 'Please select an inquiry type.';
  if (!data.message.trim()) errors.message = 'Message is required.';
  return errors;
}

export default function ContactForm() {
  const [data, setData] = useState<ContactFormState>({
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    inquiryType: '',
    message: '',
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<Awaited<ReturnType<typeof submitInquiry>> | null>(null);
  const [sendError, setSendError] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const submissionId = useRef('');
  const website = useRef<HTMLInputElement>(null);

  const update = (field: keyof ContactFormState, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    if (attempted) {
      setErrors(validate({ ...data, [field]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending || receipt) return;
    const validationErrors = validate(data);
    setErrors(validationErrors);
    setAttempted(true);
    setSendError('');
    if (Object.keys(validationErrors).length) return;
    if (!verificationToken) return setSendError('Please complete the security check before sending.');
    setSending(true);
    try {
      submissionId.current ||= crypto.randomUUID();
      setReceipt(await submitInquiry({ type: 'contact', ...data }, submissionId.current, website.current?.value ?? '', verificationToken));
    } catch (error) {
      setVerificationToken('');
      setVerificationAttempt((n) => n + 1);
      setSendError(error instanceof Error && error.name === 'Error' ? error.message : `Please retry or email ${contactData.generalEmail}.`);
    } finally {
      setSending(false);
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <input type="text" name="website" ref={website} tabIndex={-1} autoComplete="off" hidden />
      {attempted && hasErrors && (
        <div
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
          role="alert"
          aria-live="assertive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
          <div>
            <p className="text-sm font-semibold text-red-700">
              Please correct the highlighted fields below.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          name="firstName"
          label="First Name"
          required
          value={data.firstName}
          onChange={(e) => update('firstName', e.target.value)}
          error={errors.firstName}
          autoComplete="given-name"
        />
        <FormField
          name="lastName"
          label="Last Name"
          required
          value={data.lastName}
          onChange={(e) => update('lastName', e.target.value)}
          error={errors.lastName}
          autoComplete="family-name"
        />
      </div>

      <FormField
        name="company"
        label="Company"
        value={data.company}
        onChange={(e) => update('company', e.target.value)}
        autoComplete="organization"
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          name="email"
          type="email"
          label="Email"
          required
          value={data.email}
          onChange={(e) => update('email', e.target.value)}
          error={errors.email}
          autoComplete="email"
        />
        <FormField
          name="phone"
          type="tel"
          label="Phone"
          value={data.phone}
          onChange={(e) => update('phone', e.target.value)}
          error={errors.phone}
          autoComplete="tel"
        />
      </div>

      <FormSelect
        name="inquiryType"
        label="Inquiry Type"
        required
        placeholder="Select an inquiry type"
        options={contactInquiryTypes}
        value={data.inquiryType}
        onChange={(e) => update('inquiryType', e.target.value)}
        error={errors.inquiryType}
      />

      <FormTextArea
        name="message"
        label="Message"
        required
        value={data.message}
        onChange={(e) => update('message', e.target.value)}
        error={errors.message}
        placeholder="How can we help you?"
      />

      {!receipt && <InquiryVerification key={verificationAttempt} onToken={setVerificationToken} />}
      {sendError && <p role="alert" className="text-sm text-red-700">{sendError}</p>}
      {receipt && <p role="status" className="text-sm font-semibold text-brand-green-dark">
        PDC Sales received your inquiry. Reference {receipt.reference}.{' '}
        {receipt.receiptSent ? 'We sent a confirmation to your email address.' : 'The email confirmation could not be sent.'}
      </p>}

      <button
        type="submit"
        disabled={sending || receipt !== null}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-brand-green px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-brand-green-dark hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green/40 sm:w-auto"
      >
        {sending ? 'Sending…' : receipt ? 'Inquiry sent' : 'Send Inquiry'}
        <ArrowRight className="h-4 w-4" />
      </button>
    </form>
  );
}
