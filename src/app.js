import express from "express"
import cookieParser from "cookie-parser";
const app=express();

/*express cannot directly read the json,url cookie formats so we this middleware to read
json data,url and cookie
*/
app.use(express.json())
app.use(express.urlencoded());
app.use(cookieParser())
// 
import { userRouter } from "./config/routes/user.routes.js";
app.use('/user',userRouter)
export {app}