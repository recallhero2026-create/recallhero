import type { HydratedDocument } from 'mongoose';
import type { IUser } from '../models/User';
import type { IProduct, ProductDocument } from '../models/Product';

export function buildAlertEmail(
  user: HydratedDocument<IUser> | { email: string; name: string },
  alerts: Array<HydratedDocument<IProduct> | ProductDocument>
): { subject: string; text: string } {
  const count = alerts.length;
  const subject = `RecallHero Alert: ${count} item${count === 1 ? '' : 's'} with active recalls`;
  const lines = alerts.map((p) => `- ${p.name} [${p.category ?? 'Uncategorized'}] ${p.recallInfo?.title ?? ''}`);
  const text = [
    `Hello ${user.name ?? ''},`,
    '',
    'The following items have active recalls:',
    ...lines,
    '',
    'Stay safe,',
    'RecallHero',
  ].join('\n');
  return { subject, text };
}

export async function sendAlertEmail(
  user: HydratedDocument<IUser> | { email: string; name: string },
  alerts: Array<HydratedDocument<IProduct> | ProductDocument>
): Promise<void> {
  const { subject, text } = buildAlertEmail(user, alerts);
  // Stub: log email preview
  console.log('[alertEmailService] Would send email to', user.email, { subject, text });
}

export default { buildAlertEmail, sendAlertEmail };

