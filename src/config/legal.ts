export type LegalLocale = "de" | "en";

export const LEGAL_DOCUMENT_URLS = {
  terms: { en: "https://opferchat.com", de: "https://opferchat.com" },
  privacy: { en: "https://opferchat.com", de: "https://opferchat.com" },
  licenses: { en: "https://github.com/NoRiskClient/noriskclient-launcher/blob/v3/LICENSE", de: "https://github.com/NoRiskClient/noriskclient-launcher/blob/v3/LICENSE" },
} satisfies Record<string, Record<LegalLocale, string>>;

export const legalLocale = (language: string | undefined): LegalLocale =>
  language?.startsWith("de") ? "de" : "en";

export const legalDocumentUrl = (slug: string, locale: LegalLocale): string | undefined =>
  LEGAL_DOCUMENT_URLS[slug as keyof typeof LEGAL_DOCUMENT_URLS]?.[locale];

export const formatLegalDate = (timestamp: number, language: string): string =>
  new Date(timestamp).toLocaleDateString(language, { day: "2-digit", month: "2-digit", year: "numeric" });
