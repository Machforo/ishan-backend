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
    const id = env.BACKEND_DO.idFromName("ishan-backend-singleton");
    const stub = env.BACKEND_DO.get(id);
    return stub.fetch(request);
  },
};
