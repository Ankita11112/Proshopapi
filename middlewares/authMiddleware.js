import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/UserModel.js";
import expressAsyncHandler from "express-async-handler";
dotenv.config();

const fail = (status, message) => Object.assign(new Error(message), { status });

// Reads the Bearer token and loads the user. Responds 401 when it is missing or invalid.
const loadUser = async (req) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw fail(401, "Not authorized, please log in");
  let id;
  try {
    ({ id } = jwt.verify(token, process.env.SECRET_KEY));
  } catch (error) {
    throw fail(401, "Not authorized, your session is invalid or has expired");
  }
  const user = await User.findById(id).select("-password");
  if (!user) throw fail(401, "Not authorized, user not found");
  return user;
};

const userAuth = expressAsyncHandler(async (req, res, next) => {
  req.user = await loadUser(req);
  next();
});

const adminAuth = expressAsyncHandler(async (req, res, next) => {
  const user = await loadUser(req);
  if (!user.isAdmin) throw fail(403, "Admin access required");
  req.user = user;
  next();
});

// Use after userAuth: only the owner of the :user resource (or an admin) may continue.
const ownerOnly = (req, res, next) => {
  if (req.user.isAdmin || String(req.user._id) === req.params.user) return next();
  next(fail(403, "You can only access your own cart"));
};

export { userAuth, adminAuth, ownerOnly };
