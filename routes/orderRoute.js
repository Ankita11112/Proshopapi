import { Router } from "express";
import {
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  payOrder,
  updateOrder,
} from "../controllers/orderController.js";
import { adminAuth, userAuth } from "../middlewares/authMiddleware.js";

const routes = Router();

routes.get("/", adminAuth, getOrders);
routes.post("/", userAuth, createOrder);
routes.post("/:_id/pay", userAuth, payOrder);
routes.get("/:_id", userAuth, getOrder);
routes.put("/:_id", adminAuth, updateOrder);
routes.delete("/:_id", adminAuth, deleteOrder);

export default routes;
