import mongoose, { Schema, model, HydratedDocument } from 'mongoose';

export type RecallInfo = {
  recallId?: string;
  title?: string;
  url?: string;
  recallDate?: Date;
};

export interface IProduct {
  name: string;
  brand?: string;
  purchaseDate?: Date;
  plannedPurchaseDate?: Date;
  userId: mongoose.Types.ObjectId;
  householdId?: mongoose.Types.ObjectId;
  isWishlist: boolean;
  isRecalled: boolean;
  recallInfo?: RecallInfo;
  // Intelligence fields
  normalizedName?: string;
  category?: string;
  source?: string;
  confidenceScore?: number;
  tags: string[];
  replacementSuggestions?: Array<{ name: string; link?: string; imageUrl?: string; price?: number }>;
  createdAt?: Date;
  updatedAt?: Date;
}

const recallInfoSchema = new Schema<RecallInfo>(
  {
    recallId: { type: String },
    title: { type: String },
    url: { type: String },
    recallDate: { type: Date }
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true },
    brand: { type: String },
    purchaseDate: { type: Date },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    householdId: { type: Schema.Types.ObjectId },
    isWishlist: { type: Boolean, default: false },
    isRecalled: { type: Boolean, default: false },
    recallInfo: { type: recallInfoSchema, default: undefined },
    normalizedName: { type: String },
    category: { type: String },
    source: { type: String },
    confidenceScore: { type: Number },
    tags: { type: [String], default: [] },
    plannedPurchaseDate: { type: Date },
    replacementSuggestions: [{
      name: { type: String, required: true },
      link: { type: String },
      imageUrl: { type: String },
      price: { type: Number }
    }]
  },
  { timestamps: true }
);

const Product = model<IProduct>('Product', productSchema);
export type ProductDocument = HydratedDocument<IProduct>;
export default Product;
