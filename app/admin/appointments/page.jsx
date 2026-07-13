'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';

const STATUS_FILTERS = ['all', 'confirmed', 'rescheduled', 'cancelled'];

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (dateFilter) params.set('date', dateFilter);
      const res = await fetch(`/api/appointments?${params}`);
      const { data } = await res.json();
      setAppointments(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const filtered = appointments.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      a.user_name?.toLowerCase().includes(q) ||
      a.user_email?.toLowerCase().includes(q) ||
      a.user_phone?.includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-gray-800">All Appointments</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder="Search by name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        {(dateFilter || statusFilter !== 'all') && (
          <Button variant="ghost" size="sm" onClick={() => { setDateFilter(''); setStatusFilter('all'); }}>
            Clear
          </Button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="bg-white border rounded-lg p-8 text-center text-sm text-gray-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-sm text-gray-400">
          No appointments found.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {['Name', 'Contact', 'Date', 'Time', 'Status', ''].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{appt.user_name}</td>
                    <td className="px-4 py-3 text-gray-500">
                      <div>{appt.user_email}</div>
                      <div className="text-xs">{appt.user_phone}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(appt.appointment_date)}</td>
                    <td className="px-4 py-3 text-gray-600">{appt.appointment_time}</td>
                    <td className="px-4 py-3"><Badge status={appt.status} /></td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/appointments/${appt.id}`} className="text-blue-600 hover:underline text-xs">
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {filtered.map((appt) => (
              <div key={appt.id} className="bg-white border rounded-lg p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-gray-800">{appt.user_name}</p>
                    <p className="text-xs text-gray-500">{appt.user_email}</p>
                    <p className="text-xs text-gray-500">{appt.user_phone}</p>
                  </div>
                  <Badge status={appt.status} />
                </div>
                <div className="flex items-center justify-between pt-1 border-t">
                  <span className="text-xs text-gray-500">{formatDate(appt.appointment_date)} at {appt.appointment_time}</span>
                  <Link href={`/admin/appointments/${appt.id}`} className="text-xs text-blue-600 hover:underline">Manage →</Link>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 text-right">{filtered.length} appointment{filtered.length !== 1 ? 's' : ''}</p>
        </>
      )}
    </div>
  );
}
