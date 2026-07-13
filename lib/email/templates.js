const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

function baseLayout(title, content) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
    .card { background: #fff; border-radius: 8px; padding: 32px; max-width: 600px; margin: 0 auto; }
    h2 { margin-top: 0; color: #1a1a1a; }
    .label { color: #666; font-size: 13px; margin-bottom: 2px; }
    .value { font-weight: bold; color: #1a1a1a; margin-bottom: 12px; }
    .btn { display: inline-block; padding: 10px 20px; background: #2563eb; color: #fff;
           text-decoration: none; border-radius: 6px; font-size: 14px; margin-top: 16px; }
    .footer { text-align: center; margin-top: 24px; color: #999; font-size: 12px; }
    .status { display: inline-block; padding: 4px 10px; border-radius: 12px; font-size: 13px; font-weight: bold; }
    .status-confirmed { background: #d1fae5; color: #065f46; }
    .status-cancelled { background: #fee2e2; color: #991b1b; }
    .status-rescheduled { background: #fef3c7; color: #92400e; }
  </style>
</head>
<body>
  <div class="card">
    ${content}
    <div class="footer">This is an automated message from the Appointment Booking System.</div>
  </div>
</body>
</html>`;
}

function appointmentDetails(appt) {
  return `
    <div class="label">Name</div><div class="value">${appt.user_name}</div>
    <div class="label">Email</div><div class="value">${appt.user_email}</div>
    <div class="label">Phone</div><div class="value">${appt.user_phone}</div>
    <div class="label">Date</div><div class="value">${appt.appointment_date}</div>
    <div class="label">Time</div><div class="value">${appt.appointment_time}</div>
    ${appt.notes ? `<div class="label">Notes</div><div class="value">${appt.notes}</div>` : ''}
  `;
}

// ---- Booking Confirmed ----

export function bookingConfirmedUser(appt) {
  const manageUrl = `${siteUrl}/appointment/${appt.id}`;
  return {
    subject: 'Your Appointment is Confirmed',
    html: baseLayout('Appointment Confirmed', `
      <h2>Appointment Confirmed ✓</h2>
      <p>Hi ${appt.user_name}, your appointment has been successfully booked.</p>
      ${appointmentDetails(appt)}
      <p>You can view, reschedule, or cancel your appointment using the link below:</p>
      <a class="btn" href="${manageUrl}">Manage My Appointment</a>
    `),
  };
}

export function bookingConfirmedAdmin(appt) {
  const adminUrl = `${siteUrl}/admin/appointments/${appt.id}`;
  return {
    subject: `New Appointment: ${appt.user_name} on ${appt.appointment_date}`,
    html: baseLayout('New Appointment', `
      <h2>New Appointment Booked</h2>
      <p>A new appointment has been scheduled.</p>
      ${appointmentDetails(appt)}
      <a class="btn" href="${adminUrl}">View in Dashboard</a>
    `),
  };
}

// ---- Rescheduled ----

export function rescheduledUser(appt) {
  const manageUrl = `${siteUrl}/appointment/${appt.id}`;
  return {
    subject: 'Your Appointment Has Been Rescheduled',
    html: baseLayout('Appointment Rescheduled', `
      <h2>Appointment Rescheduled</h2>
      <p>Hi ${appt.user_name}, your appointment has been rescheduled.</p>
      ${appointmentDetails(appt)}
      <a class="btn" href="${manageUrl}">Manage My Appointment</a>
    `),
  };
}

export function rescheduledAdmin(appt) {
  const adminUrl = `${siteUrl}/admin/appointments/${appt.id}`;
  return {
    subject: `Rescheduled: ${appt.user_name} → ${appt.appointment_date} ${appt.appointment_time}`,
    html: baseLayout('Appointment Rescheduled', `
      <h2>Appointment Rescheduled</h2>
      <p>An appointment has been rescheduled.</p>
      ${appointmentDetails(appt)}
      <a class="btn" href="${adminUrl}">View in Dashboard</a>
    `),
  };
}

// ---- Cancelled ----

export function cancelledUser(appt) {
  return {
    subject: 'Your Appointment Has Been Cancelled',
    html: baseLayout('Appointment Cancelled', `
      <h2>Appointment Cancelled</h2>
      <p>Hi ${appt.user_name}, your appointment on <strong>${appt.appointment_date}</strong> at <strong>${appt.appointment_time}</strong> has been cancelled.</p>
      ${appt.cancellation_reason ? `<div class="label">Reason</div><div class="value">${appt.cancellation_reason}</div>` : ''}
      <p>If you'd like to book a new appointment, please visit our website.</p>
    `),
  };
}

export function cancelledAdmin(appt) {
  return {
    subject: `Cancelled: ${appt.user_name} on ${appt.appointment_date}`,
    html: baseLayout('Appointment Cancelled', `
      <h2>Appointment Cancelled</h2>
      <p>An appointment has been cancelled.</p>
      ${appointmentDetails(appt)}
      ${appt.cancellation_reason ? `<div class="label">Reason</div><div class="value">${appt.cancellation_reason}</div>` : ''}
    `),
  };
}
