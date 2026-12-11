import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../models/User.js';
import { getMemoryStore, isMongoConnected } from '../services/campusStore.js';

function signToken(user) {
  return jwt.sign(
    {
      userId: String(user._id || user.id),
      email: user.email,
      name: user.name,
      role: user.role
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

function sanitizeUser(user) {
  return {
    id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    favorites: Array.isArray(user.favorites) ? user.favorites : []
  };
}

export async function register(req, res, next) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedRole = req.body?.role === 'admin' ? 'admin' : 'student';
    const adminKey = typeof req.body?.adminKey === 'string' ? req.body.adminKey.trim() : '';

    if (!name || !email || password.length < 6) {
      return next(
        new AppError(
          400,
          'INVALID_INPUT',
          'Name, valid email, and password (min 6 characters) are required.'
        )
      );
    }

    if (requestedRole === 'admin' && adminKey !== env.adminSetupKey) {
      return next(new AppError(403, 'INVALID_ADMIN_KEY', 'Invalid admin setup key.'));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    if (isMongoConnected()) {
      const existing = await User.findOne({ email }).lean();
      if (existing) {
        return next(new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.'));
      }
      const created = await User.create({
        name,
        email,
        passwordHash,
        role: requestedRole,
        favorites: []
      });
      return res.status(201).json({ token: signToken(created), user: sanitizeUser(created) });
    }

    const store = getMemoryStore();
    if (store.users.some((u) => u.email === email)) {
      return next(new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.'));
    }
    const created = {
      id: `user-${store.users.length + 1}`,
      name,
      email,
      passwordHash,
      role: requestedRole,
      favorites: []
    };
    store.users.push(created);
    return res.status(201).json({ token: signToken(created), user: sanitizeUser(created) });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return next(new AppError(400, 'INVALID_INPUT', 'Email and password are required.'));
    }

    let user = null;
    if (isMongoConnected()) {
      user = await User.findOne({ email }).lean();
    } else {
      user = getMemoryStore().users.find((u) => u.email === email) || null;
    }

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return next(new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.'));
    }

    return res.json({ token: signToken(user), user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const email = req.user?.email;
    const user = isMongoConnected()
      ? await User.findOne({ email }).lean()
      : getMemoryStore().users.find((u) => u.email === email) || null;

    if (!user) {
      return next(new AppError(404, 'USER_NOT_FOUND', 'User account not found.'));
    }

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function toggleFavorite(req, res, next) {
  try {
    const locationId =
      typeof req.body?.locationId === 'string' ? req.body.locationId.trim() : '';
    if (!locationId) {
      return next(new AppError(400, 'INVALID_INPUT', 'locationId is required.'));
    }

    const email = req.user?.email;
    if (isMongoConnected()) {
      const user = await User.findOne({ email });
      if (!user) return next(new AppError(404, 'USER_NOT_FOUND', 'User account not found.'));
      const exists = user.favorites.includes(locationId);
      user.favorites = exists
        ? user.favorites.filter((id) => id !== locationId)
        : [...user.favorites, locationId];
      await user.save();
      return res.json({ favorites: user.favorites });
    }

    const user = getMemoryStore().users.find((u) => u.email === email);
    if (!user) return next(new AppError(404, 'USER_NOT_FOUND', 'User account not found.'));
    const exists = user.favorites.includes(locationId);
    user.favorites = exists
      ? user.favorites.filter((id) => id !== locationId)
      : [...user.favorites, locationId];
    return res.json({ favorites: user.favorites });
  } catch (err) {
    next(err);
  }
}
