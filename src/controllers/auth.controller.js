const userModel = require("../models/user.model")
const bcrypt= require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const { request } = require("../app")

/**
 * @route registerUserController
 * @discription register a new user , expects username,email and password in the require
 * @access public
 */
async function registerUserController(req, res){

    const {username, email, password }= req.body

    if (!username || !email || !password){
        return res.status(400).json({
            message: "Please provide username, email and password"
        })
    }

    const isUserAlreadyexists = await userModel.findOne({
        $or:[{username},{email}]
    })
    if(isUserAlreadyexists){
        return res.status(400).json({
            message:"account already exists with this email address or username"
        })
    }
    const hash = await bcrypt.hash(password,10)
    const user = await userModel.create({
        username,
        email,
        password: hash
    })
    const token= jwt.sign(
        {id: user._id,username: user.username},
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
    )


res.cookie("token", token)


res.status(201).json({
    message: "user register successfully",
    user:{
        id:user._id,
        username: user.username,
        email: user.email
    }
})
}

/**
 * @name loginUserController
 * @discription login a user, expects email and password in the request body
 * @access public
 */

async function loginUserController(req,res){
    const {email,password} = req.body
    const user=await userModel.findOne({email})
    if(!user){
        return res.status(400).json({
            message: "invalid email or password"
        })
    }
    const isPasswordValid = await bcrypt.compare(password, user.password)
    if(!isPasswordValid){
      return res.status(400).json({
            message: "invalid email or password"
      })
    }
   
    const token= jwt.sign(
        {id: user._id,username: user.username},
        process.env.JWT_SECRET,
        {expiresIn:"1d"}
    )
    res.cookie("token",token)



    res.status(200).json({
        message : "user loggedIn successfully. ",
        user:{
         id:user._id,
         username: user.username,
         email: user.email
    }
    })
}
/**
 * @name logoutUserController
 * @discriptsion clear token from user cookie and add the token in black list 
 * @access public 
 */
async function logoutUserController(req,res){
    const token = req.cookies.token

    if(token){
       await tokenBlacklistModel.create({token})
     
    }
     res.clearCookie("token")
    

    res.status(200).json({
        message:"user logout successfully"
    })
}

/**
 * @name getMeController
 * @discriptsion get the current in the user detail 
 * @access private
 */
async function getMeController(req,res){
  const user = await userModel.findById(req.user.id)

  res.status(200).json({
    message:"user detail fetch successfully",
    user:{
        id: user._id,
        username: user.username,
        email: user.email
    }
  })
}
module.exports={
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}