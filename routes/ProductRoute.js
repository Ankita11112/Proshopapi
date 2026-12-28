import { Router } from "express";
import {
  createProduct,
  createReview,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
} from "../controllers/ProductController.js";
import { adminAuth, userAuth } from "../middlewares/authMiddleware.js";

const routes = Router();

routes.route("/").get(getProducts);
routes.post("/", adminAuth, createProduct);
routes.post("/reviews/:_id", userAuth, createReview);
routes.route("/:_id").get(getProduct);
routes.put("/:_id", adminAuth, updateProduct);
routes.delete("/:_id", adminAuth, deleteProduct);

export default routes;
