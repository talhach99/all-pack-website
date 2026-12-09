/**
 * Chatbot ("Ask ALL PACK"): extra facts the owner teaches the assistant (admin tab "Chatbot: extra knowledge").
 * Everything else the bot knows is read live from the site content (products, industries, finishes, FAQs, guides …).
 */
export type BotFact = { q: string; a: string };

export const BOT_FACTS: BotFact[] = [
  { q: 'Do you share prices in the chat?', a: 'Prices depend on size, quantity, material, finish and delivery location, so ALL PACK prepares an itemized quote for every order, usually within one business day.' },
  { q: 'Can I design my packaging online?', a: 'Yes. The free Design Studio at /studio lets customers choose a product, add their logo, text and colors, preview it and send it to ALL PACK. The team checks every design and replies with a free digital proof.' },
  { q: 'Do you have certifications?', a: 'ALL PACK works under an ISO 9001 certified quality management system and is Halal certified for food and pharmaceutical packaging.' },
];
