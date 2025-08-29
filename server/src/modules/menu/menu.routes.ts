import { Router } from "express";
import { listHomeMenu, listMenu, getMenuItem, createItem } from "./menu.controller";

const router = Router();

router.get("/home", listHomeMenu); // first 20 items
router.get("/", listMenu);         // paginated menu
router.get("/:id", getMenuItem);   // single item
router.post("/", createItem);      // create menu item (admin)

export default router;
