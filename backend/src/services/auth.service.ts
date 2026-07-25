import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { queryOne, query } from "../config/database";
import { config } from "../config/env";
import { ALLOWED_EMAIL_DOMAINS } from "../config/constants";
import { sendOtpEmail } from "./email.service";
import { Identity, AnonymousProfile, JwtPayload } from "../types";

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateId(): string {
  return crypto.randomUUID();
}

const ADJECTIVES = [
  "Curious", "Bright", "Gentle", "Brave", "Calm", "Kind", "Swift", "Warm",
  "Keen", "Lively", "Noble", "Peaceful", "Radiant", "Serene", "Thoughtful",
  "Vivid", "Wise", "Zen", "Bold", "Clear", "Dream", "Fresh", "Graceful", "Hopeful"
];

const NOUNS = [
  "Panda", "Fox", "Owl", "Dolphin", "Tiger", "Eagle", "Wolf", "Bear",
  "Deer", "Hawk", "Lynx", "Otter", "Raven", "Seal", "Wren",
  "Lotus", "River", "Stone", "Cloud", "Star", "Moon", "Sun", "Wave", "Wind"
];

function generateDisplayName(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj} ${noun}`;
}

function generateAvatarUrl(id: string): string {
  const colors = ["2A9D8F", "264653", "E76F51", "E9C46A", "F4A261"];
  const color = colors[Math.floor(Math.random() * colors.length)];
  return `https://api.dicebear.com/7.x/initials/svg?seed=${id}&backgroundColor=${color}`;
}

// In-memory OTP store (replace with Redis in production)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

// In-memory mapping: email → {anonymousId, displayName} (ephemeral, cleared after verification)
const verificationMapping = new Map<string, { anonymousId: string; displayName: string; avatarUrl: string }>();

export async function requestVerification(
  email: string
): Promise<{ message: string }> {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain || !ALLOWED_EMAIL_DOMAINS.includes(domain)) {
    throw Object.assign(new Error("Email domain not allowed"), {
      statusCode: 400,
    });
  }

  // Upsert identity (track email + verification status only)
  let identity = await queryOne<Identity>(
    "SELECT * FROM identities WHERE email = $1",
    [email]
  );

  if (!identity) {
    identity = await queryOne<Identity>(
      "INSERT INTO identities (id, email, is_verified) VALUES ($1, $2, false) RETURNING *",
      [generateId(), email]
    );
  }

  if (!identity) {
    throw Object.assign(new Error("Failed to create identity"), {
      statusCode: 500,
    });
  }

  const otp = generateOtp();
  const hashedOtp = await bcrypt.hash(otp, 10);

  otpStore.set(email, { otp: hashedOtp, expiresAt: Date.now() + 10 * 60 * 1000 });

  // Pre-generate the anonymous profile data (ephemeral, stored in memory only)
  const anonymousId = generateId();
  const displayName = generateDisplayName();
  const avatarUrl = generateAvatarUrl(anonymousId);
  verificationMapping.set(email, { anonymousId, displayName, avatarUrl });

  await sendOtpEmail(email, otp);

  return { message: "OTP sent to your email" };
}

export async function verifyOtp(
  email: string,
  otp: string
): Promise<{ token: string; anonymousId: string; displayName: string; avatarUrl: string }> {
  const stored = otpStore.get(email);
  if (!stored || stored.expiresAt < Date.now()) {
    throw Object.assign(new Error("OTP expired or not found"), { statusCode: 400 });
  }

  const valid = await bcrypt.compare(stored.otp, otp);
  if (!valid) {
    throw Object.assign(new Error("Invalid OTP"), { statusCode: 400 });
  }

  otpStore.delete(email);

  // Mark identity as verified
  await query(
    "UPDATE identities SET is_verified = true WHERE email = $1",
    [email]
  );

  // Get or create anonymous profile
  const mapping = verificationMapping.get(email);
  verificationMapping.delete(email);

  if (!mapping) {
    throw Object.assign(new Error("Verification session expired. Please request a new OTP."), {
      statusCode: 400,
    });
  }

  // Create anonymous profile (no identity_id, no FK to identities table)
  const profile = await queryOne<AnonymousProfile>(
    `INSERT INTO anonymous_profiles (id, display_name, avatar_url)
     VALUES ($1, $2, $3) RETURNING *`,
    [mapping.anonymousId, mapping.displayName, mapping.avatarUrl]
  );

  if (!profile) {
    throw Object.assign(new Error("Failed to create anonymous profile"), {
      statusCode: 500,
    });
  }

  const payload: JwtPayload = {
    anonymous_id: profile.id,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
  };

  const token = jwt.sign(payload, config.jwtSecret);

  return {
    token,
    anonymousId: profile.id,
    displayName: profile.display_name,
    avatarUrl: profile.avatar_url || "",
  };
}

export async function getProfile(anonymousId: string) {
  const profile = await queryOne<AnonymousProfile>(
    "SELECT * FROM anonymous_profiles WHERE id = $1",
    [anonymousId]
  );
  if (!profile) {
    throw Object.assign(new Error("Profile not found"), { statusCode: 404 });
  }
  return profile;
}

export async function updateProfile(
  anonymousId: string,
  data: {
    gender_preference?: string;
    year_of_study?: string;
    department?: string;
    hostel_status?: string;
  }
) {
  const profile = await queryOne<AnonymousProfile>(
    `UPDATE anonymous_profiles SET
      gender_preference = COALESCE($1, gender_preference),
      year_of_study = COALESCE($2, year_of_study),
      department = COALESCE($3, department),
      hostel_status = COALESCE($4, hostel_status)
     WHERE id = $5 RETURNING *`,
    [
      data.gender_preference,
      data.year_of_study,
      data.department,
      data.hostel_status,
      anonymousId,
    ]
  );
  if (!profile) {
    throw Object.assign(new Error("Profile not found"), { statusCode: 404 });
  }
  return profile;
}
