import { DurableObject } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import app from "./server.js";

app.listen(3000);
const nodeHandler = httpServerHandler({ port: 3000 });

export class BackendDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async fetch(request) {
    return nodeHandler.fetch(request, this.env, this.ctx);
  }
}

export default {
  async fetch(request, env) {
    // One instance per deployed version. Its open database connection keeps an
    // instance alive, so a fixed name would go on running the old code after a
    // deploy. The instance stores nothing, so starting a new one is safe.
    const version = env.CF_VERSION_METADATA?.id ?? "local";
    const id = env.BACKEND_DO.idFromName(`ishan-backend-${version}`);
    const stub = env.BACKEND_DO.get(id);
    return stub.fetch(request);
  },
};
