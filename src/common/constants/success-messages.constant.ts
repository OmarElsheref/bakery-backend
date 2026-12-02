import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';

export const SUCCESS_MESSAGES = {
  DEFAULT: {
    en: 'Operation completed successfully',
    ar: 'تمت العملية بنجاح',
  },
  RETRIEVED: {
    en: 'Data retrieved successfully',
    ar: 'تم استرجاع البيانات بنجاح',
  },
  CREATED: {
    en: 'Resource created successfully',
    ar: 'تم إنشاء المورد بنجاح',
  },
  UPDATED: {
    en: 'Resource updated successfully',
    ar: 'تم تحديث المورد بنجاح',
  },
  DELETED: {
    en: 'Resource deleted successfully',
    ar: 'تم حذف المورد بنجاح',
  },
} as const satisfies Record<string, LocalizedMessage>;
