const express=require('express');
const connectDB=require('./config/db')
require('dotenv').config();
const app=express();
// connect DB
connectDB();

app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));

app.get('/',(req,res)=>{
    res.send("api running");
});

app.listen(5000,()=>{
    console.log("server running on port 5000");
});