'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import DatePickerStep from '@/components/booking/DatePickerStep';
import TimeSlotStep from '@/components/booking/TimeSlotStep';
import { formatDate } from '@/lib/utils';

export default function AdminAppointmentDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [appt, setAppt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Cancel
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Reschedule
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleStep, setRescheduleStep] = useState(1);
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
      .catch(() => setError('Failed to load.'))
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
    } catch { setActionError('Network error.'); }
    finally { setCancelling(false); }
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
      setNewDate(''); setNewTime(''); setRescheduleStep(1);
    } catch { setActionError('Network error.'); }
    finally { setRescheduling(false); }
  }

  if (loading) {
    return <div className="text-sm text-gray-400 p-8 text-center">Loading...</div>;
  }
  if (error) {
    return (
      <div className="text-center p-8">
        <p className="text-red-600 text-sm mb-3">{error}</p>
        <Link href="/admin/appointments" className="text-sm text-blue-600 hover:underline">← Back to appointments</Link>
      </div>
    );
  }

  const isCancelled = appt.status === 'cancelled';
  const bookedAt = new Date(appt.created_at).toLocaleString();
  const updatedAt = new Date(appt.updated_at).toLocaleString();

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/admin/appointments" className="hover:text-gray-800">Appointments</Link>
        <span>›</span>
        <span className="text-gray-800">{appt.user_name}</span>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">Appointment Detail</h1>
        <Badge status={appt.status} />
      </div>

      {/* Details card */}
      <div className="bg-white border rounded-lg divide-y">
        {[
          { label: 'Name', value: appt.user_name },
          { label: 'Email', value: appt.user_email },
          { label: 'Phone', value: appt.user_phone },
          { label: 'Date', value: formatDate(appt.appointment_date) },
          { label: 'Time', value: appt.appointment_time },
          ...(appt.notes ? [{ label: 'Notes', value: appt.notes }] : []),
          ...(isCancelled && appt.cancellation_reason ? [{ label: 'Cancel Reason', value: appt.cancellation_reason }] : []),
        ].map(({ label, value }) => (
          <div key={label} className="flex gap-4 px-4 py-3">
            <span className="text-sm text-gray-500 w-28 shrink-0">{label}</span>
            <span className="text-sm text-gray-800 font-medium">{value}</span>
          </div>
        ))}
      </div>

      {/* Timestamps */}
      <div className="text-xs text-gray-400 space-y-0.5">
        <p>Booked: {bookedAt}</p>
        <p>Last updated: {updatedAt}</p>
      </div>

      {/* Actions */}
      {!isCancelled && (
        <div className="flex gap-2">
          <Button onClick={() => { setShowReschedule(true); setActionError(''); }}>
            Reschedule
          </Button>
          <Button variant="danger" onClick={() => { setShowCancel(true); setActionError(''); }}>
            Cancel Appointment
          </Button>
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancel}
        onClose={() => setShowCancel(false)}
        title="Cancel Appointment"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowCancel(false)} disabled={cancelling}>Keep</Button>
            <Button variant="danger" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600 mb-4">
          Cancel appointment for <strong>{appt.user_name}</strong> on <strong>{formatDate(appt.appointment_date)}</strong> at <strong>{appt.appointment_time}</strong>?
        </p>
        <Input
          id="admin-cancel-reason"
          label="Reason (optional)"
          placeholder="e.g. Admin cancelled"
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
