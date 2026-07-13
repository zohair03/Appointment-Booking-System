import Link from 'next/link';
import { createServiceClient } from '@/lib/supabase/server';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export const metadata = { title: 'Admin Dashboard' };
export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = createServiceClient();

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true });

  const all = appointments || [];
  const confirmed = all.filter((a) => a.status === 'confirmed');
  const rescheduled = all.filter((a) => a.status === 'rescheduled');
  const cancelled = all.filter((a) => a.status === 'cancelled');

  // Today
  const today = new Date().toISOString().split('T')[0];
  const todayAppts = all.filter((a) => a.appointment_date === today && a.status !== 'cancelled');

  // Upcoming (non-cancelled, from today onwards)
  const upcoming = all
    .filter((a) => a.appointment_date >= today && a.status !== 'cancelled')
    .slice(0, 5);

  const stats = [
    { label: 'Total', value: all.length, color: 'bg-gray-100 text-gray-800' },
    { label: 'Confirmed', value: confirmed.length, color: 'bg-green-100 text-green-800' },
    { label: 'Rescheduled', value: rescheduled.length, color: 'bg-yellow-100 text-yellow-800' },
    { label: 'Cancelled', value: cancelled.length, color: 'bg-red-100 text-red-800' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="bg-white border rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold text-gray-800">{value}</p>
          </div>
        ))}
      </div>

      {/* Today's appointments */}
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-3">
          Today's Appointments ({todayAppts.length})
        </h2>
        {todayAppts.length === 0 ? (
          <div className="bg-white border rounded-lg p-6 text-center text-sm text-gray-400">
            No appointments scheduled for today.
          </div>
        ) : (
          <div className="bg-white border rounded-lg divide-y">
            {todayAppts.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between px-4 py-3 gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{appt.user_name}</p>
                  <p className="text-xs text-gray-500">{appt.user_email} · {appt.user_phone}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm text-gray-600">{appt.appointment_time}</span>
                  <Badge status={appt.status} />
                  <Link
                    href={`/admin/appointments/${appt.id}`}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming appointments */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-800">Upcoming Appointments</h2>
          <Link href="/admin/appointments" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="bg-white border rounded-lg p-6 text-center text-sm text-gray-400">
            No upcoming appointments.
          </div>
        ) : (
          <div className="bg-white border rounded-lg divide-y">
            {upcoming.map((appt) => (
              <div key={appt.id} className="flex items-center justify-between px-4 py-3 gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{appt.user_name}</p>
                  <p className="text-xs text-gray-500">{formatDate(appt.appointment_date)} · {appt.appointment_time}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge status={appt.status} />
                  <Link
                    href={`/admin/appointments/${appt.id}`}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Manage
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
