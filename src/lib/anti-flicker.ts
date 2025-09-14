export const antiFlickerScript = `
(function() {
  try {
    // Start with English (matching server-side rendering)
    let locale = 'en';
    let dir = 'ltr';
    
    // Try to get saved locale from localStorage
    const savedLocale = localStorage.getItem('locale');
    if (savedLocale === 'ar') {
      locale = 'ar';
      dir = 'rtl';
    }
    
    // Update document attributes to match the saved preference
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', locale);
  } catch (e) {
    console.error('Anti-flicker script error:', e);
  }
})();
`;
