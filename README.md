# ProShop API

> REST API for the ProShop e-commerce store.

![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white&style=for-the-badge) ![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white&style=for-the-badge) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white&style=for-the-badge) ![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white&style=for-the-badge)

## Overview

The backend for [ProShop](https://github.com/Ankita11112/Proshop). It exposes endpoints for products and reviews, per-user carts, orders and user accounts, with JWT-protected admin routes.

## Features

- Products: list, detail, create, update, delete and reviews
- Cart: per-user cart with add, update quantity, remove and clear
- Orders: create, list, update and delete
- Users: register, login, update profile and admin user management
- User and admin auth middleware with JSON Web Tokens
- Central not-found and error handlers

## Tech stack

| Layer | Tools |
| --- | --- |
| Runtime | Node.js, Express |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcrypt |

## Getting started

```bash
git clone https://github.com/Ankita11112/Proshopapi.git
cd Proshopapi
npm install
```

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
SECRET_KEY=your_jwt_secret
CLIENT_ORIGIN=https://your-frontend-domain
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

```bash
npm run dev   # development with auto-reload
npm start     # production
```

The API runs at `http://localhost:5000`.

## API reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/products` | List products |
| `GET` | `/api/products/:_id` | Get one product |
| `POST` | `/api/products` | Create a product (admin) |
| `PUT` | `/api/products/:_id` | Update a product (admin) |
| `DELETE` | `/api/products/:_id` | Delete a product (admin) |
| `POST` | `/api/products/reviews/:_id` | Add a review (login required) |
| `POST` | `/api/user/register` | Register |
| `POST` | `/api/user/login` | Log in |
| `PUT` | `/api/user` | Update own profile |
| `GET` | `/api/user` | List users (admin) |
| `GET` | `/api/cart/:user` | Get your cart (login required for all cart routes) |
| `PUT` | `/api/cart/:user` | Add an item to the cart |
| `PUT` | `/api/cart/qty/:user` | Update item quantity |
| `DELETE` | `/api/cart/:user/:_id` | Remove an item |
| `GET` | `/api/orders` | List orders (admin) |
| `GET` | `/api/orders/:_id` | Get one order (owner or admin) |
| `POST` | `/api/orders` | Create an order (login required); prices are calculated on the server |
| `POST` | `/api/orders/:_id/pay` | Confirm a Razorpay payment after signature verification |
| `PUT` | `/api/orders/:_id` | Update an order (admin) |

## Project structure

```text
models/        User, Product, Cart, Order
routes/        userRoute, ProductRoute, cartRoute, orderRoute
middlewares/   Auth, notFound, error handler
utils/         Token generation
server.js      App entry point
```

## Author

**Ankita** · MERN Stack Developer  
[GitHub](https://github.com/Ankita11112) · [LinkedIn](https://www.linkedin.com/in/ankita-5a405a218/)

If you found this project useful, consider giving it a star.
