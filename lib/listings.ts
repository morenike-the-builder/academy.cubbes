"use client";
import { useSyncExternalStore } from "react";
import { LISTINGS } from "@/content/listings";
import { sampleListings } from "@/content/sample-listings";
import { today } from "./feedback";
import type { Listing } from "./opportunities";

/** "sample" swaps in made-up listings for testing. The live site shows the real ones in content/listings.ts. */
export const SAMPLE = process.env.NEXT_PUBLIC_OPPORTUNITIES === "sample";

const NONE: Listing[] = [];
let list: Listing[] | undefined;
const listeners = new Set<() => void>();
const get = () => (list ??= SAMPLE ? sampleListings(today()) : LISTINGS);
const change = (id: string, c: Partial<Listing>) => { list = get().map((l) => (l.id === id ? { ...l, ...c } : l)); listeners.forEach((f) => f()); };

export const useListings = () => useSyncExternalStore((f) => { listeners.add(f); return () => void listeners.delete(f); }, get, () => NONE);
// These three change the list on this device only, until listings live in a database.
export const approve = (id: string) => change(id, { status: "checked", checkedAt: today(), hiddenWhy: undefined });
export const remove = (id: string) => change(id, { status: "hidden", hiddenWhy: "Removed by the team." });
export const report = (id: string) => change(id, { status: "hidden", checkedAt: undefined, hiddenWhy: "A student reported a problem." });
