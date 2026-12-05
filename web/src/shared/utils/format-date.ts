import { messages } from "../i18n/messages";

const formatter = new Intl.DateTimeFormat(messages.locale, {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: messages.timeZone,
});

export function formatDateTime(isoUtc: string): string {
  const date = new Date(isoUtc);
  return Number.isNaN(date.getTime())
    ? messages.common.notAvailable
    : formatter.format(date);
}
