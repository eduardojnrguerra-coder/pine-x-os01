export function formatMoney(value: number) {
  return `R${value.toLocaleString("en-ZA", { maximumFractionDigits: 0 })}`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short" }).format(new Date(value));
}

export function isToday(value: string) {
  return new Date(value).toDateString() === new Date().toDateString();
}
