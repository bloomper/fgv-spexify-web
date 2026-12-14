import "server-only";

import { getApplications } from "@/utils/applications.server";

/**
 * A spexare's page in Spexregister, for a user who can open Spexregister (the switcher lists it: its address is
 * configured and the token has its `USER` role), as Spexipedia links people; null for anyone else.
 */
export async function spexregisterSpexareUrl(spexareId: string): Promise<string | null> {
  const spexregister = (await getApplications()).find((application) => application.id === "spexregister");

  return spexregister ? `${spexregister.url}/spexare/${encodeURIComponent(spexareId)}` : null;
}
