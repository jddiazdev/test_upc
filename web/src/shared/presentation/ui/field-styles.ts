export function inputClasses(hasError: boolean): string {
  const border = hasError
    ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
    : "border-slate-300 focus:border-indigo-500 focus:ring-indigo-200";
  return `block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:outline-none focus:ring-4 disabled:bg-slate-100 disabled:text-slate-500 ${border}`;
}
