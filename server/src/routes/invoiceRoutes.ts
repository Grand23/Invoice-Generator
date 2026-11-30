/** Maps invoice endpoints and protects account-specific operations with JWT auth. */
import { Router } from "express";
import {
  createInvoice,
  deleteInvoice,
  exportInvoiceHtml,
  getInvoice,
  listInvoices,
  updateInvoice,
} from "../controllers/invoiceController";
import { requireAuth } from "../middleware/authMiddleware";
import { validateBody } from "../middleware/validateBody";
import { invoiceSchema } from "../validation/schemas";

const router = Router();

router.use(requireAuth);
router.post("/export-html", validateBody(invoiceSchema), exportInvoiceHtml);
router.get("/", listInvoices);
router.get("/:id", getInvoice);
router.post("/", validateBody(invoiceSchema), createInvoice);
router.put("/:id", validateBody(invoiceSchema), updateInvoice);
router.delete("/:id", deleteInvoice);

export default router;
