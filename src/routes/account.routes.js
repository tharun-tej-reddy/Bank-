import  Router  from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createAccount } from "../controllers/account.controllers.js";
import { getUserAccounts,getAccountBalance } from "../controllers/account.controllers.js";
const accountRouter=Router();
accountRouter.route('/createaccount').post(authMiddleware,createAccount)
accountRouter.route('/getUserAccounts').get(authMiddleware,getUserAccounts)
accountRouter.route('/balance').get(authMiddleware,getAccountBalance);
export {accountRouter}

