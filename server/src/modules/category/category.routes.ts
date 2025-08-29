import { Router } from "express";
import { createCategory, getCategories } from "./category.controller";

const router = Router();

// Add category
router.post("/", createCategory);

// Get all categories
router.get("/", getCategories);

export default router;
