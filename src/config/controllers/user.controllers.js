import CookieParser from "cookieparser";
import { User } from "../models/user.models.js"
import cookieParser from "cookie-parser";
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
    const refreshtoken=user.createRefreshToken();
    user.refreshtoken=refreshtoken;
    const accesstoken=user.createAccessToken();
    res.cookie("data",{username,accesstoken,refreshtoken});
    user.save();
    res.status(201)
    .json({
        "message":"login sucessfull"
    })
}
const passwordUpdate=async(req,res)=>{
    const {oldpassword,newpassword,confirmpassword}=req.body;
    const username=req.cookies.data.username;
    const user= await User.findOne({username});
     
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
export {userCreation,userLogin,passwordUpdate}