import  Router  from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createAccount } from "../controllers/account.controllers.js";
const accountRouter=Router();
accountRouter.route('/createaccount').post(authMiddleware,createAccount)
export {accountRouter}

