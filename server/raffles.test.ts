import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    walletAddress: `0x${userId.toString().padStart(40, '0')}`,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("raffles.create", () => {
  it("creates a raffle with valid data", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const endsAt = new Date();
    endsAt.setHours(endsAt.getHours() + 24);

    const result = await caller.raffles.create({
      title: "Test Raffle",
      description: "A test raffle for unit testing",
      prizeDescription: "Test Prize",
      ticketPriceEth: "0.01",
      maxParticipants: 10,
      endsAt,
    });

    expect(result).toHaveProperty("raffleId");
    expect(typeof result.raffleId).toBe("number");
    expect(result.raffleId).toBeGreaterThan(0);
  });

  it("requires authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    const endsAt = new Date();
    endsAt.setHours(endsAt.getHours() + 24);

    await expect(
      caller.raffles.create({
        title: "Test Raffle",
        description: "A test raffle",
        prizeDescription: "Test Prize",
        ticketPriceEth: "0.01",
        maxParticipants: 10,
        endsAt,
      })
    ).rejects.toThrow();
  });
});

describe("raffles.list", () => {
  it("returns a list of active raffles", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const raffles = await caller.raffles.list();

    expect(Array.isArray(raffles)).toBe(true);
  });

  it("works without authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);
    const raffles = await caller.raffles.list();

    expect(Array.isArray(raffles)).toBe(true);
  });
});

describe("raffles.myCreated", () => {
  it("returns raffles created by the user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const raffles = await caller.raffles.myCreated();

    expect(Array.isArray(raffles)).toBe(true);
  });

  it("requires authentication", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: {
        protocol: "https",
        headers: {},
      } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    };

    const caller = appRouter.createCaller(ctx);

    await expect(caller.raffles.myCreated()).rejects.toThrow();
  });
});
