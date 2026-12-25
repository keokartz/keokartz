
import "server-only";

import { createHash } from "node:crypto";
import LoginAttempt from "@/models/LoginAttempt";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const ACCOUNT_LOCKOUTS = [
  15 * 60 * 1000,      // First lockout: 15 minutes
  30 * 60 * 1000,      // Second: 30 minutes
  60 * 60 * 1000,      // Third: 1 hour
  4 * 60 * 60 * 1000,  // Fourth: 4 hours
  24 * 60 * 60 * 1000, // Fifth and later: 24 hours
];

let indexesPromise: Promise<void> | null = null;

function hashKey(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function getKeys(email: string, ip: string) {
  return {
    accountKey: hashKey(`account:${email}`),
    ipKey: hashKey(`ip:${ip}`),
  };
}

export async function ensureLoginAttemptIndexes(): Promise<void> {
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      LoginAttempt.collection.createIndex(
        { key: 1 },
        { unique: true }
      ),
      LoginAttempt.collection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0 }
      ),
    ])
      .then(() => undefined)
      .catch((error) => {
        indexesPromise = null;
        throw error;
      });
  }

  await indexesPromise;
}

export async function getLoginBlock(
  email: string,
  ip: string
): Promise<{ blocked: boolean; retryAfter: number }> {
  await ensureLoginAttemptIndexes();

  const { accountKey, ipKey } = getKeys(email, ip);
  const now = new Date();

  const records = await LoginAttempt.find({
    key: { $in: [accountKey, ipKey] },
    blockedUntil: { $gt: now },
  })
    .select("blockedUntil")
    .lean();

  if (records.length === 0) {
    return {
      blocked: false,
      retryAfter: 0,
    };
  }

  const latestExpiry = Math.max(
    ...records.map((record) => record.blockedUntil!.getTime())
  );

  return {
    blocked: true,
    retryAfter: Math.max(
      1,
      Math.ceil((latestExpiry - now.getTime()) / 1000)
    ),
  };
}

function createFailurePipeline(now: Date, isAccount: boolean) {
  const windowCutoff = new Date(now.getTime() - WINDOW_MS);
  const retentionEnd = new Date(now.getTime() + RETENTION_MS);

  return [
    // Stage 1: Check existing lockout and expired attempt window.
    {
      $set: {
        _activeBlock: {
          $gt: [
            { $ifNull: ["$blockedUntil", new Date(0)] },
            now,
          ],
        },

        _resetWindow: {
          $or: [
            {
              $eq: [
                { $ifNull: ["$windowStartedAt", null] },
                null,
              ],
            },
            {
              $lte: ["$windowStartedAt", windowCutoff],
            },
            {
              $and: [
                {
                  $ne: [
                    { $ifNull: ["$blockedUntil", null] },
                    null,
                  ],
                },
                {
                  $lte: ["$blockedUntil", now],
                },
              ],
            },
          ],
        },
      },
    },

    // Stage 2: Capture previous values.
    {
      $set: {
        _previousCount: {
          $cond: [
            "$_resetWindow",
            0,
            { $ifNull: ["$count", 0] },
          ],
        },

        _previousLockoutLevel: {
          $ifNull: ["$lockoutLevel", 0],
        },
      },
    },

    // Stage 3: Update attempt count, window and lockout level.
    {
      $set: {
        count: {
          $cond: [
            "$_activeBlock",
            "$_previousCount",
            {
              $min: [
                { $add: ["$_previousCount", 1] },
                MAX_ATTEMPTS,
              ],
            },
          ],
        },

        windowStartedAt: {
          $cond: [
            "$_activeBlock",
            "$windowStartedAt",
            {
              $cond: [
                "$_resetWindow",
                now,
                "$windowStartedAt",
              ],
            },
          ],
        },

        lockoutLevel: {
          $cond: [
            "$_activeBlock",
            "$_previousLockoutLevel",
            {
              $cond: [
                {
                  $and: [
                    isAccount,
                    {
                      $lt: [
                        "$_previousCount",
                        MAX_ATTEMPTS,
                      ],
                    },
                    {
                      $gte: [
                        {
                          $add: ["$_previousCount", 1],
                        },
                        MAX_ATTEMPTS,
                      ],
                    },
                  ],
                },
                {
                  $add: ["$_previousLockoutLevel", 1],
                },
                "$_previousLockoutLevel",
              ],
            },
          ],
        },
      },
    },

    // Stage 4: Apply lockout duration and record retention.
    {
      $set: {
        blockedUntil: {
          $cond: [
            "$_activeBlock",
            "$blockedUntil",
            {
              $cond: [
                {
                  $gte: ["$count", MAX_ATTEMPTS],
                },
                {
                  $add: [
                    now,
                    isAccount
                      ? {
                          $switch: {
                            branches: ACCOUNT_LOCKOUTS.map(
                              (duration, index) => ({
                                case: {
                                  $eq: [
                                    "$lockoutLevel",
                                    index + 1,
                                  ],
                                },
                                then: duration,
                              })
                            ),
                            default:
                              ACCOUNT_LOCKOUTS[
                                ACCOUNT_LOCKOUTS.length - 1
                              ],
                          },
                        }
                      : WINDOW_MS,
                  ],
                },
                null,
              ],
            },
          ],
        },

        expiresAt: {
          $cond: [
            "$_activeBlock",
            "$expiresAt",
            retentionEnd,
          ],
        },
      },
    },

    // Stage 5: Remove temporary calculation fields.
    {
      $unset: [
        "_activeBlock",
        "_resetWindow",
        "_previousCount",
        "_previousLockoutLevel",
      ],
    },
  ];
}

async function recordFailureForKey(
  key: string,
  now: Date,
  isAccount: boolean
): Promise<void> {
  const pipeline = createFailurePipeline(now, isAccount);

  try {
    await LoginAttempt.findOneAndUpdate(
      { key },
      pipeline,
      {
        upsert: true,
        returnDocument: "after",
        updatePipeline: true,
      }
    );
  } catch (error) {
    // Handle simultaneous first-time inserts.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      await LoginAttempt.findOneAndUpdate(
        { key },
        pipeline,
        {
          returnDocument: "after",
          updatePipeline: true,
        }
      );

      return;
    }

    throw error;
  }
}

export async function recordFailedLogin(
  email: string,
  ip: string
): Promise<void> {
  await ensureLoginAttemptIndexes();

  const now = new Date();
  const { accountKey, ipKey } = getKeys(email, ip);

  await Promise.all([
    recordFailureForKey(accountKey, now, true),
    recordFailureForKey(ipKey, now, false),
  ]);
}

export async function clearAccountFailures(
  email: string
): Promise<void> {
  await ensureLoginAttemptIndexes();

  const accountKey = hashKey(`account:${email}`);

  await LoginAttempt.deleteOne({
    key: accountKey,
  });
}
