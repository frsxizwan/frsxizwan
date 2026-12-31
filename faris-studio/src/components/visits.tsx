"use client";

import { Analytics } from "@vercel/analytics/next";
import { countedAddress } from "@/lib/visits";

/** Counts visits without cookies. Only Faris can see the numbers, in Vercel under Analytics. */
export const Visits = () => <Analytics beforeSend={(event) => ({ ...event, url: countedAddress(event.url) })} />;
