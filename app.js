const express = require('express')
const app = express()
const hpp =require('hpp')
const helmet =require('helmet')
const rateLimit = require('express-rate-limit')
const cors = require('cors')
const mongoose = require('mongoose')
const dotenv = require('dotenv')
const xss = require('xss')
const mongoSanitize = require('express-mongo-sanitize')
const tripRoutes = require('./routes/tripRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const userRoutes = require('./routes/userRoutes')
app.use(hpp())
app.use(helmet())
app.use(cors())
app.use('/api',rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message:"Too many requests from this IP, please try again after 15 minutes"
}))
app.all('*',(req,res,next)=>{
    res.status(404).json({
        status:'fail',
        message:`Can't find ${req.originalUrl} on this server`
    })
})
app.use(express.json())

app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/users', userRoutes);
app.listen(3000, () => {
  console.log('Server is running on port 3000')
})