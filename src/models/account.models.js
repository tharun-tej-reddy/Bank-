import mongoose from 'mongoose';
import {User} from './user.models.js';

const accountSchema =new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        index:true,
        required:[true,"Account must be associted"]
    },
    status:{
        type:String,
        enum:{
            values:["Active","Frozen","Closed"],
            message:"Status can be either Active ,Frozen or closed",
            
        },
        default:"Active"

        
    },
    currency:{
        type:String,
        required:[true,"Currency is required for creating an account"],
        default:"INR"
    }

},{timestamps:true});
accountSchema.index({user:1,status:1});


export const Account =mongoose.model("Account",accountSchema);

