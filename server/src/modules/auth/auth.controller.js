const authService = require("./auth.service");

async function login(req, res) {
  res.status(200).json({
    ok: true,
    data: await authService.login(req.body)
  });
}

async function getCurrentSession(req, res) {
  res.status(200).json({
    ok: true,
    data: await authService.getCurrentSession(req.headers.authorization)
  });
}

async function logout(req, res) {
  res.status(200).json({
    ok: true,
    data: await authService.logout(req.headers.authorization)
  });
}

module.exports = {
  getCurrentSession,
  login,
  logout
};
