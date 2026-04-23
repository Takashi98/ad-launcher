const brands = [
  {
    id: "northstar-health",
    name: "Northstar Health",
    vertical: "Health & wellness",
    market: "United States",
    adAccountName: "Northstar Health Lead Gen",
    adAccountId: "act_1203984501",
    pageName: "Northstar Health",
    instagramHandle: "@northstarhealth",
    leadForms: ["Consult Request", "Newsletter Signup"],
    primaryObjective: "Lead generation",
    summary:
      "High-volume clinic brand focused on consult requests, evergreen intake flows, and steady prospecting."
  },
  {
    id: "haven-smiles",
    name: "Haven Smiles",
    vertical: "Dental",
    market: "United States",
    adAccountName: "Haven Smiles Main",
    adAccountId: "act_1203984502",
    pageName: "Haven Smiles",
    instagramHandle: "@havensmiles",
    leadForms: ["Smile Makeover", "Implant Interest", "New Patient"],
    primaryObjective: "Appointment bookings",
    summary:
      "Local service brand balancing evergreen appointment campaigns with seasonal offers and retargeting."
  },
  {
    id: "riverstone-legal",
    name: "Riverstone Legal",
    vertical: "Legal services",
    market: "United States",
    adAccountName: "Riverstone Legal Intake",
    adAccountId: "act_1203984503",
    pageName: "Riverstone Legal",
    instagramHandle: "@riverstonelegal",
    leadForms: ["Case Review", "Fast Callback"],
    primaryObjective: "Qualified case intake",
    summary:
      "Demand-generation brand running strict intake campaigns where form quality and brand matching matter."
  },
  {
    id: "luma-aesthetics",
    name: "Luma Aesthetics",
    vertical: "Cosmetic clinic",
    market: "United States",
    adAccountName: "Luma Aesthetics Growth",
    adAccountId: "act_1203984504",
    pageName: "Luma Aesthetics",
    instagramHandle: "@lumaaesthetics",
    leadForms: ["Treatment Planner", "VIP Offer", "Consult Booking"],
    primaryObjective: "Consult bookings",
    summary:
      "Premium aesthetics brand combining lead-gen offers, booking campaigns, and repeat creative testing."
  }
];

function getBrandById(brandId) {
  return brands.find((brand) => brand.id === brandId) ?? null;
}

module.exports = {
  brands,
  getBrandById
};
