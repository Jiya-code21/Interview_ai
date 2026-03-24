const express=require("express")
const authController=require("../controllers/auth.controller.js")
const authMiddleware=require("../middlewares/auth.middleware.js")



const authRouter=express.Router()

//when you work on legacy project 
//js doc comment string 
/**
 *  @route POST  api/auth/register
 * @description Register a new user
 * @access public 
 * 
 */
authRouter.post("/register", authController.registerUserController);

/**
 * @route POST /api/auth/login
 * @description Login user with email and password
 * @access Public 
 * 
 */

authRouter.post("/login", authController.loginUserController);


/**
 * @ route GET /api/auth/logout
 * @description clear token from user cookie and add the token in blacklist
 * @access Public
 */

authRouter.get("/logout", authController.logoutUserController)



/**
 * @route  GET /api/auth/get-me
 * @description get the current looged in user details
 * @access Private
 */

authRouter.get("/get-me",authMiddleware.authUser,authController.getMeController)


module.exports=authRouter
