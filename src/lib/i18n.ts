// Define supported locales
export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

// Import messages statically to fix HMR issues
import enMessages from '../messages/en.json';
import arMessages from '../messages/ar.json';

// This is used to load the messages for the current locale
export function getMessages(locale: string) {
  const messages = {
    'en': enMessages,
    'ar': arMessages
  };
  return messages[locale as keyof typeof messages] || enMessages;
}

// Helper to determine if the language is RTL
export function isRTL(locale: string) {
  return locale === "ar";
}
