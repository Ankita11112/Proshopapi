import crypto from "crypto";
import expressAsyncHandler from "express-async-handler";
import Order from "../models/OrderModel.js";
import Product from "../models/ProductModel.js";

const fail = (status, message) => Object.assign(new Error(message), { status });

// Prices and totals always come from the database, never from the browser.
const priceItems = async (orderItems) => {
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    throw fail(400, "Your cart is empty");
  }
  const products = await Product.find({ _id: { $in: orderItems.map((item) => item._id) } });
  const items = orderItems.map((item) => {
    const product = products.find((p) => String(p._id) === String(item._id));
    const qty = Number(item.qty);
    if (!product) throw fail(400, "A product in your cart is no longer available");
    if (!Number.isInteger(qty) || qty < 1) throw fail(400, "Invalid quantity");
    if (product.countInStock < qty) throw fail(400, `${product.name} does not have enough stock`);
    return { _id: product._id, name: product.name, image: product.image, price: product.price, qty };
  });
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingPrice = itemsPrice > 1000 ? 100 : 10;
  return { items, shippingPrice, totalPrice: itemsPrice + shippingPrice };
};

// Reduces stock once an order is confirmed: COD when it is placed, online orders after payment.
const takeStock = (items) =>
  Product.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { _id: item._id, countInStock: { $gte: item.qty } },
        update: { $inc: { countInStock: -item.qty } },
      },
    }))
  );

// Calls the Razorpay REST API with the account keys from the environment.
const razorpay = async (path, body) => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw fail(503, "Online payment is not available right now");
  }
  const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64");
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw fail(502, data?.error?.description || "Payment gateway error");
  return data;
};

// @route GET /api/orders (admin)
const getOrders = expressAsyncHandler(async (req, res) => {
  res.status(200).send(await Order.find());
});

// @route GET /api/orders/:_id (owner or admin)
const getOrder = expressAsyncHandler(async (req, res) => {
  const order = await Order.findById(req.params._id);
  if (!order) throw fail(404, "Order not found");
  if (!req.user.isAdmin && String(order.user._id) !== String(req.user._id)) {
    throw fail(403, "You can only view your own orders");
  }
  res.status(200).send(order);
});

// @route POST /api/orders (logged-in user)
// Saves the order as unpaid. For online payment it also opens a Razorpay order
// and returns what the browser needs to show Razorpay Checkout.
const createOrder = expressAsyncHandler(async (req, res) => {
  const { user = {}, shippingAddress, paymentMethod } = req.body;
  if (!["cod", "razorpay"].includes(paymentMethod)) throw fail(400, "Unsupported payment method");
  const { items, shippingPrice, totalPrice } = await priceItems(req.body.orderItems);

  let payment;
  if (paymentMethod === "razorpay") {
    payment = await razorpay("/orders", {
      amount: Math.round(totalPrice * 100),
      currency: process.env.CURRENCY || "INR",
      receipt: `order_${Date.now()}`,
    });
  }

  const order = await Order.create({
    user: { ...user, _id: req.user._id },
    orderItems: items,
    shippingAddress,
    paymentMethod,
    isPaid: false,
    paymentResult: payment ? { razorpay_order_id: payment.id } : undefined,
    shippingPrice,
    totalPrice,
  });
  if (paymentMethod === "cod") await takeStock(items);

  res.status(201).send({
    success: true,
    _id: order._id,
    totalPrice,
    razorpay: payment && {
      key: process.env.RAZORPAY_KEY_ID,
      order_id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
    },
  });
});

// @route POST /api/orders/:_id/pay (owner)
// Marks the order as paid only after Razorpay's signature has been verified.
const payOrder = expressAsyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw fail(503, "Online payment is not available right now");
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw fail(400, "Payment details are missing");
  }

  const order = await Order.findById(req.params._id);
  if (!order) throw fail(404, "Order not found");
  if (String(order.user._id) !== String(req.user._id)) throw fail(403, "This is not your order");
  if (order.isPaid) return res.status(200).send({ success: true });
  if (order.paymentResult?.razorpay_order_id !== razorpay_order_id) {
    throw fail(400, "Payment does not belong to this order");
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  const given = String(razorpay_signature);
  const valid =
    expected.length === given.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(given));
  if (!valid) throw fail(400, "Payment verification failed");

  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult.razorpay_payment_id = String(razorpay_payment_id);
  await order.save();
  await takeStock(order.orderItems);
  res.status(200).send({ success: true });
});

// @route PUT /api/orders/:_id (admin)
const updateOrder = expressAsyncHandler(async (req, res) => {
  const result = await Order.findByIdAndUpdate(req.params._id, req.body, { new: true });
  if (!result) throw fail(404, "Order not found");
  res.status(200).send(result);
});

// @route DELETE /api/orders/:_id (admin)
const deleteOrder = expressAsyncHandler(async (req, res) => {
  const result = await Order.deleteOne({ _id: req.params._id });
  if (result.deletedCount !== 1) throw fail(404, "Order not found");
  res.status(200).send(await Order.find());
});

export { getOrders, getOrder, createOrder, payOrder, updateOrder, deleteOrder };
