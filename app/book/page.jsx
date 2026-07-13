'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import StepIndicator from '@/components/booking/StepIndicator';
import PersonalInfoStep from '@/components/booking/PersonalInfoStep';
import DatePickerStep from '@/components/booking/DatePickerStep';
import TimeSlotStep from '@/components/booking/TimeSlotStep';
import ReviewStep from '@/components/booking/ReviewStep';

const INITIAL_DATA = {
  user_name: '',
  user_email: '',
  user_phone: '',
  notes: '',
  appointment_date: '',
  appointment_time: '',
};

export default function BookPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_DATA);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Something went wrong.');
        setSubmitting(false);
        return;
      }
      router.push(`/book/confirm/${json.data.id}`);
    } catch {
      setError('Network error. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-base font-semibold text-gray-800">Appointment Booking</h1>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-lg bg-white rounded-xl border shadow-sm p-6">
          <StepIndicator currentStep={step} />

          {step === 1 && (
            <PersonalInfoStep
              data={formData}
              onChange={handleChange}
              onNext={() => setStep(2)}
            />
          )}
          {step === 2 && (
            <DatePickerStep
              selectedDate={formData.appointment_date}
              onDateSelect={(d) => handleChange('appointment_date', d)}
              onNext={() => setStep(3)}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <TimeSlotStep
              selectedDate={formData.appointment_date}
              selectedTime={formData.appointment_time}
              onTimeSelect={(t) => handleChange('appointment_time', t)}
              onNext={() => setStep(4)}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <ReviewStep
              data={formData}
              onSubmit={handleSubmit}
              onBack={() => setStep(3)}
              submitting={submitting}
              error={error}
            />
          )}
        </div>
      </main>
    </div>
  );
}
