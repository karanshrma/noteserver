const mongoose = require('mongoose');
const userSchema = mongoose.Schema({
    name:{
        type:String,
        trim:true,
        required:true
    },
    email:{
        type:String,
        trim:true,
        required:true
    },
    password: {
        required: true,
        type: String,
        trim: true,
        minLength: 4,
    },
});

const User = mongoose.model("User", userSchema);
module.exports = User;