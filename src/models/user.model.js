const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
    username:{
        type:String,
        unique:[true,"user name already taken "],
        requied: true
    },
    email:{
        type:String,
        unique:[true,"account already exits with this email address "],
        requied: true
    },
    password:{
          type:String,
          requied:true
    }
})
const userModel = mongoose.model("user",userSchema)
module.exports = userModel
