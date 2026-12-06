//APIs
const express = require("express")
const authController=require("../controllers/auth.controller")
const authMiddleware=require("../middlewares/auth.middleware")
const authRouter=express.Router()


/**
 * @route POST /api/auth/register 
 * @discription register a new user 
 * @access public
 */
authRouter.post("/register",authController.registerUserController)


/**
 * @route POST /api/auth/login
 * @discription login user with email password
 * @access public 
 */
authRouter.post("/login",authController.loginUserController)


/**
 * @route GET/api/auth/logout
 * @discription clear token from user cookie and add the token in blacklist
 * @access public 
 */
authRouter.get("/logout",authController.logoutUserController)

/**
 * @route get/api/auth/get-me
 * @discription get the current logged in user detail
 * @access private
 *  
 */
authRouter.get("/get-me",authMiddleware.authUser,authController.getMeController)

module.exports = authRouter
