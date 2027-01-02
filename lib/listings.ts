"use client";
import { useSyncExternalStore } from "react";
import { sampleListings } from "@/content/sample-listings";
import { today } from "./feedback";
import type { Listing } from "./opportunities";

/**
 * "sample" shows made-up listings for testing. Anything else keeps Opportunities out of the app.
 * Real listings will come from the database, through the functions in this file.
 */
export const OPPORTUNITIES = process.env.NEXT_PUBLIC_OPPORTUNITIES === "sample";

const NONE: Listing[] = [];
let list: Listing[] | undefined;
const listeners = new Set<() => void>();
const get = () => (list ??= OPPORTUNITIES ? sampleListings(today()) : NONE);
const change = (id: string, c: Partial<Listing>) => { list = get().map((l) => (l.id === id ? { ...l, ...c } : l)); listeners.forEach((f) => f()); };

export const useListings = () => useSyncExternalStore((f) => { listeners.add(f); return () => void listeners.delete(f); }, get, () => NONE);
export const approve = (id: string) => change(id, { status: "checked", checkedAt: today(), hiddenWhy: undefined });
export const remove = (id: string) => change(id, { status: "hidden", hiddenWhy: "Removed by the team." });
/** One report hides a listing from everyone until a person looks at it. */
export const report = (id: string) => change(id, { status: "hidden", checkedAt: undefined, hiddenWhy: "A student reported a problem." });
