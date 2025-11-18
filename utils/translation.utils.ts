import i18n from './i18n';

type ObjectType = Record<string, any>;

const switchKeysBasedOnLanguageInternal = <T extends ObjectType>(
  object: T
): T => {
  const isArabic = i18n.language === 'ar';

  const applyProxyRecursively = (obj: any): any => {
    if (typeof obj !== 'object' || obj === null) {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(applyProxyRecursively);
    }

    return new Proxy(obj, {
      get: (target: T, prop: string | symbol): any => {
        if (typeof prop !== 'string') {
          return target[prop as keyof T];
        }

        const normalizedProp = prop.replace(/(En|Ar)$/, '');
        let result = target[normalizedProp as keyof T];

        const langSpecificProp =
          normalizedProp + (isArabic ? 'Ar' : Boolean(result) ? '' : 'En');
        result = target[langSpecificProp as keyof T] ?? target[prop as keyof T];

        const processedResult = applyProxyRecursively(result);
        return processedResult;
      },
    });
  };

  return applyProxyRecursively(object);
};

export const switchKeysBasedOnLanguage = <T extends ObjectType | undefined>(
  object: T
) => {
  if (object === undefined) return object;
  return switchKeysBasedOnLanguageInternal(object);
};
