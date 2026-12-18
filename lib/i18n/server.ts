import "server-only";
import { isLang, type Lang } from "./config";
import { en } from "./en";
import { th } from "./th";
import { makeRich, makeT, type Messages } from "./translate";

// Both dictionaries stay on the server; the layout sends the browser only the page's own.
const DICTIONARIES: Record<Lang, Messages> = { en, th };

export const toLang = (lang: string): Lang => (isLang(lang) ? lang : "en");
export const getMessages = (lang: string): Messages => DICTIONARIES[toLang(lang)];
export const getT = (lang: string) => makeT(getMessages(lang));
export const getRich = (lang: string) => makeRich(getMessages(lang));

/** Route params of every page: the language segment the middleware adds. */
export type LangParams = { params: { lang: string } };
