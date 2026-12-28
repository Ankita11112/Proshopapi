import { Router } from "express";
import {
  addCartItem,
  clearCart,
  createUserCart,
  deleteCartItem,
  getUserCart,
  updateQty,
} from "../controllers/cartController.js";
import { ownerOnly, userAuth } from "../middlewares/authMiddleware.js";

const routes = Router();

// Every cart route needs a logged-in user, and users can only touch their own cart.
routes.get("/:user", userAuth, ownerOnly, getUserCart);
routes.post("/:user", userAuth, ownerOnly, createUserCart);
routes.put("/:user", userAuth, ownerOnly, addCartItem);
routes.put("/qty/:user", userAuth, ownerOnly, updateQty);
routes.put("/clear/:user", userAuth, ownerOnly, clearCart);
routes.delete("/:user/:_id", userAuth, ownerOnly, deleteCartItem);

export default routes;
