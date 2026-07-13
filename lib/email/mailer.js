import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * @param {{ to: string, subject: string, html: string }} options
 */
export async function sendEmail({ to, subject, html }) {
  const { error } = await resend.emails.send({
    from: process.env.RESEND_FROM,
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(error.message);
  }
}
