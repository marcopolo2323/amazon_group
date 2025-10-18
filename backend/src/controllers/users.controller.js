const createError = require('http-errors');
const { comparePassword, signToken, hashPassword } = require('../utils/auth');
const { createUser, listUsers, updateUser } = require('../services/users.service');
const User = require('../models/User');
const { verifyGoogleIdToken } = require('../utils/google');
const { sendEmail } = require('../utils/email');

async function register(req, res, next) {
  try {
    const { role, name, email, phone, password, googleId } = req.body;
    const user = await createUser({ role, name, email, phone, password, googleId });
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) throw createError(401, 'Invalid credentials');
    const ok = await comparePassword(password, user.password);
    if (!ok) throw createError(401, 'Invalid credentials');
    const token = signToken({ userId: user.id, role: user.role });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const users = await listUsers();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

// exports moved to bottom

async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) throw createError(404, 'User not found');
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function updateMe(req, res, next) {
  try {
    const user = await updateUser(req.user.userId, req.body);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

// exports moved to bottom

// Google OAuth (Sign-in / Sign-up implícito)
async function googleLogin(req, res, next) {
  try {
    const { idToken } = req.body;
    const payload = await verifyGoogleIdToken(idToken);
    if (!payload || !payload.email) throw createError(401, 'Invalid Google token');
    const { email, name, picture, sub } = payload;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ role: 'client', name: name || email.split('@')[0], email, avatar: picture, googleId: sub });
    } else if (!user.googleId) {
      user.googleId = sub;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    }
    const token = signToken({ userId: user.id, role: user.role });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// Forgot password -> envía código
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ ok: true }); // no filtra si existe o no
    const code = String(Math.floor(100000 + Math.random() * 900000)); // 6 dígitos
    const exp = new Date(Date.now() + 15 * 60 * 1000);
    user.resetCode = code;
    user.resetCodeExp = exp;
    await user.save();

    const sent = await sendEmail({
      to: email,
      subject: 'Código de recuperación',
      text: `Tu código para restablecer contraseña es: ${code}. Expira en 15 minutos.`,
    });
    res.json({ ok: true, delivered: sent });
  } catch (err) {
    next(err);
  }
}

// Reset password usando código
async function resetPassword(req, res, next) {
  try {
    const { email, code, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.resetCode || !user.resetCodeExp) throw createError(400, 'Código inválido');
    if (user.resetCode !== code) throw createError(400, 'Código inválido');
    if (new Date() > user.resetCodeExp) throw createError(400, 'Código expirado');

    user.password = await hashPassword(password);
    user.resetCode = undefined;
    user.resetCodeExp = undefined;
    await user.save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, list, me, updateMe, googleLogin, forgotPassword, resetPassword };


