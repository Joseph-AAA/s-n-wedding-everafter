import type { LocaleCode } from "../config";
import en from "./en.json";
import my from "./my.json";
import zh from "./zh.json";
import ms from "./ms.json";

/** The shape of a dictionary, taken from English (the source language). */
export type Messages = typeof en;

type DeepPartial<T> = { [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * Every dictionary. Other languages may omit keys — those fall back to
 * English, so a partly translated language never shows a raw key.
 */
export const dictionaries: Record<LocaleCode, DeepPartial<Messages>> = { en, my, zh, ms };
