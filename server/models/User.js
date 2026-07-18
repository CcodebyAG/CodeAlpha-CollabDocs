const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : [true , "Please provide a name"],
        trim : true,
    },
    email : {
        type : String,
        required : [true , "Please provide an email"],
        unique : true,
        lowercase : true,
        match : [ /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please provide a valid email"],
    },
    password : {
        type : String,
        required : [true , "please enter password"],
        minlenght : [ 6, "Password must be of lenght 6 "],
        select : false,
    }, 
    avatar : {
        type : String,
        default :'',
    },
    role : {
        type : String,
        enum : ['user' , 'admin'],
        default : 'user',
    },
    projects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
      },
    ],

}, { timestamps: true })

// NEW MONGOOSE SYNTAX — no next parameter needed
userSchema.pre('save', async function () {
  // Only hash if password was changed or is new
  if (!this.isModified('password')) {
    return;  // just return instead of calling next()
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  // no next() needed — mongoose handles it automatically
});

// compare the entered password with hashed password in db
userSchema.methods.matchPassword = async function (enteredPassword) { 
  return await bcrypt.compare(enteredPassword, this.password); 
};

const User = mongoose.model('User' , userSchema);

module.exports = User;