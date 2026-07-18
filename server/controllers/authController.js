const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// SIGNUP 
const signup = async(req, res , next) =>{
    try {
        const {name, email, password} = req.body;
        const userExists = await User.findOne({email});

        if(userExists){
            res.status(400); // bad request
            throw new Error('User already exist with this email');
        }
        // New user created 
         const user = await User.create({
      name,
      email,
      password,
    });

    if(user){
        res.status(201).json({ // 201 means new user created 
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            token: generateToken(user._id),

        })
    }
        
    } catch (error) {
        next(error);   
    }
};

// LOGIN

const login = async(req,res,next)=>{
    try {
        const {email , password} = req.body;
        const user = await User.findOne({email,}).select('+password'); // select password field explicitly since it is set to select:false in the schema
        if(!user){
            res.status(401); // unauthorized access or email not found
            throw new Error('Invalid email or password');
        }
        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }
      res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
        
    } catch (error) {
        next(error);
    }
}

// GET PROFILE

const getProfile = async(req ,res,next)=>{
    try {
        const user = await User.findById(req.user.id);
        if(!user){
            res.status(404);
            throw new Error('User not found');
        }
      res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    });
        
    } catch (error) {
        next(error);
    }
};

module.exports = { signup, login, getProfile };
