const jwt = require('jsonwebtoken');
const User = require('../models/User');

// check if the request has a valid token and if the user is authenticated
const protect = async (req, res, next) =>{
    try{
     let token;
    // header is like extra info that has authorization , content
     if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token = req.headers.authorization.split(' ')[1]; // get the token from the header
     }
     if (!token) {
      res.status(401);
      throw new Error('Not authorized, no token provided');
    }

    //verify token with JWT_secret-key
     const decoded = jwt.verify(token, process.env.JWT_SECRET);
     req.user = await User.findById(decoded.id).select('-password');
     next();
} catch(error){
    res.status(401);
    next(error);
}
};

module.exports = { protect };