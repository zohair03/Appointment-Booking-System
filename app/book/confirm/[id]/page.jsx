import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import { formatDate } from '@/lib/utils';

export const metadata = { title: 'Booking Confirmed' };

export default async function ConfirmPage({ params }) {
  const { id } = await params;
  const supabase = createServiceClient();

  const { data: appt, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !appt) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl border shadow-sm p-8 max-w-sm w-full text-center">
          <p className="text-red-600 text-sm">Appointment not found.</p>
          <Link href="/book" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
            Book a new appointment
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-base font-semibold text-gray-800">Appointment Booking</h1>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="bg-white rounded-xl border shadow-sm p-8 max-w-md w-full">
          {/* Success icon */}
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 className="text-xl font-semibold text-center text-gray-800 mb-1">Booking Confirmed!</h2>
          <p className="text-sm text-center text-gray-500 mb-6">
            A confirmation email has been sent to <strong>{appt.user_email}</strong>
          </p>

          {/* Appointment details */}
          <div className="border rounded-lg divide-y mb-6">
            {[
              { label: 'Name', value: appt.user_name },
              { label: 'Date', value: formatDate(appt.appointment_date) },
              { label: 'Time', value: appt.appointment_time },
              { label: 'Phone', value: appt.user_phone },
              ...(appt.notes ? [{ label: 'Notes', value: appt.notes }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex gap-4 px-4 py-3">
                <span className="text-sm text-gray-500 w-16 shrink-0">{label}</span>
                <span className="text-sm text-gray-800 font-medium">{value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href={`/appointment/${appt.id}`}
              className="w-full text-center py-2 px-4 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors"
            >
              Manage My Appointment
            </Link>
            <Link
              href="/book"
              className="w-full text-center py-2 px-4 border border-gray-300 text-sm text-gray-600 rounded-md hover:bg-gray-50 transition-colors"
            >
              Book Another Appointment
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
