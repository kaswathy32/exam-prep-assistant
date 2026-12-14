import { Router } from "express";
import multer from "multer";
import { uploadDocument, listDocuments, removeDocument } from "../controllers/documentController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { httpError } from "../utils/httpError.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = /\.(pdf|txt)$/i.test(file.originalname);
    cb(ok ? null : httpError(400, "Only PDF or TXT files are allowed."), ok);
  },
});

const router = Router();

router.post("/documents", requireAuth, requireRole("teacher"), upload.single("file"), uploadDocument);
router.get("/documents", requireAuth, requireRole("teacher"), listDocuments);
router.delete("/documents/:id", requireAuth, requireRole("teacher"), removeDocument);

export default router;