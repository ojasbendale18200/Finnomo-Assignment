import mongoose, { Schema, Document } from "mongoose";

/**
 * Idempotency key document.
 *
 * Stores the key and the cached response so that duplicate requests
 * (double-clicks, network retries, page refresh) return the same result
 * without creating duplicate records.
 *
 * The TTL index automatically deletes keys after 24 hours — no manual cleanup needed.
 */
export interface IIdempotencyKey extends Document {
  key: string;
  response: Record<string, unknown>;
  statusCode: number;
  created_at: Date;
}

const idempotencyKeySchema = new Schema<IIdempotencyKey>({
  key: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  response: {
    type: Schema.Types.Mixed,
    required: true,
  },
  statusCode: {
    type: Number,
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
    expires: 86400, // TTL: 24 hours — MongoDB automatically removes expired docs
  },
});

export const IdempotencyKey = mongoose.model<IIdempotencyKey>(
  "IdempotencyKey",
  idempotencyKeySchema
);
