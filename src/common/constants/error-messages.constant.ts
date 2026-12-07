import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import { ERROR_CODES, type CommonErrorCode } from './error-codes.constant.js';

export const ERROR_MESSAGES = {
  [ERROR_CODES.VALIDATION_ERROR]: {
    en: 'Validation failed',
    ar: 'فشل التحقق من البيانات',
  },
  [ERROR_CODES.BAD_REQUEST]: {
    en: 'Invalid request',
    ar: 'الطلب غير صالح',
  },
  [ERROR_CODES.UNAUTHORIZED]: {
    en: 'Authentication is required',
    ar: 'يجب تسجيل الدخول',
  },
  [ERROR_CODES.FORBIDDEN]: {
    en: 'You do not have permission to perform this action',
    ar: 'ليست لديك صلاحية لتنفيذ هذا الإجراء',
  },
  [ERROR_CODES.CORS_ORIGIN_NOT_ALLOWED]: {
    en: 'The request origin is not allowed',
    ar: 'مصدر الطلب غير مسموح به',
  },
  [ERROR_CODES.NOT_FOUND]: {
    en: 'The requested resource was not found',
    ar: 'لم يتم العثور على المورد المطلوب',
  },
  [ERROR_CODES.METHOD_NOT_ALLOWED]: {
    en: 'This method is not allowed for the requested resource',
    ar: 'طريقة الطلب هذه غير مسموح بها لهذا المورد',
  },
  [ERROR_CODES.CONFLICT]: {
    en: 'The request conflicts with the current resource state',
    ar: 'يتعارض الطلب مع الحالة الحالية للمورد',
  },
  [ERROR_CODES.PAYLOAD_TOO_LARGE]: {
    en: 'The request payload is too large',
    ar: 'حجم بيانات الطلب أكبر من الحد المسموح به',
  },
  [ERROR_CODES.UNSUPPORTED_MEDIA_TYPE]: {
    en: 'The request media type is not supported',
    ar: 'نوع محتوى الطلب غير مدعوم',
  },
  [ERROR_CODES.UNPROCESSABLE_ENTITY]: {
    en: 'The request could not be processed',
    ar: 'تعذرت معالجة الطلب',
  },
  [ERROR_CODES.TOO_MANY_REQUESTS]: {
    en: 'Too many requests. Please try again later',
    ar: 'عدد الطلبات كبير جدًا. يُرجى المحاولة لاحقًا',
  },
  [ERROR_CODES.INTERNAL_SERVER_ERROR]: {
    en: 'An unexpected error occurred',
    ar: 'حدث خطأ غير متوقع',
  },
  [ERROR_CODES.NOT_IMPLEMENTED]: {
    en: 'This operation is not implemented',
    ar: 'هذه العملية غير مدعومة حاليًا',
  },
  [ERROR_CODES.BAD_GATEWAY]: {
    en: 'The service received an invalid response from an upstream server',
    ar: 'تلقت الخدمة استجابة غير صالحة من خادم وسيط',
  },
  [ERROR_CODES.SERVICE_UNAVAILABLE]: {
    en: 'The service is temporarily unavailable',
    ar: 'الخدمة غير متاحة مؤقتًا',
  },
  [ERROR_CODES.GATEWAY_TIMEOUT]: {
    en: 'The upstream server did not respond in time',
    ar: 'لم يستجب الخادم الوسيط في الوقت المحدد',
  },
  [ERROR_CODES.HTTP_ERROR]: {
    en: 'The request could not be completed',
    ar: 'تعذر إكمال الطلب',
  },
} as const satisfies Record<CommonErrorCode, LocalizedMessage>;
