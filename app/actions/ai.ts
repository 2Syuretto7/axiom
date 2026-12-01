"use server";

import { refresh } from "next/cache";
import { liftHardStop } from "@/lib/ai/usage";
import { requireLearnerId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";

/** Lifts the hard spending stop for the rest of this month. */
export async function liftSpendStop() {
  const learnerId = await requireLearnerId();
  await liftHardStop(db(), learnerId);
  refresh();
}
