'use client';

import { useState, useEffect, useCallback } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isBefore, startOfDay } from 'date-fns';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const TIME_PRESETS = [
  '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM',
  '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM',
];

export default function AdminSchedulePage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(null); // slot_time being saved
  const [deleting, setDeleting] = useState(null); // slot id being deleted
  const [customTime, setCustomTime] = useState('');
  const [customError, setCustomError] = useState('');
  const [allSlots, setAllSlots] = useState([]); // all slots to build date dot map

  const today = startOfDay(new Date());

  // Fetch all slots for calendar dot rendering
  const fetchAllSlots = useCallback(async () => {
    const res = await fetch('/api/slots');
    const { data } = await res.json();
    setAllSlots(data || []);
  }, []);

  useEffect(() => { fetchAllSlots(); }, [fetchAllSlots]);

  const fetchSlotsForDate = useCallback(async (date) => {
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/slots?date=${date}`);
      const { data } = await res.json();
      setSlots(data || []);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) fetchSlotsForDate(selectedDate);
  }, [selectedDate, fetchSlotsForDate]);

  const datesWithSlots = new Set(allSlots.map((s) => s.slot_date));

  async function addSlot(time) {
    if (!selectedDate) return;
    setSaving(time);
    try {
      const res = await fetch('/api/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slot_date: selectedDate, slot_time: time }),
      });
      if (res.ok) {
        await fetchSlotsForDate(selectedDate);
        await fetchAllSlots();
      }
    } finally {
      setSaving(null);
    }
  }

  async function deleteSlot(id) {
    setDeleting(id);
    try {
      await fetch('/api/slots', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      await fetchSlotsForDate(selectedDate);
      await fetchAllSlots();
    } finally {
      setDeleting(null);
    }
  }

  async function addCustomTime() {
    setCustomError('');
    const trimmed = customTime.trim();
    if (!trimmed) { setCustomError('Enter a time.'); return; }
    await addSlot(trimmed);
    setCustomTime('');
  }

  // Calendar
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart);
  const calEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const existingTimes = new Set(slots.map((s) => s.slot_time));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-gray-800">Schedule Management</h1>
      <p className="text-sm text-gray-500">Select a date to add or remove available time slots.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Calendar */}
        <div className="bg-white border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-1.5 rounded hover:bg-gray-100 text-gray-600">←</button>
            <span className="font-medium text-gray-800 text-sm">{format(currentMonth, 'MMMM yyyy')}</span>
            <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-1.5 rounded hover:bg-gray-100 text-gray-600">→</button>
          </div>

          <div className="grid grid-cols-7">
            {dayNames.map((d) => (
              <div key={d} className="py-1.5 text-center text-xs font-medium text-gray-400">{d}</div>
            ))}
            {days.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isPast = isBefore(day, today);
              const hasSlots = datesWithSlots.has(dateStr);
              const isSelected = selectedDate === dateStr;

              return (
                <button
                  key={dateStr}
                  disabled={isPast || !isCurrentMonth}
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    'relative py-2 text-sm text-center transition-colors rounded',
                    !isCurrentMonth && 'text-gray-200 cursor-default',
                    isCurrentMonth && isPast && 'text-gray-300 cursor-not-allowed',
                    isCurrentMonth && !isPast && !isSelected && 'text-gray-700 hover:bg-blue-50 cursor-pointer',
                    isSelected && 'bg-blue-600 text-white font-semibold'
                  )}
                >
                  {format(day, 'd')}
                  {hasSlots && isCurrentMonth && !isPast && (
                    <span className={cn(
                      'absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full',
                      isSelected ? 'bg-white' : 'bg-blue-400'
                    )} />
                  )}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-gray-400">
            <span className="inline-block w-2 h-2 bg-blue-400 rounded-full mr-1" />
            Dates with slots configured
          </p>
        </div>

        {/* Slot Manager */}
        <div className="bg-white border rounded-lg p-4 space-y-4">
          {!selectedDate ? (
            <div className="text-center text-sm text-gray-400 py-12">
              Select a date on the calendar to manage its time slots.
            </div>
          ) : (
            <>
              <div>
                <h2 className="font-medium text-gray-800 text-sm">
                  {format(new Date(selectedDate + 'T00:00:00'), 'EEEE, MMMM d, yyyy')}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {slots.length} time slot{slots.length !== 1 ? 's' : ''} configured
                </p>
              </div>

              {/* Existing slots */}
              {loadingSlots ? (
                <p className="text-sm text-gray-400">Loading slots...</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">No slots for this date yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {slots.map((slot) => (
                    <div key={slot.id} className="flex items-center justify-between px-3 py-2 border rounded-md">
                      <span className="text-sm text-gray-700">{slot.slot_time}</span>
                      <div className="flex items-center gap-2">
                        {!slot.is_available && (
                          <span className="text-xs text-red-500">Booked</span>
                        )}
                        <button
                          onClick={() => deleteSlot(slot.id)}
                          disabled={deleting === slot.id || !slot.is_available === false}
                          className="text-xs text-red-500 hover:text-red-700 disabled:opacity-40"
                        >
                          {deleting === slot.id ? '...' : 'Remove'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add from presets */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2">Add time slot</p>
                <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto">
                  {TIME_PRESETS.map((t) => {
                    const exists = existingTimes.has(t);
                    return (
                      <button
                        key={t}
                        onClick={() => !exists && addSlot(t)}
                        disabled={exists || saving === t}
                        className={cn(
                          'py-1.5 text-xs rounded border transition-colors',
                          exists ? 'bg-gray-50 text-gray-300 border-gray-200 cursor-default' : 'border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-300 cursor-pointer',
                          saving === t && 'opacity-50'
                        )}
                      >
                        {saving === t ? '...' : t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom time input */}
              <div>
                <p className="text-xs font-medium text-gray-500 mb-1.5">Custom time</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 06:00 PM"
                    value={customTime}
                    onChange={(e) => setCustomTime(e.target.value)}
                    className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Button size="sm" onClick={addCustomTime} disabled={!!saving}>Add</Button>
                </div>
                {customError && <p className="text-xs text-red-500 mt-1">{customError}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
