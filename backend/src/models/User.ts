import mongoose, { Schema, type Model } from "mongoose";

export interface UserDocument extends mongoose.Document {
  email: string;
  name: string;
  passwordHash: string;
  avatar?: string | null;
  hiddenNotesPin?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatar: {
      type: String,
      default: null,
    },
    hiddenNotesPin: {
      type: String, // Stores the HASHED pin from frontend
      select: false, // Don't return by default
    },
  },
  {
    timestamps: true,
    collection: "users",
  }
);

userSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    return ret;
  },
});

const UserModel: Model<UserDocument> =
  mongoose.models.User || mongoose.model<UserDocument>("User", userSchema);

export default UserModel;
