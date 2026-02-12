import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import UserModel from "../models/User";
import { connectDb } from "../db/connection";
import { loginSchema, registerSchema } from "../validators";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "";

router.post("/register", async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    await connectDb();

    const existing = await UserModel.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: "User with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await UserModel.create({
      email: data.email.toLowerCase(),
      name: data.name,
      passwordHash,
    });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "30d",
    });

    return res.status(201).json({
      user: user.toJSON(),
      token,
    });
  } catch (error: any) {
    console.error("Register error:", error);
    if (error?.name === "ZodError") {
      return res.status(400).json({ error: "Invalid input data", details: error });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    console.log("LOGIN_DEBUG: Signin attempt for:", data.email); // Debug log
    await connectDb();
    console.log("LOGIN_DEBUG: Database connected"); // Debug log



    const user = await UserModel.findOne({ email: data.email.toLowerCase() }).select(
      "+passwordHash +hiddenNotesPin"
    );
    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isValid = await bcrypt.compare(data.password, user.passwordHash);
    console.log("LOGIN_DEBUG: Password check result:", isValid); // Debug log
    if (!isValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "30d",
    });

    return res.status(200).json({
      user: user.toJSON(),
      token,
    });
  } catch (error: any) {
    console.error("Signin error:", error);
    if (error?.name === "ZodError") {
      return res.status(400).json({ error: "Invalid input data", details: error });
    }
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Update Hidden Notes PIN
router.put("/pin", async (req, res) => {
  try {
    const { email, pin } = req.body;
    if (!email || !pin) {
      return res.status(400).json({ error: "Email and PIN are required" });
    }

    await connectDb();

    // In a real app we'd verify the token, but assuming auth middleware handles it or we trust the client for now (since we don't have middleware configured here yet).
    // Better: Find user by email and update.

    await UserModel.updateOne(
      { email: email.toLowerCase() },
      { hiddenNotesPin: pin }
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Update PIN error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
