import { Router } from "express";
import NoteModel from "../models/Note";
import { connectDb } from "../db/connection";
import { requireAuth } from "../middleware/auth";
import { createNoteSchema, updateNoteSchema } from "../validators";
import type { AuthenticatedRequest } from "../types/express";
import { improveNote } from "../services/gemini";

const router = Router();

router.use(requireAuth);

router.get("/favorites", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const notes = await NoteModel.find({
      userId: req.user.id,
      isFavorite: true,
      isDeleted: false,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({ notes: notes.map((note) => note.toJSON()) });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/trash", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const notes = await NoteModel.find({
      userId: req.user.id,
      isDeleted: true,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({ notes: notes.map((note) => note.toJSON()) });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/search", async (req: AuthenticatedRequest, res) => {
  try {
    const query = String(req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({ error: "Search query required" });
    }

    await connectDb();
    const notes = await NoteModel.find({
      userId: req.user.id,
      isDeleted: false,
      $or: [
        { title: { $regex: query, $options: "i" } },
        { content: { $regex: query, $options: "i" } },
        { tags: { $in: [new RegExp(query, "i")] } },
      ],
    }).sort({ updatedAt: -1 });

    return res.status(200).json({ notes: notes.map((note) => note.toJSON()) });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const limit = parseInt(String(req.query.limit || "50"), 10);
    const offset = parseInt(String(req.query.offset || "0"), 10);
    const sortBy = String(req.query.sortBy || "updatedAt");
    const sortOrder = String(req.query.sortOrder || "desc") === "asc" ? 1 : -1;

    const notes = await NoteModel.find({
      userId: req.user.id,
      isDeleted: false,
    })
      .sort({ [sortBy]: sortOrder })
      .skip(offset)
      .limit(limit);

    return res.status(200).json({ notes: notes.map((note) => note.toJSON()) });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthenticatedRequest, res) => {
  try {
    const data = createNoteSchema.parse(req.body);
    await connectDb();

    const note = await NoteModel.create({
      userId: req.user.id,
      title: data.title || "Untitled",
      content: data.content || "",
      tags: data.tags || [],
      isFavorite: false,
      isPinned: false,
      isDeleted: false,
    });

    return res.status(201).json({ note: note.toJSON() });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ error: "Invalid input data", details: error });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const note = await NoteModel.findById(req.params.id);
    if (!note || note.isDeleted) {
      return res.status(404).json({ error: "Note not found" });
    }
    if (note.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    return res.status(200).json({ note: note.toJSON() });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    const data = updateNoteSchema.parse(req.body);
    await connectDb();

    const existing = await NoteModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Note not found" });
    }
    if (existing.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const updated = await NoteModel.findByIdAndUpdate(
      req.params.id,
      { ...data, updatedAt: new Date() },
      { new: true }
    );

    return res.status(200).json({ note: updated?.toJSON() });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ error: "Invalid input data", details: error });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/improve", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const existing = await NoteModel.findById(req.params.id);

    if (!existing || existing.isDeleted) {
      return res.status(404).json({ error: "Note not found" });
    }
    if (existing.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    // Editördeki güncel içeriği kullan, yoksa veritabanındakini kullan
    const currentTitle = req.body.title || existing.title;
    const currentContent = req.body.content || existing.content;

    // AI ile notu iyileştir
    const improved = await improveNote(currentTitle, currentContent);

    return res.status(200).json({
      improvedTitle: improved.improvedTitle,
      improvedContent: improved.improvedContent,
    });
  } catch (error: any) {
    console.error("AI Improve Error:", error);
    return res.status(500).json({
      error: "Failed to improve note",
      message: error.message
    });
  }
});

router.delete("/:id", async (req: AuthenticatedRequest, res) => {
  try {
    await connectDb();
    const existing = await NoteModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Note not found" });
    }
    if (existing.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    // If already soft-deleted, permanently delete from database
    if (existing.isDeleted) {
      await NoteModel.findByIdAndDelete(req.params.id);
      return res.status(200).json({ message: "Note permanently deleted" });
    }

    // Otherwise, soft delete (move to trash)
    await NoteModel.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      updatedAt: new Date(),
    });

    return res.status(200).json({ message: "Note moved to trash" });
  } catch {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
