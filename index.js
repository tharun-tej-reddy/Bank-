import dotenv from "dotenv";
import { app } from "./src/app.js";
import dns from "dns"
import { connectDB } from "./src/config/db/connectDB.js";
dns.setServers(['8.8.8.8'])
dotenv.config({
    path:"./.env"
})

connectDB().then((res)=>{
    app.listen(process.env.PORT,()=>{
    console.log("sever started sucessfully");
    })
})

.catch((err)=>{
    throw err;
})

