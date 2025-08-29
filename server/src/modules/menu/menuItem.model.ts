import mongoose, { Schema, Document } from "mongoose";
import "../category/category.model";

export interface IMenuItem extends Document {
  name: string;
  description?: string;
  price: number;
  category: mongoose.Types.ObjectId;
  imageUrl: string;  // store as "/public/images/file.jpg"
  isAvailable: boolean;
}

const MenuItemSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    category: { type: Schema.Types.ObjectId, ref: "category", required: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const MenuItem = mongoose.model<IMenuItem>("MenuItem", MenuItemSchema);

export { MenuItem };
export default MenuItem;
