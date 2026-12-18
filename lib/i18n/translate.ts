import { Fragment, createElement, type ReactNode } from "react";
import type { en } from "./en";

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
type Vars = Record<string, string | number>;

function lookup(dict: Messages, key: MessageKey, vars?: Vars): string {
  // "story.count" with { n: 1 } uses "story.count_one" where the language has one.
  const one = `${key}_one` as MessageKey;
  return (vars?.n === 1 && dict[one]) || dict[key];
}

/** t("key", { name }) fills {name} in the message. */
export function makeT(dict: Messages) {
  return (key: MessageKey, vars?: Vars): string =>
    lookup(dict, key, vars).replace(/\{(\w+)\}/g, (whole, name) => (vars && name in vars ? String(vars[name]) : whole));
}

/** Like t, but the placeholders may be elements, so each language can order its own sentence. */
export function makeRich(dict: Messages) {
  return (key: MessageKey, parts: Record<string, ReactNode>): ReactNode[] =>
    lookup(dict, key)
      .split(/(\{\w+\})/)
      .map((piece, i) => {
        const name = /^\{(\w+)\}$/.exec(piece)?.[1];
        return createElement(Fragment, { key: i }, name && name in parts ? parts[name] : piece);
      });
}
