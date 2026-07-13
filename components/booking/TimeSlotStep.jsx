'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function TimeSlotStep({ selectedDate, selectedTime, onTimeSelect, onNext, onBack }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!selectedDate) return;
    setLoading(true);
    setError('');
    fetch(`/api/slots?date=${selectedDate}`)
      .then((r) => r.json())
      .then(({ data, error }) => {
        if (error) setError(error);
        else setSlots(data || []);
      })
      .catch(() => setError('Failed to load time slots.'))
      .finally(() => setLoading(false));
  }, [selectedDate]);

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Select a Time</h2>
      <p className="text-sm text-gray-500">
        Available slots for {selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}
      </p>

      {loading && <p className="text-sm text-gray-400 py-4">Loading time slots...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && slots.length === 0 && (
        <div className="py-8 text-center text-sm text-gray-500 border rounded-lg">
          No time slots available for this date.<br />
          Please go back and select a different date.
        </div>
      )}

      {!loading && slots.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {slots.map((slot) => (
            <button
              key={slot.id}
              disabled={!slot.is_available}
              onClick={() => slot.is_available && onTimeSelect(slot.slot_time)}
              className={cn(
                'py-2 px-1 text-sm rounded-md border text-center transition-colors',
                !slot.is_available && 'bg-gray-50 text-gray-300 cursor-not-allowed line-through border-gray-200',
                slot.is_available && selectedTime !== slot.slot_time && 'border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50 cursor-pointer',
                selectedTime === slot.slot_time && 'bg-blue-600 text-white border-blue-600 font-medium'
              )}
            >
              {slot.slot_time}
            </button>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400">
        <span className="line-through mr-1">10:00 AM</span> = Already booked
      </p>

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} disabled={!selectedTime}>Next →</Button>
      </div>
    </div>
  );
}
