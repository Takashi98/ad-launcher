const mongoose = require("mongoose");

const validationFieldSchema = new mongoose.Schema(
  {
    field: {
      type: String,
      default: null
    },
    message: {
      type: String,
      default: null
    }
  },
  {
    _id: false
  }
);

const creativeSummarySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      default: null
    },
    name: {
      type: String,
      default: null
    },
    provider: {
      type: String,
      default: null
    },
    format: {
      type: String,
      default: null
    },
    width: {
      type: Number,
      default: null
    },
    height: {
      type: Number,
      default: null
    },
    bytes: {
      type: Number,
      default: null
    }
  },
  {
    _id: false
  }
);

const launchResultSchema = new mongoose.Schema(
  {
    adSetId: {
      type: String,
      default: null
    },
    adSetName: {
      type: String,
      default: null
    },
    adCreativeId: {
      type: String,
      default: null
    },
    adId: {
      type: String,
      default: null
    },
    adName: {
      type: String,
      default: null
    },
    status: {
      type: String,
      default: null
    }
  },
  {
    _id: false
  }
);

const launchHistorySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["dry_run", "single_launch", "bulk_launch"],
      required: true
    },
    mode: {
      type: String,
      enum: ["single", "bulk"],
      default: null
    },
    status: {
      type: String,
      enum: ["success", "failed", "blocked"],
      required: true
    },
    user: {
      email: {
        type: String,
        default: null
      },
      name: {
        type: String,
        default: null
      },
      role: {
        type: String,
        default: null
      }
    },
    brandId: {
      type: String,
      default: null
    },
    brandName: {
      type: String,
      default: null
    },
    campaignId: {
      type: String,
      default: null
    },
    campaignName: {
      type: String,
      default: null
    },
    adSetIds: {
      type: [String],
      default: []
    },
    adName: {
      type: String,
      default: null
    },
    identity: {
      facebookPageId: {
        type: String,
        default: null
      },
      instagramAccountId: {
        type: String,
        default: null
      },
      leadFormId: {
        type: String,
        default: null
      }
    },
    creatives: {
      type: [creativeSummarySchema],
      default: []
    },
    results: {
      type: [launchResultSchema],
      default: []
    },
    launchWriteEnabled: {
      type: Boolean,
      default: false
    },
    meta: {
      adCreativeId: {
        type: String,
        default: null
      },
      adId: {
        type: String,
        default: null
      }
    },
    error: {
      code: {
        type: String,
        default: null
      },
      message: {
        type: String,
        default: null
      },
      step: {
        type: String,
        default: null
      },
      fields: {
        type: [validationFieldSchema],
        default: undefined
      }
    },
    message: {
      type: String,
      default: null
    },
    summary: {
      adSetCount: {
        type: Number,
        default: null
      },
      creativeCount: {
        type: Number,
        default: null
      },
      resultCount: {
        type: Number,
        default: null
      }
    }
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false
    },
    versionKey: false
  }
);

launchHistorySchema.index({ createdAt: -1 });
launchHistorySchema.index({ brandId: 1, createdAt: -1 });
launchHistorySchema.index({ type: 1, createdAt: -1 });
launchHistorySchema.index({ status: 1, createdAt: -1 });

module.exports =
  mongoose.models.LaunchHistory ||
  mongoose.model("LaunchHistory", launchHistorySchema);
