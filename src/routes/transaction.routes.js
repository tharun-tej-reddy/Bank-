import { Router } from "express";
import { authMiddleware,authSystemUserMiddleaware } from "../middlewares/auth.middleware.js";
import { createTransaction } from "../controllers/transaction.controller.js";
import { createIntialFundsTransaction } from "../controllers/transaction.controller.js";
const transactionRouter=Router();

transactionRouter.route("/").post(authMiddleware,createTransaction)
transactionRouter.route("/system/intial-funds").post(authSystemUserMiddleaware,createIntialFundsTransaction);
export {transactionRouter};