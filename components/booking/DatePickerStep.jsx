'use client';

import { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isSameDay, isToday, isBefore, startOfDay, addMonths, subMonths } from 'date-fns';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function DatePickerStep({ selectedDate, onDateSelect, onNext, onBack }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availableDates, setAvailableDates] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAvailableDates(currentMonth);
  }, [currentMonth]);

  async function fetchAvailableDates(month) {
    setLoading(true);
    try {
      const start = format(startOfMonth(month), 'yyyy-MM-dd');
      const end = format(endOfMonth(month), 'yyyy-MM-dd');
      const res = await fetch(`/api/slots`);
      const { data } = await res.json();
      if (data) {
        const dates = new Set(
          data
            .filter((s) => s.slot_date >= start && s.slot_date <= end)
            .map((s) => s.slot_date)
        );
        setAvailableDates(dates);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const today = startOfDay(new Date());

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-800">Select a Date</h2>

      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1.5 rounded hover:bg-gray-100 text-gray-600"
          aria-label="Previous month"
        >
          ←
        </button>
        <span className="font-medium text-gray-800">{format(currentMonth, 'MMMM yyyy')}</span>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1.5 rounded hover:bg-gray-100 text-gray-600"
          aria-label="Next month"
        >
          →
        </button>
      </div>

      {/* Calendar grid */}
      <div className="border rounded-lg overflow-hidden">
        <div className="grid grid-cols-7 bg-gray-50 border-b">
          {dayNames.map((d) => (
            <div key={d} className="py-2 text-center text-xs font-medium text-gray-500">
              {d}
            </div>
          ))}
        </div>
        {loading ? (
          <div className="flex items-center justify-center h-40 text-sm text-gray-400">Loading...</div>
        ) : (
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isPast = isBefore(day, today);
              const hasSlots = availableDates.has(dateStr);
              const isSelected = selectedDate === dateStr;
              const isSelectable = isCurrentMonth && !isPast && hasSlots;

              return (
                <button
                  key={dateStr}
                  disabled={!isSelectable}
                  onClick={() => isSelectable && onDateSelect(dateStr)}
                  className={cn(
                    'py-2 text-sm text-center transition-colors relative',
                    !isCurrentMonth && 'text-gray-200',
                    isCurrentMonth && isPast && 'text-gray-300 cursor-not-allowed',
                    isCurrentMonth && !isPast && !hasSlots && 'text-gray-300 cursor-not-allowed',
                    isSelectable && !isSelected && 'hover:bg-blue-50 text-gray-700 cursor-pointer',
                    isSelected && 'bg-blue-600 text-white font-semibold',
                    isToday(day) && !isSelected && isCurrentMonth && 'font-bold text-blue-600'
                  )}
                >
                  {format(day, 'd')}
                  {hasSlots && isCurrentMonth && !isPast && !isSelected && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        <span className="inline-block w-2 h-2 bg-blue-400 rounded-full mr-1" />
        Dates with available slots
      </p>

      {selectedDate && (
        <p className="text-sm text-green-700 font-medium">
          Selected: {format(new Date(selectedDate + 'T00:00:00'), 'MMMM d, yyyy')}
        </p>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={onBack}>← Back</Button>
        <Button onClick={onNext} disabled={!selectedDate}>Next →</Button>
      </div>
    </div>
  );
}
