import {getRequestConfig} from 'next-intl/server';
import { headers } from 'next/headers';

export default getRequestConfig(async () => {
  // Get locale from x-locale header
  let locale = 'en'; // Default to English
  try {
    const hdrs = await headers();
    const localeHeader = hdrs.get('x-locale');
    if (localeHeader && ['en', 'ar'].includes(localeHeader)) {
      locale = localeHeader;
    }
  } catch (error) {
    console.error('Error reading locale from header:', error);
  }
 
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default
  };
});