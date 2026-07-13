'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { formatDate } from '@/lib/utils';
import DatePickerStep from '@/components/booking/DatePickerStep';
import TimeSlotStep from '@/components/booking/TimeSlotStep';

export default function AppointmentPage() {
  const { id } = useParams();
  const [appt, setAppt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cancel modal
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Reschedule modal
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleStep, setRescheduleStep] = useState(1); // 1=date, 2=time
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [rescheduling, setRescheduling] = useState(false);

  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetch(`/api/appointments/${id}`)
      .then((r) => r.json())
      .then(({ data, error }) => {
        if (error || !data) setError('Appointment not found.');
        else setAppt(data);
      })
      .catch(() => setError('Failed to load appointment.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleCancel() {
    setCancelling(true);
    setActionError('');
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel', cancellation_reason: cancelReason }),
      });
      const json = await res.json();
      if (!res.ok) { setActionError(json.error || 'Failed to cancel.'); return; }
      setAppt(json.data);
      setShowCancel(false);
    } catch {
      setActionError('Network error.');
    } finally {
      setCancelling(false);
    }
  }

  async function handleReschedule() {
    if (!newDate || !newTime) return;
    setRescheduling(true);
    setActionError('');
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reschedule', appointment_date: newDate, appointment_time: newTime }),
      });
      const json = await res.json();
      if (!res.ok) { setActionError(json.error || 'Failed to reschedule.'); return; }
      setAppt(json.data);
      setShowReschedule(false);
      setNewDate('');
      setNewTime('');
      setRescheduleStep(1);
    } catch {
      setActionError('Network error.');
    } finally {
      setRescheduling(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-sm text-gray-400">Loading appointment...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl border shadow-sm p-8 max-w-sm w-full text-center">
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <Link href="/book" className="text-sm text-blue-600 hover:underline">Book a new appointment</Link>
        </div>
      </div>
    );
  }

  const isCancelled = appt.status === 'cancelled';

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-base font-semibold text-gray-800">Appointment Booking</h1>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="bg-white rounded-xl border shadow-sm p-6 max-w-md w-full">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-800">My Appointment</h2>
            <Badge status={appt.status} />
          </div>

          <div className="border rounded-lg divide-y mb-6">
            {[
              { label: 'Name', value: appt.user_name },
              { label: 'Email', value: appt.user_email },
              { label: 'Phone', value: appt.user_phone },
              { label: 'Date', value: formatDate(appt.appointment_date) },
              { label: 'Time', value: appt.appointment_time },
              ...(appt.notes ? [{ label: 'Notes', value: appt.notes }] : []),
              ...(isCancelled && appt.cancellation_reason
                ? [{ label: 'Reason', value: appt.cancellation_reason }]
                : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-4 px-4 py-3">
                <span className="text-sm text-gray-500 w-16 shrink-0">{label}</span>
                <span className="text-sm text-gray-800 font-medium">{value}</span>
              </div>
            ))}
          </div>

          {!isCancelled && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => { setShowReschedule(true); setActionError(''); }}
              >
                Reschedule
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => { setShowCancel(true); setActionError(''); }}
              >
                Cancel
              </Button>
            </div>
          )}

          {isCancelled && (
            <Link
              href="/book"
              className="block text-center w-full py-2 px-4 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Book a New Appointment
            </Link>
          )}
        </div>
      </main>

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancel}
        onClose={() => setShowCancel(false)}
        title="Cancel Appointment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCancel(false)} disabled={cancelling}>Keep</Button>
            <Button variant="danger" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 mb-4">
          Are you sure you want to cancel your appointment on <strong>{formatDate(appt.appointment_date)}</strong> at <strong>{appt.appointment_time}</strong>?
        </p>
        <Input
          id="cancel-reason"
          label="Reason (optional)"
          placeholder="e.g. Scheduling conflict"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
        {actionError && <p className="mt-2 text-xs text-red-500">{actionError}</p>}
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={showReschedule}
        onClose={() => { setShowReschedule(false); setRescheduleStep(1); setNewDate(''); setNewTime(''); }}
        title="Reschedule Appointment"
      >
        {rescheduleStep === 1 && (
          <DatePickerStep
            selectedDate={newDate}
            onDateSelect={setNewDate}
            onNext={() => setRescheduleStep(2)}
            onBack={() => setShowReschedule(false)}
          />
        )}
        {rescheduleStep === 2 && (
          <div>
            <TimeSlotStep
              selectedDate={newDate}
              selectedTime={newTime}
              onTimeSelect={setNewTime}
              onNext={handleReschedule}
              onBack={() => setRescheduleStep(1)}
            />
            {actionError && <p className="mt-2 text-xs text-red-500">{actionError}</p>}
            {rescheduling && <p className="mt-2 text-xs text-gray-400">Rescheduling...</p>}
          </div>
        )}
      </Modal>
    </div>
  );
}
