export function formatNumber(value: number, digits = 3): string {
  const rounded = Number(value.toPrecision(digits));
  return rounded.toLocaleString('en-GB', { maximumFractionDigits: 6 });
}

export function formatCelsius(kelvin: number): string {
  return `${Math.round(kelvin - 273.15).toLocaleString('en-GB')} °C`;
}

export function joinWords(words: string[], last: 'and' | 'or'): string {
  if (words.length < 2) {
    return words.join('');
  }
  return `${words.slice(0, -1).join(', ')} ${last} ${words[words.length - 1]}`;
}
