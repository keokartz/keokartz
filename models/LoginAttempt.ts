
import mongoose, { Schema, models, model } from "mongoose";

export interface ILoginAttempt {
  key: string;
  count: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
  lockoutLevel: number;
  expiresAt: Date;
}

const loginAttemptSchema = new Schema<ILoginAttempt>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },
    count: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 5,
    },
    windowStartedAt: {
      type: Date,
      required: true,
    },
    blockedUntil: {
      type: Date,
      default: null,
    },
    lockoutLevel: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// The unique key index is created by the `unique: true`
// field option above. Do not define it a second time.

// Keep the default MongoDB index name: expiresAt_1.
// This matches the existing TTL index in your database.
loginAttemptSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const LoginAttempt =
  models.LoginAttempt ||
  model<ILoginAttempt>("LoginAttempt", loginAttemptSchema);

export default LoginAttempt;
