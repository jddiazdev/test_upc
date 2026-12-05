import { messages } from "../i18n/messages";

const dateFormatter = new Intl.DateTimeFormat(messages.locale, {
  dateStyle: "medium",
  timeZone: messages.timeZone,
});

const timeFormatter = new Intl.DateTimeFormat(messages.locale, {
  timeStyle: "short",
  timeZone: messages.timeZone,
});

const dateTimeFormatter = new Intl.DateTimeFormat(messages.locale, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: messages.timeZone,
});

export interface DateParts {
  readonly date: string;
  readonly time: string;
}

function parse(isoUtc: string): Date | null {
  const date = new Date(isoUtc);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(isoUtc: string): string {
  const date = parse(isoUtc);
  return date ? dateTimeFormatter.format(date) : messages.common.notAvailable;
}

export function formatDateParts(isoUtc: string): DateParts {
  const date = parse(isoUtc);
  return date
    ? { date: dateFormatter.format(date), time: timeFormatter.format(date) }
    : { date: messages.common.notAvailable, time: "" };
}
