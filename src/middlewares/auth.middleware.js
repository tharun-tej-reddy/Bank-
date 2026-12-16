import jwt  from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { TokenblackList } from "../models/blackList.models.js";
async function authMiddleware(req,res, next){
    const token=req.cookies.data|| req.headers.authorization?.split(" ")[1];
    
    if(!token){
        return res.status(401).json({
            "message":"unauthorized acess, token is missing"
        })
    }
    const isBlacklisted=await TokenblackList.findOne({token:token.refreshToken})

    if(isBlacklisted){
        return res.status(401).json({
            message:"Unauthorized acess,token is invalid"
        })
    }
    try{
         //console.log("yes1");
       const decode= jwt.verify(token.refreshToken,process.env.REFRESH_KEY)
        //console.log(decode);
       const user=await User.findOne({username:decode.username});
        //console.log("yes3");

       req.user=user;
       
       return next();

    }
    catch(e){
        res.status(404).json({
            "message":"Unauthorized acess,token is invalid"
        })
        throw e;
    }
} 
async function authSystemUserMiddleaware(req,res,next){
    const token=req.cookies.data|| req.headers.authorization?.split(" ")[1];
    
    if(!token){
        return res.status(401).json({
            "message":"unauthorized acess, token is missing"
        })
    }
    const isBlacklisted=await TokenblackList.findOne({token:token.refreshToken})

    if(isBlacklisted){
        return res.status(401).json({
            message:"Unauthorized acess,token is invalid"
        })
    }
    try{
         //console.log("yes1");
       const decode= jwt.verify(token.refreshToken,process.env.REFRESH_KEY)
        //console.log(decode);
       const user=await User.findOne({username:decode.username}).select("+systemUser")
       
        if(!user.systemUser){
            return res.status(403).json({
                message:"Not a system user"
            })
        }
       req.user=user;
       
       return next();
    }
    catch(e){
        res.status(404).json({
            "message":"Unauthorized acess,token is invalid"
        })
        throw e;
    }
    
}
export {authMiddleware,authSystemUserMiddleaware}