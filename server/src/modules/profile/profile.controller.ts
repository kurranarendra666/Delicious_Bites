import { Request, Response } from "express";
import { User } from "../users/user.model";
import { Order } from "../order/order";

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
      username: req.body.name, // match frontend 'username'
      email: req.body.email,
    };

    if (req.file) {
      updates.profilePic = `/profile-pics/${req.file.filename}`;
    }

    const updatedUser = await User.findByIdAndUpdate(userPayload.id, updates, { new: true }).select("-password");

    // Fetch orders as well to match getProfile response
    const orders = await Order.find({ userId: userPayload.id }).sort({ createdAt: -1 });

    return res.json({ user: updatedUser, orders });
  } catch (err: any) {
    return res.status(500).json({ message: err.message || "Server error" });
  }
};
