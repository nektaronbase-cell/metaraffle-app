import { eq, and, gte, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, raffles, tickets, InsertRaffle, InsertTicket } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "walletAddress"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserWallet(userId: number, walletAddress: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(users).set({ walletAddress }).where(eq(users.id, userId));
}

// Raffle queries
export async function createRaffle(raffle: InsertRaffle) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(raffles).values(raffle);
  return result[0].insertId;
}

export async function getActiveRaffles() {
  const db = await getDb();
  if (!db) return [];
  
  const now = new Date();
  return db.select().from(raffles)
    .where(and(
      eq(raffles.status, "active"),
      gte(raffles.endsAt, now)
    ))
    .orderBy(desc(raffles.createdAt));
}

export async function getRaffleById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(raffles).where(eq(raffles.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getRafflesByCreator(creatorId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(raffles)
    .where(eq(raffles.creatorId, creatorId))
    .orderBy(desc(raffles.createdAt));
}

export async function updateRaffleParticipants(raffleId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(raffles)
    .set({ 
      currentParticipants: sql`currentParticipants + 1`,
      updatedAt: new Date()
    })
    .where(eq(raffles.id, raffleId));
}

export async function completeRaffle(raffleId: number, winnerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(raffles)
    .set({ 
      status: "completed",
      winnerId,
      updatedAt: new Date()
    })
    .where(eq(raffles.id, raffleId));
}

// Ticket queries
export async function createTicket(ticket: InsertTicket) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(tickets).values(ticket);
  return result[0].insertId;
}

export async function getTicketsByRaffle(raffleId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tickets).where(eq(tickets.raffleId, raffleId));
}

export async function getTicketsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(tickets)
    .where(eq(tickets.userId, userId))
    .orderBy(desc(tickets.purchasedAt));
}

export async function getUserRaffles(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  // Get unique raffle IDs from user's tickets
  const userTickets = await db.select({ raffleId: tickets.raffleId })
    .from(tickets)
    .where(eq(tickets.userId, userId));
  
  const raffleIds = Array.from(new Set(userTickets.map(t => t.raffleId)));
  
  if (raffleIds.length === 0) return [];
  
  return db.select().from(raffles)
    .where(sql`${raffles.id} IN (${sql.join(raffleIds.map(id => sql`${id}`), sql`, `)})`)
    .orderBy(desc(raffles.createdAt));
}
