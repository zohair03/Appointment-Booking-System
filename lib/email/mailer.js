import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * @param {{ to: string, subject: string, html: string }} options
 */
export async function sendEmail({ to, subject, html }) {
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM,
    to: ["techspacesingularity@gmail.com"],
    subject: "New Appointment Booking Request",
    html: "<p>Hello!</p><p>New Appointment Booking Request</p><p>You can approve or reject</p>",
  });

  if (error) {
    throw new Error(error.message);
  }
}
