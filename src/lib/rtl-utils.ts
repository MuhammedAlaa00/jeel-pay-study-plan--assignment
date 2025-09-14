import { useLocale } from 'next-intl';
import { isRTL } from './i18n';

/**
 * Custom hook to get RTL-aware classes
 * @returns Object with utility functions for RTL support
 */
export function useRtl() {
  const locale = useLocale();
  const isRtl = isRTL(locale);

  /**
   * Returns appropriate margin class based on direction
   * @param start Margin for the start (left in LTR, right in RTL)
   * @param end Margin for the end (right in LTR, left in RTL)
   */
  const margin = (start: number, end: number) => {
    if (isRtl) {
      return `mr-${start} ml-${end}`;
    }
    return `ml-${start} mr-${end}`;
  };

  /**
   * Returns appropriate padding class based on direction
   * @param start Padding for the start (left in LTR, right in RTL)
   * @param end Padding for the end (right in LTR, left in RTL)
   */
  const padding = (start: number, end: number) => {
    if (isRtl) {
      return `pr-${start} pl-${end}`;
    }
    return `pl-${start} pr-${end}`;
  };

  /**
   * Returns appropriate text alignment class
   * @param align The desired alignment ('start', 'end')
   */
  const textAlign = (align: 'start' | 'end') => {
    if (align === 'start') {
      return isRtl ? 'text-right' : 'text-left';
    }
    return isRtl ? 'text-left' : 'text-right';
  };

  /**
   * Returns appropriate flex direction class
   */
  const flexDirection = () => {
    return isRtl ? 'flex-row-reverse' : 'flex-row';
  };

  return {
    isRtl,
    margin,
    padding,
    textAlign,
    flexDirection,
    dir: isRtl ? 'rtl' : 'ltr'
  };
}
