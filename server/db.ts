import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, userAccounts, InsertUserAccount, verificationCodes, InsertVerificationCode, sessions, InsertSession } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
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

    const textFields = ["name", "email", "loginMethod"] as const;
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
      values.role = "admin";
      updateSet.role = "admin";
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

// ============ Custom Authentication Functions ============

/**
 * Create a new user account with username and password
 */
export async function createUserAccount(data: InsertUserAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const result = await db.insert(userAccounts).values(data);
    return (result as any).insertId;
  } catch (error) {
    console.error("[Database] Failed to create user account:", error);
    throw error;
  }
}

/**
 * Get user account by username
 */
export async function getUserAccountByUsername(username: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user account: database not available");
    return undefined;
  }

  const result = await db.select().from(userAccounts).where(eq(userAccounts.username, username)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get user account by email
 */
export async function getUserAccountByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user account: database not available");
    return undefined;
  }

  const result = await db.select().from(userAccounts).where(eq(userAccounts.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get user account by ID
 */
export async function getUserAccountById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user account: database not available");
    return undefined;
  }

  const result = await db.select().from(userAccounts).where(eq(userAccounts.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a verification code for 2FA
 */
export async function createVerificationCode(data: InsertVerificationCode) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const result = await db.insert(verificationCodes).values(data);
    return (result as any).insertId;
  } catch (error) {
    console.error("[Database] Failed to create verification code:", error);
    throw error;
  }
}

/**
 * Get active verification code for user
 */
export async function getActiveVerificationCode(userAccountId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get verification code: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(verificationCodes)
    .where(
      and(
        eq(verificationCodes.userAccountId, userAccountId),
        eq(verificationCodes.isUsed, false)
      )
    )
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Mark verification code as used
 */
export async function markVerificationCodeAsUsed(codeId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    await db.update(verificationCodes).set({ isUsed: true }).where(eq(verificationCodes.id, codeId));
  } catch (error) {
    console.error("[Database] Failed to mark verification code as used:", error);
    throw error;
  }
}

/**
 * Create a new session
 */
export async function createSession(data: InsertSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const result = await db.insert(sessions).values(data);
    return (result as any).insertId;
  } catch (error) {
    console.error("[Database] Failed to create session:", error);
    throw error;
  }
}

/**
 * Get session by token
 */
export async function getSessionByToken(token: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get session: database not available");
    return undefined;
  }

  const result = await db.select().from(sessions).where(eq(sessions.token, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Delete session by token
 */
export async function deleteSessionByToken(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    await db.delete(sessions).where(eq(sessions.token, token));
  } catch (error) {
    console.error("[Database] Failed to delete session:", error);
    throw error;
  }
}

/**
 * Update user account verification status
 */
export async function updateUserAccountVerification(id: number, isVerified: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    await db.update(userAccounts).set({ isVerified }).where(eq(userAccounts.id, id));
  } catch (error) {
    console.error("[Database] Failed to update user verification:", error);
    throw error;
  }
}
