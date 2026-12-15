import { Account } from "../models/account.models.js";

const createAccount =async(req,res)=>{
    const user=req.user;
    console.log("Hello");
    const account=await Account.create({
        user:user._id
    })

    return res.status(201).json({
        account
    })
} 


export {createAccount}
