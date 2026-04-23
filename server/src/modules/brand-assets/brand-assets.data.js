function byName(left, right) {
  return left.name.localeCompare(right.name);
}

const facebookPages = [
  {
    id: "ns-main-page",
    brandId: "northstar-health",
    name: "Northstar Health",
    status: "active",
    helperText:
      "Primary Page approved for evergreen consult and quiz campaigns."
  },
  {
    id: "ns-community-page",
    brandId: "northstar-health",
    name: "Northstar Health Community",
    status: "backup",
    helperText:
      "Secondary Page reserved for community-led education and light testing."
  },
  {
    id: "haven-main-page",
    brandId: "haven-smiles",
    name: "Haven Smiles",
    status: "active",
    helperText: "Primary clinic Page for makeover and implant consult demand."
  },
  {
    id: "haven-cosmetic-page",
    brandId: "haven-smiles",
    name: "Haven Smiles Cosmetic",
    status: "backup",
    helperText:
      "Backup Page for cosmetic treatment messaging and offer testing."
  },
  {
    id: "riverstone-main-page",
    brandId: "riverstone-legal",
    name: "Riverstone Legal",
    status: "active",
    helperText: "Primary legal intake Page approved for case review campaigns."
  },
  {
    id: "riverstone-response-page",
    brandId: "riverstone-legal",
    name: "Riverstone Rapid Response",
    status: "backup",
    helperText:
      "Secondary response Page used for callback-focused legal follow-up."
  },
  {
    id: "luma-main-page",
    brandId: "luma-aesthetics",
    name: "Luma Aesthetics",
    status: "active",
    helperText:
      "Primary Page approved for VIP offer and consult booking campaigns."
  },
  {
    id: "luma-vip-page",
    brandId: "luma-aesthetics",
    name: "Luma VIP Clinic",
    status: "backup",
    helperText:
      "Secondary Page reserved for premium offer positioning and seasonal pushes."
  }
];

const instagramAccounts = [
  {
    id: "ns-main-ig",
    brandId: "northstar-health",
    name: "Northstar Health",
    username: "northstarhealth",
    status: "active",
    helperText:
      "Primary Instagram account with the current educational creative library."
  },
  {
    id: "ns-results-ig",
    brandId: "northstar-health",
    name: "Northstar Health Results",
    username: "northstarhealthresults",
    status: "backup",
    helperText:
      "Secondary account used for treatment stories and testimonial-heavy ads."
  },
  {
    id: "haven-main-ig",
    brandId: "haven-smiles",
    name: "Haven Smiles",
    username: "havensmiles",
    status: "active",
    helperText:
      "Primary Instagram identity for clinic prospecting and retargeting."
  },
  {
    id: "haven-smileclub-ig",
    brandId: "haven-smiles",
    name: "Haven Smile Club",
    username: "havensmileclub",
    status: "backup",
    helperText:
      "Secondary account for smile makeover creative variations and social proof."
  },
  {
    id: "riverstone-main-ig",
    brandId: "riverstone-legal",
    name: "Riverstone Legal",
    username: "riverstonelegal",
    status: "active",
    helperText:
      "Primary legal brand account for case review and intake campaigns."
  },
  {
    id: "riverstone-answers-ig",
    brandId: "riverstone-legal",
    name: "Riverstone Answers",
    username: "riverstoneanswers",
    status: "backup",
    helperText:
      "Secondary account used for FAQ-style legal education and warm follow-up."
  },
  {
    id: "luma-main-ig",
    brandId: "luma-aesthetics",
    name: "Luma Aesthetics",
    username: "lumaaesthetics",
    status: "active",
    helperText:
      "Primary aesthetic brand account for consult and VIP offer campaigns."
  },
  {
    id: "luma-skin-ig",
    brandId: "luma-aesthetics",
    name: "Luma Skin Club",
    username: "lumaskinclub",
    status: "backup",
    helperText:
      "Secondary account used for skincare-focused variants and retargeting assets."
  }
];

const leadForms = [
  {
    id: "ns-consult-request-form",
    brandId: "northstar-health",
    name: "Consult Request",
    status: "active",
    helperText:
      "Primary form mapped to the clinic intake workflow with consult-ready questions."
  },
  {
    id: "ns-newsletter-form",
    brandId: "northstar-health",
    name: "Newsletter Signup",
    status: "backup",
    helperText:
      "Secondary nurture form reserved for lower-intent list growth campaigns."
  },
  {
    id: "haven-smile-makeover-form",
    brandId: "haven-smiles",
    name: "Smile Makeover",
    status: "active",
    helperText:
      "Primary consult form for premium treatment and makeover appointment demand."
  },
  {
    id: "haven-implant-form",
    brandId: "haven-smiles",
    name: "Implant Interest",
    status: "active",
    helperText:
      "Procedure-specific form for implant consult campaigns and follow-up."
  },
  {
    id: "riverstone-case-review-form",
    brandId: "riverstone-legal",
    name: "Case Review",
    status: "active",
    helperText:
      "Primary intake form for personal injury and workers compensation leads."
  },
  {
    id: "riverstone-fast-callback-form",
    brandId: "riverstone-legal",
    name: "Fast Callback",
    status: "backup",
    helperText:
      "Secondary form for callback-first response workflows and warm audiences."
  },
  {
    id: "luma-treatment-planner-form",
    brandId: "luma-aesthetics",
    name: "Treatment Planner",
    status: "active",
    helperText:
      "Primary qualification form for treatment-fit and planner-based lead routing."
  },
  {
    id: "luma-vip-offer-form",
    brandId: "luma-aesthetics",
    name: "VIP Offer",
    status: "active",
    helperText:
      "Offer-focused lead form for premium consultation and VIP promotions."
  }
];

function getFacebookPagesForBrand(brandId) {
  return facebookPages.filter((page) => page.brandId === brandId).sort(byName);
}

function getInstagramAccountsForBrand(brandId) {
  return instagramAccounts
    .filter((account) => account.brandId === brandId)
    .sort(byName);
}

function getLeadFormsForBrand(brandId) {
  return leadForms.filter((leadForm) => leadForm.brandId === brandId).sort(byName);
}

function getFacebookPageById(pageId) {
  return facebookPages.find((page) => page.id === pageId) ?? null;
}

function getInstagramAccountById(accountId) {
  return instagramAccounts.find((account) => account.id === accountId) ?? null;
}

function getLeadFormById(leadFormId) {
  return leadForms.find((leadForm) => leadForm.id === leadFormId) ?? null;
}

module.exports = {
  getFacebookPagesForBrand,
  getInstagramAccountsForBrand,
  getLeadFormsForBrand,
  getFacebookPageById,
  getInstagramAccountById,
  getLeadFormById
};
