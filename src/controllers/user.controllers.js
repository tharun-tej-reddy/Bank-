import CookieParser from "cookieparser";
import { User } from "../models/user.models.js"
import cookieParser from "cookie-parser";

import { sendRegistrationEmail } from "../services/email.service.js";
const userCreation=async (req,res)=>{
    const {username,password,email,phonenumber,fullname}=req.body;
    await User.create({
        username,
        password,
        email,
        phonenumber,
        fullname
    })
    
    res.status(201)
    .json({
        "message":"User created Sucessfully"
    });
    await sendRegistrationEmail(email,fullname)
}
const userLogin=async (req,res)=>{
    const {username,password}=req.body;
    const user=await User.findOne({username});
    
    if(!user){
       return  res.status(401)
        .json({
            "message":"username or password  is invalid"
        })
    }
    const isValidPassword= user.isPasswordCorrect(password,user.password);
    if(!isValidPassword){
        return res.status(401)
        .json({
            "message":"username or password is incorrect"
        })
    }
    const refreshToken=user.createRefreshToken();
    user.refreshToken=refreshToken;
    const acessToken=user.createAccessToken();
    res.cookie("data",{username,acessToken,refreshToken});
    user.save();
    res.status(201)
    .json({
        "message":"login sucessfull"
    })
}
const passwordUpdate=async(req,res)=>{
    const {oldpassword,newpassword,confirmpassword}=req.body;
    const cookieDetails=req.cookies.data;
    if(!cookieDetails){
         return res.status(404).josn({
            "message":"You are not logged in please log in "
        })
    }
    const user= await User.findOne({username:cookieDetails.username});
    const refreshToken=cookieDetails.refreshToken;
    if(!user.checkToken(refreshToken)){
        return res.status(404).josn({
            "message":"Please re-login"
        })
    }
    const isOldPasswordCorrect=user.isPasswordCorrect(user.password,oldpassword);
    if(!isOldPasswordCorrect){
        return res.status(401)
        .json({
            "message":"Enter the correct password"
        })
    }
    if(newpassword!==confirmpassword){
        return res.status(401)
        .json({
            "message":"Both the passwords should be same"
        })
    }
    user.password=confirmpassword;
    user.save();
    return res.status(201)
    .json({
        "message":"Password updated sucesfully"
    })
}
const logout=async(req,res)=>{
    
}
export {userCreation,userLogin,passwordUpdate,logout}