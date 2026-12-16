import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
const userSchema =new mongoose.Schema({
    username: {
        type: String,
        required: [true,"Enter the username"],
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: [true,"Enter the password"]
    },
    email: {
        type: String,
        required:[true,"Enter the email"],
        trim:true
    },
    phonenumber: {
        type:Number,
        required:[true,"Enter the phonenumber"],
        trim:true,
        unique:true
    },
    fullname:{
        type:String,
        required:true,
        trim:true,
    },
    refreshToken:{
        type:String
    },
    systemUser:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    }


},
{timestamps:true}
)
//bcrypt.hash(pass,10) -to
//bcrypt.compare(password_entered,actual_password)
//for middlewares dont use arrow functions because we use 'this'
userSchema.pre("save",async function(){
    if(!this.isModified("password")){
        return;
    }
    this.password=await bcrypt.hash(this.password,10);
}
)
// acess tokenns-less time 
// refresh tokens -long time
userSchema.methods.isPasswordCorrect=async function(user_password,store_password){
    return await bcrypt.compare(user_password,this.password);
}
userSchema.methods.createAccessToken=function(){
    return jwt.sign({
       "username":this.username,
        "email":this.email             //payload
    },process.env.ACCESS_KEY,          //secret_key
    {
        expiresIn:process.env.ACCESS_EXPIRY_TIME //options 
    })
}
userSchema.methods.createRefreshToken=function(){
    return jwt.sign({
       "username":this.username,
        "email":this.email
    },process.env.REFRESH_KEY,
    {
        expiresIn:process.env.REFRESH_EXPIRY_TIME
    })
}
userSchema.methods.checkToken=async function(token){
    return await jwt.compare(token,process.env.REFRESH_KEY);
}

export const User=mongoose.model("User",userSchema)