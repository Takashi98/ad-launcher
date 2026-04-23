const adminUsersService = require("./admin-users.service");

async function createUser(req, res, next) {
  try {
    const response = await adminUsersService.createUser(req.body, req.auth.user);

    res.status(201).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const response = await adminUsersService.listUsers(req.auth.user);

    res.status(200).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const response = await adminUsersService.updateUser(
      req.params.id,
      req.body,
      req.auth.user
    );

    res.status(200).json({
      ok: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createUser,
  listUsers,
  updateUser
};
