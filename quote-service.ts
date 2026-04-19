type ZenQuoteResponse = Array<{
  q?: string;
  a?: string;
}>;

const FALLBACK_QUOTES = [
  'Education is the passport to the future. - Malcolm X',
  'The beautiful thing about learning is that no one can take it away from you. - B.B. King',
  'Success is the sum of small efforts repeated day in and day out. - Robert Collier',
];

export async function fetchRandomQuote(): Promise<string> {
  const response = await fetch('https://zenquotes.io/api/random');

  if (!response.ok) {
    return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  }

  const data: ZenQuoteResponse = await response.json();
  const quote = data[0];

  if (!quote?.q) {
    return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  }

  return quote.a ? `${quote.q} - ${quote.a}` : quote.q;
}
