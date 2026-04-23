const { v2: cloudinary } = require("cloudinary");

const config = require("../../config/env");
const AppError = require("../../utils/app-error");

const CLOUDINARY_UPLOAD_FOLDER = "dfy-meta-ads-launcher/creatives";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function formatLabelFromDimensions(width, height) {
  if (!width || !height) {
    return "Image";
  }

  const ratio = width / height;

  if (Math.abs(ratio - 1) <= 0.08) {
    return "Square (1:1)";
  }

  if (Math.abs(ratio - 0.8) <= 0.08) {
    return "Portrait (4:5)";
  }

  if (ratio > 1.05) {
    return "Landscape";
  }

  return "Portrait";
}

function buildNormalizedAsset(uploadResult, originalFile) {
  return {
    id: uploadResult.asset_id,
    name: originalFile.originalname || uploadResult.original_filename || "image",
    url: uploadResult.url || uploadResult.secure_url || "",
    secureUrl: uploadResult.secure_url || uploadResult.url || "",
    formatLabel: formatLabelFromDimensions(uploadResult.width, uploadResult.height),
    width: uploadResult.width || null,
    height: uploadResult.height || null,
    bytes: uploadResult.bytes || 0,
    provider: "cloudinary",
    createdAt: uploadResult.created_at || null,
    providerRef: uploadResult.public_id || null
  };
}

function getMissingCloudinaryConfig() {
  const missingValues = [];

  if (!isNonEmptyString(config.cloudinaryCloudName)) {
    missingValues.push("CLOUDINARY_CLOUD_NAME");
  }

  if (!isNonEmptyString(config.cloudinaryApiKey)) {
    missingValues.push("CLOUDINARY_API_KEY");
  }

  if (!isNonEmptyString(config.cloudinaryApiSecret)) {
    missingValues.push("CLOUDINARY_API_SECRET");
  }

  return missingValues;
}

function getCloudinaryClient() {
  const missingValues = getMissingCloudinaryConfig();

  if (missingValues.length > 0) {
    throw new AppError(503, "Cloudinary upload config is missing.", {
      code: "ASSET_PROVIDER_CONFIG_MISSING",
      details: {
        missing: missingValues
      }
    });
  }

  cloudinary.config({
    cloud_name: config.cloudinaryCloudName,
    api_key: config.cloudinaryApiKey,
    api_secret: config.cloudinaryApiSecret
  });

  return cloudinary;
}

function buildProviderUploadError(error, originalFile) {
  const fileName = originalFile?.originalname || "image";
  const providerStatus = Number.isInteger(error?.http_code)
    ? error.http_code
    : null;
  const code =
    providerStatus === 401
      ? "ASSET_PROVIDER_AUTH_ERROR"
      : providerStatus === 403
        ? "ASSET_PROVIDER_PERMISSION_ERROR"
        : "ASSET_UPLOAD_FAILED";
  const message =
    providerStatus === 401
      ? "Cloudinary rejected the upload credentials."
      : providerStatus === 403
        ? "Cloudinary denied the upload request."
        : `Cloudinary could not upload ${fileName}.`;

  return new AppError(502, message, {
    code,
    details: {
      fileName,
      provider: "cloudinary",
      providerStatus
    }
  });
}

function buildProviderDeleteError(error, assetId) {
  const providerStatus = Number.isInteger(error?.http_code)
    ? error.http_code
    : null;
  const code =
    providerStatus === 401
      ? "ASSET_PROVIDER_AUTH_ERROR"
      : providerStatus === 403
        ? "ASSET_PROVIDER_PERMISSION_ERROR"
        : "ASSET_DELETE_FAILED";
  const message =
    providerStatus === 401
      ? "Cloudinary rejected the delete credentials."
      : providerStatus === 403
        ? "Cloudinary denied the delete request."
        : `Cloudinary could not delete asset ${assetId}.`;

  return new AppError(502, message, {
    code,
    details: {
      assetId,
      provider: "cloudinary",
      providerStatus
    }
  });
}

function normalizeAssetFailure(error, fallbackName) {
  const resolvedName = fallbackName || "image";

  return {
    name: resolvedName,
    code: error?.code || "ASSET_UPLOAD_FAILED",
    message: error?.message || `Cloudinary could not upload ${resolvedName}.`
  };
}

function uploadSingleImage(client, file) {
  return new Promise((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream(
      {
        folder: CLOUDINARY_UPLOAD_FOLDER,
        resource_type: "image",
        overwrite: false,
        use_filename: true,
        unique_filename: true,
        tags: ["dfy-meta-ads-launcher", "launcher-creative"]
      },
      (error, result) => {
        if (error || !result) {
          reject(buildProviderUploadError(error, file));
          return;
        }

        resolve(buildNormalizedAsset(result, file));
      }
    );

    uploadStream.end(file.buffer);
  });
}

async function uploadCreativeAssets(files) {
  const normalizedFiles = Array.isArray(files) ? files : [];

  if (normalizedFiles.length === 0) {
    throw new AppError(400, "Add one or more image files to upload.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "files",
            message: "Add one or more image files."
          }
        ]
      }
    });
  }

  const client = getCloudinaryClient();
  const settledUploads = await Promise.allSettled(
    normalizedFiles.map((file) => uploadSingleImage(client, file))
  );
  const items = [];
  const errors = [];

  settledUploads.forEach((result, index) => {
    if (result.status === "fulfilled") {
      items.push(result.value);
      return;
    }

    errors.push(
      normalizeAssetFailure(result.reason, normalizedFiles[index]?.originalname)
    );
  });

  if (items.length === 0) {
    throw new AppError(
      502,
      errors[0]?.message || "Cloudinary could not upload the selected images.",
      {
        code: errors[0]?.code || "ASSET_UPLOAD_FAILED",
        details: {
          files: errors
        }
      }
    );
  }

  return {
    items,
    meta: {
      count: items.length,
      uploadedCount: items.length,
      failedCount: errors.length,
      provider: "cloudinary"
    },
    errors
  };
}

async function deleteCreativeAsset(assetId) {
  const normalizedAssetId = String(assetId || "").trim();

  if (!normalizedAssetId) {
    throw new AppError(400, "assetId is required.", {
      code: "VALIDATION_ERROR",
      details: {
        fields: [
          {
            field: "assetId",
            message: "Provide the uploaded asset id."
          }
        ]
      }
    });
  }

  const client = getCloudinaryClient();

  try {
    const result = await client.api.delete_resources_by_asset_ids(
      [normalizedAssetId],
      {
        invalidate: true
      }
    );
    const deleteStatus = result?.deleted?.[normalizedAssetId] || "unknown";

    return {
      id: normalizedAssetId,
      deleted: deleteStatus === "deleted",
      provider: "cloudinary",
      status: deleteStatus
    };
  } catch (error) {
    throw buildProviderDeleteError(error, normalizedAssetId);
  }
}

module.exports = {
  uploadCreativeAssets,
  deleteCreativeAsset
};
