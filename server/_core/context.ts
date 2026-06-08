import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import * as db from "../db";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // Lokale Abschaltung der Authentifizierung möglich via DISABLE_AUTH
  // oder DEV_MODE (bestehend) — DISABLE_AUTH hat Vorrang.
  if (process.env.DISABLE_AUTH === "true" || process.env.DEV_MODE === "true") {
    const devUserId = process.env.DEV_USER_ID || "dev-user-123";
    const devUserName = process.env.DEV_USER_NAME || "Developer";
    const devUserEmail = process.env.DEV_USER_EMAIL || "dev@example.com";

    // Erstelle oder hole Dev-User
    try {
      user = await db.upsertUser({
        openId: devUserId,
        name: devUserName,
        email: devUserEmail,
        loginMethod: "dev-mode",
        lastSignedIn: new Date(),
      });
      console.log("[Dev Mode] Authenticated as:", devUserName);
    } catch (error) {
      console.warn("[Dev Mode] Could not upsert dev user:", error);
      user = null;
    }
  } else {
    // Standard: Manus OAuth
    try {
      user = await sdk.authenticateRequest(opts.req);
    } catch (error) {
      // Authentication is optional for public procedures.
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
