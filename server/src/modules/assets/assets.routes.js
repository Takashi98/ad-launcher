const { Router } = require("express");
const multer = require("multer");

const AppError = require("../../utils/app-error");
const { deleteUploadedAsset, uploadAssets } = require("./assets.controller");

const MAX_UPLOAD_FILE_COUNT = 10;
const MAX_UPLOAD_FILE_SIZE_BYTES = 12 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: MAX_UPLOAD_FILE_COUNT,
    fileSize: MAX_UPLOAD_FILE_SIZE_BYTES
  },
  fileFilter(req, file, callback) {
    if (!file?.mimetype?.startsWith("image/")) {
      callback(
        new AppError(400, "Only image uploads are supported.", {
          code: "ASSET_UPLOAD_INVALID_TYPE",
          details: {
            fields: [
              {
                field: "files",
                message: "Upload image files only."
              }
            ]
          }
        })
      );
      return;
    }

    callback(null, true);
  }
});

const router = Router();

router.post("/upload", upload.array("files", MAX_UPLOAD_FILE_COUNT), uploadAssets);
router.delete("/:assetId", deleteUploadedAsset);

module.exports = router;
