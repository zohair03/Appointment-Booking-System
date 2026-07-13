import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/server';

// GET /api/slots?date=YYYY-MM-DD — public: get available slots for a date
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    const supabase = createServiceClient();

    let query = supabase
      .from('available_slots')
      .select('*')
      .eq('is_blocked', false)
      .order('slot_time', { ascending: true });

    if (date) query = query.eq('slot_date', date);

    const { data: slots, error } = await query;
    if (error) throw error;

    // Get booked appointments for this date to mark unavailable
    if (date) {
      const { data: booked } = await supabase
        .from('appointments')
        .select('appointment_time')
        .eq('appointment_date', date)
        .neq('status', 'cancelled');

      const bookedTimes = new Set((booked || []).map((b) => b.appointment_time));
      const available = slots.map((s) => ({
        ...s,
        is_available: !bookedTimes.has(s.slot_time),
      }));

      return NextResponse.json({ data: available });
    }

    return NextResponse.json({ data: slots });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/slots — admin: add a new time slot
export async function POST(request) {
  try {
    const body = await request.json();
    const { slot_date, slot_time } = body;
    if (!slot_date || !slot_time) {
      return NextResponse.json({ error: 'slot_date and slot_time are required.' }, { status: 400 });
    }

    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from('available_slots')
      .upsert({ slot_date, slot_time, is_blocked: false }, { onConflict: 'slot_date,slot_time' })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/slots — admin: remove a time slot
export async function DELETE(request) {
  try {
    const body = await request.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: 'id is required.' }, { status: 400 });

    const supabase = createServiceClient();
    const { error } = await supabase.from('available_slots').delete().eq('id', id);
    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
