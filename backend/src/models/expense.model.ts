import mongoose, { Schema } from "mongoose";
import { v4 as uuidv4 } from "uuid";

/**
 * Expense document interface.
 *
 * Key decision: `amount` is stored as an integer in the smallest currency unit (paise).
 * This avoids floating-point precision issues that plague financial calculations.
 * Example: ₹125.50 → stored as 12550 paise.
 *
 * We don't extend mongoose.Document directly because our _id is a string (UUID),
 * not an ObjectId.
 */
export interface IExpense {
  _id: string;
  amount: number; // Integer, in paise (smallest currency unit)
  category: string;
  description: string;
  date: Date;
  created_at: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    _id: {
      type: String,
      default: uuidv4,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be positive"],
      validate: {
        validator: Number.isInteger,
        message: "Amount must be an integer (in paise)",
      },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      index: true, // Indexed for efficient filtering
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Use _id as our UUID field, and expose it as 'id' in JSON
    toJSON: {
      virtuals: true,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      transform: (_doc: any, ret: any) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
    versionKey: false,
  }
);

export const Expense = mongoose.model<IExpense>("Expense", expenseSchema);
