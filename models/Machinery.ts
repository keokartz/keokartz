
import mongoose, { Schema, models, model } from "mongoose";

export const MACHINERY_CATEGORIES = [
  "injection-moulding",
  "blow-moulding",
  "pet-moulding",
  "auxiliary-equipment",
  "genuine-parts",
] as const;

export type MachineryCategory =
  (typeof MACHINERY_CATEGORIES)[number];

export type MachineryStatus = "available" | "out-of-stock";

export interface IMachinery {
  name: string;
  price: string;
  category: MachineryCategory;
  image: {
    url: string;
    publicId: string;
  };
  specifications: {
    label: string;
    value: string;
  }[];
  status: MachineryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const machinerySchema = new Schema<IMachinery>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    price: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    category: {
      type: String,
      enum: MACHINERY_CATEGORIES,
      required: true,
    },

    image: {
      url: {
        type: String,
        required: true,
      },
      publicId: {
        type: String,
        required: true,
      },
    },

    specifications: {
      type: [
        {
          label: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50,
          },
          value: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
          },
        },
      ],
      required: true,
      validate: {
        validator: (items: unknown[]) => items.length === 4,
        message: "Exactly four specifications are required.",
      },
    },

    status: {
      type: String,
      enum: ["available", "out-of-stock"],
      default: "available",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

machinerySchema.index({ category: 1, status: 1, createdAt: -1 });

const Machinery =
  models.Machinery ||
  model<IMachinery>("Machinery", machinerySchema);

export default Machinery;
