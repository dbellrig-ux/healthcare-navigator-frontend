import * as bcrypt from "bcrypt";
import { randomBytes } from "crypto";
import * as db from "../db";

export const authService = {
  async signup(data: {
    username: string;
    email: string;
    password: string;
    isSelfInsured: boolean;
    phoneNumber?: string;
  }) {
    const existingUser = await db.getUserAccountByUsername(data.username);
    if (existingUser) {
      throw new Error("Username already taken");
    }

    const existingEmail = await db.getUserAccountByEmail(data.email);
    if (existingEmail) {
      throw new Error("Email already registered");
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const userId = await db.createUserAccount({
      username: data.username,
      email: data.email,
      passwordHash,
      isSelfInsured: data.isSelfInsured,
      isVerified: data.isSelfInsured,
      phoneNumber: data.phoneNumber,
    });

    return {
      success: true,
      userId,
      message: data.isSelfInsured ? "Account created successfully" : "Account created. Please verify with 2FA.",
    };
  },

  async login(username: string, password: string) {
    const user = await db.getUserAccountByUsername(username);
    if (!user) {
      throw new Error("Invalid username or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error("Invalid username or password");
    }

    if (user.isSelfInsured) {
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db.createSession({
        userAccountId: user.id,
        token,
        expiresAt,
      });

      return {
        success: true,
        requiresTwoFactor: false,
        sessionToken: token,
        userId: user.id,
      };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await db.createVerificationCode({
      userAccountId: user.id,
      code,
      phoneNumber: user.phoneNumber || "",
      expiresAt,
    });

    console.log(`[2FA] Code for ${user.phoneNumber}: ${code}`);

    return {
      success: true,
      requiresTwoFactor: true,
      userId: user.id,
      message: "2FA code sent to your phone",
    };
  },

  async verify2FA(userId: number, code: string) {
    const verificationCode = await db.getActiveVerificationCode(userId);
    if (!verificationCode) {
      throw new Error("No active verification code found");
    }

    if (verificationCode.code !== code) {
      throw new Error("Invalid verification code");
    }

    if (new Date() > verificationCode.expiresAt) {
      throw new Error("Verification code expired");
    }

    await db.markVerificationCodeAsUsed(verificationCode.id);

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await db.createSession({
      userAccountId: userId,
      token,
      expiresAt,
    });

    await db.updateUserAccountVerification(userId, true);

    return {
      success: true,
      sessionToken: token,
      userId,
    };
  },
};
