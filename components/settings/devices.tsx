import { signOut, signOutDevice, signOutEverywhere } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/auth/session";
import { listSessions } from "@/lib/auth/store";
import { db } from "@/lib/db/client";
import { dayWords } from "@/lib/learn/stage-words";
import { timeZoneOf } from "@/lib/learn/standing";

/**
 * Every signed-in device, the most recently seen first, this one marked,
 * each other one with its own Sign out; then Sign out and Sign out
 * everywhere, in Bedrock's words.
 */
export async function Devices() {
  const { learnerId, sessionId } = await requireSession();
  const now = new Date();
  const [devices, timeZone] = await Promise.all([
    listSessions(db(), learnerId, now),
    timeZoneOf(db(), learnerId),
  ]);
  const n = devices.length;

  return (
    <>
      <p className="text-body text-fg-secondary">
        Signed in on {n} {n === 1 ? "device" : "devices"}.
      </p>
      <ul className="mt-5 divide-y divide-line border-y border-line" data-testid="devices">
        {devices.map((device) => {
          const label = device.label ?? "A device";
          const here = device.id === sessionId;
          return (
            <li
              key={device.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-body text-fg">{label}</span>
                  {here ? <Badge>This device</Badge> : null}
                </div>
                <p className="font-mono text-mono-label uppercase text-fg-faint">
                  Signed in {dayWords(device.signedInAt, timeZone, now)} · last seen{" "}
                  {dayWords(device.lastSeenAt, timeZone, now)}
                </p>
              </div>
              {here ? null : (
                <form action={signOutDevice}>
                  <input type="hidden" name="session" value={device.id} />
                  <Button type="submit" variant="secondary" chevron={false}>
                    Sign out <span className="sr-only">{label}</span>
                  </Button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        <form action={signOut}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
        <form action={signOutEverywhere}>
          <Button type="submit" variant="secondary">
            Sign out everywhere
          </Button>
        </form>
      </div>
    </>
  );
}
