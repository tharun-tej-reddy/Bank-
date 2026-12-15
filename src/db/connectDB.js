import mongoose  from "mongoose";

const connectDB=async ()=>{
    try{
        await mongoose.connect(`${process.env.URL}`);
    }
    catch(e){
        throw e;
    }
}
export {connectDB};