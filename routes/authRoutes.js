const express=require('express');
const bcrypt=require('bcryptjs');
const jwt=require('jsonwebtoken');
const User=require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const blacklist = require('../utils/blacklist');

const router=express.Router();
// SIGNUP
router.post('/signup',async(req,res)=>{
    const {name, email,password}=req.body;
    try {
        let user=await User.findOne({email});
        if(user) return res.status(400).json({msg :'User already exists'});

        // hash password
        const salt=await bcrypt.genSalt(10);
        const hashedPassword=await bcrypt.hash(password,salt);

        // create new user
        user=new User({
            name,
            email,
            password:hashedPassword
        });
        await user.save();

        res.json({msg:"User registered successfully"});
    }
    catch(error){
        res.status(500).send("Server error")
    }
});

// LOGIN
router.post('/login', async(req,res)=>{
    const {email,password}=req.body;
    try{
        const user= await User.findOne({email});
        if(!user) return res.status(400).json({msg:'Invalid credentials , user not exists'});

            // compare password
            const isMatch=await bcrypt.compare(password,user.password)
            if(!isMatch) return res.status(400).json({msg:'invalid credentials , incorrect password'});

            //generate token
               const token = jwt.sign(
            { id: user._id , role:user.role},
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.json({token});
    }
    catch(error){
        res.status(500).send("server error")
    }
})


router.get('/profile', authMiddleware, async (req, res) => {
    res.json({ msg: "Welcome to profile", userId: req.user });
});

router.get('/admin', authMiddleware , adminMiddleware, (req,res)=>{
    res.json({msg:'welcome admin'})
})

router.post('/logout', authMiddleware,(req,res)=>{
    const authHeader=req.header('Authorization');
    const token=authHeader.split(' ')[1];
    blacklist.push(token);
    res.json({msg:'Logged out successfully'});
});

module.exports=router;