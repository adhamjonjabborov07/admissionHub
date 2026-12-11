'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

type Dictionary = { [key: string]: string | Dictionary };
type Values = Record<string, string | number | Date | null | undefined>;
const LocaleContext = createContext<{ locale: string; messages: Dictionary }>({ locale: 'uz', messages: {} });

function lookup(messages: Dictionary, key: string) {
  let value: Dictionary | string | undefined = messages;
  for (const part of key.split('.')) {
    if (typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, part)) return;
    value = value[part];
  }
  return typeof value === 'string' ? value : undefined;
}

export function ClientLocaleProvider({ locale, messages, children }: { locale: string; messages: Dictionary; children: ReactNode }) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext).locale;
}

export function useTranslations(namespace?: string) {
  const { messages } = useContext(LocaleContext);
  return useMemo(() => (name: string, values?: Values) => {
    const key = namespace ? `${namespace}.${name}` : name;
    const message = lookup(messages, key) ?? key;
    return values ? message.replace(/\{([A-Za-z0-9_]+)\}/g, (match, token: string) =>
      values[token] == null ? match : String(values[token])) : message;
  }, [messages, namespace]);
}
