export const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn'];
export const employmentTypes = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];
export const sources = ['LinkedIn', 'Company Website', 'Referral', 'Naukri', 'Indeed', 'College Placement', 'Other'];
export const interviewTypes = ['Technical', 'HR', 'Managerial', 'Behavioral', 'Assessment', 'Other'];

export function dateLabel(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));
}

export function localDateTimeLabel(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

export function localInputDate(value = new Date()) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => word[0].toUpperCase()).join('');
}
