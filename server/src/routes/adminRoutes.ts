import { Router } from "express";
import { listUsers } from "../controllers/adminController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireAdmin } from "../middleware/adminMiddleware";

const router = Router();

router.use(requireAuth, requireAdmin);
router.get("/users", listUsers);

export default router;
