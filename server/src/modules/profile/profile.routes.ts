import { Router } from "express";
import { getProfile, updateProfile } from "./profile.controller";
import { auth } from "../../middleware/auth";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = Router();

// Profile picture storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "../../../public/profile-pics");

    // ensure directory exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.get("/", auth(), getProfile);

// Update profile (with optional profilePic file)
router.put("/", auth(), upload.single("profilePic"), updateProfile);

export default router;
