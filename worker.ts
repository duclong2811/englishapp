// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- The generated module may already exist after a Cloudflare build.
// @ts-ignore OpenNext generates this module during its Cloudflare build.
import handler from "./.open-next/worker.js";
import { runPushSchedule, type ScheduledPushEnv } from "./src/lib/push/cron";

const worker = {
  fetch: handler.fetch,
  scheduled(event: { scheduledTime: number }, env: ScheduledPushEnv) {
    return runPushSchedule(env, event.scheduledTime);
  },
};

export default worker;
