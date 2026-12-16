import { Router } from "express";
import { userCreation,userLogin,passwordUpdate,userLogout} from "../controllers/user.controllers.js";
const userRouter=Router();
userRouter.route('/createaccount').post(userCreation);
userRouter.route('/loginaccount').post(userLogin);
userRouter.route('/updatepassword').post(passwordUpdate);
userRouter.route('/logout').post(userLogout);
export {userRouter}
