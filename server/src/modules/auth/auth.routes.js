const { Router } = require("express");

const {
  getCurrentSession,
  login,
  logout
} = require("./auth.controller");
const { requireAuth } = require("./auth.middleware");

const router = Router();

router.post("/login", login);
router.get("/me", requireAuth, getCurrentSession);
router.post("/logout", requireAuth, logout);

module.exports = router;
