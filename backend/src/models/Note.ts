import mongoose, { Schema, type Model } from "mongoose";

export interface NoteDocument extends mongoose.Document {
  userId: string;
  title: string;
  content: string;
  tags: string[];
  isFavorite: boolean;
  isPinned: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<NoteDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, default: "Untitled", trim: true },
    content: { type: String, default: "" },
    tags: { type: [String], default: [], index: true },
    isFavorite: { type: Boolean, default: false, index: true },
    isPinned: { type: Boolean, default: false, index: true },
    isDeleted: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: true,
    collection: "notes",
  }
);

noteSchema.index({ userId: 1, updatedAt: -1 });
noteSchema.index({ userId: 1, isFavorite: 1 });
noteSchema.index({ title: "text", content: "text" });

noteSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const NoteModel: Model<NoteDocument> =
  mongoose.models.Note || mongoose.model<NoteDocument>("Note", noteSchema);

export default NoteModel;
