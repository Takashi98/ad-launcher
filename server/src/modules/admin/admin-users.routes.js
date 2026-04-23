const { Router } = require("express");

const {
  createUser,
  listUsers,
  updateUser
} = require("./admin-users.controller");
const { requireAdmin } = require("../auth/auth.middleware");

const router = Router();

router.use(requireAdmin);
router.post("/users", createUser);
router.get("/users", listUsers);
router.patch("/users/:id", updateUser);

module.exports = router;
