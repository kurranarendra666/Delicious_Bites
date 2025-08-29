import { Request, Response } from "express";
import { User } from "../modules/users/user.model";
import { Order } from "../modules/order/order";

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userPayload = (req as any).user as { id: string; role?: string };
    if (!userPayload?.id) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userPayload.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const orders = await Order.find({ userId: userPayload.id }).sort({ createdAt: -1 });

    return res.json({ user, orders });
  } catch (err: any) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userPayload = (req as any).user as { id: string };
    if (!userPayload?.id) return res.status(401).json({ message: "Unauthorized" });

    const updates: any = {
      name: req.body.name,
      email: req.body.email,
    };

    if (req.file) {
      updates.profilePic = `/profile-pics/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(userPayload.id, updates, { new: true }).select("-password");

    return res.json(updatedUser);
  } catch (err: any) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
};
//default export upload
// You need to import or define 'upload' before exporting it. For example, if using multer:
import multer from "multer";
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

export default upload;
