const User = require('../models/user');
const asyncHandler = require('../middlewares/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

module.exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
console.log("BODY:", req.body);

const user = await User.findOne({ email }).populate("role");

console.log("USER:", user);

console.log("DB NAME:", User.db.name);
if (user) {
  const isMatch = await user.matchPassword(password);
  console.log("PASSWORD MATCH:", isMatch);
}
  if (!email || !password) {
    return next(new ErrorResponse(400, 'Email and password required'));
  }

  // ✅ POPULATE ROLE HERE (CRITICAL)

  if (!user) {
    return next(new ErrorResponse(401, 'Invalid email or password'));
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    return next(new ErrorResponse(401, 'Invalid email or password'));
  }

  // ✅ NOW roleId & roleName EXIST
  const token = user.generateAuthToken();

  const userData = { ...user._doc };
  delete userData.password;

  res.status(200).json({
    success: true,
    token,
    user: userData,
  });
});
