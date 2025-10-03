require('dotenv').config();
const express=require('express');
const app=express();
const mongoose = require('mongoose');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require('path');
const cloudinary = require('cloudinary').v2;

const { errorMiddleware } = require('./src/middlewares/errorMiddleware');
const { getLocationUsingCoordinates } = require('./src/utils/helperFunctions');

app.use(cors('*'));
app.use(express.json());
app.use(express.urlencoded({extended:true}));

// app.use(express.static(path.join(__dirname, 'src', 'public')))
// app.use(fileUpload());
// Middleware
app.use(fileUpload({
  useTempFiles: true,
  tempFileDir: '/tmp/', // required for cloudinary file handling
}));

app.get('/health',(req,res)=>{
    res.status(200).send({success:true});
})
app.use('/webservice/api', require('./src/routes'));
app.use(errorMiddleware);

mongoose.connect(process.env.MONGO_CONNECTION_STRING)
.then(()=>{
    console.log('MongoDB connected');  
    
    app.listen(process.env.PORT, ()=>{
        console.log('server is running at port: ', process.env.PORT);
    })
})
.catch(error=>{
    console.log('Error in MongoDB connection ', error);
})


// const helperFunctions = require('./src/utils/helperFunctions');
// helperFunctions.sendOTP('+918000727389', '12111');




// 1. Install Winston:
// npm install winston

// 2. Basic Setup:
// // logger.js
// const winston = require('winston');

// const logger = winston.createLogger({
//   level: 'info', // 'error', 'warn', 'info', 'debug'
//   format: winston.format.combine(
//     winston.format.timestamp(),
//     winston.format.printf(({ timestamp, level, message }) => {
//       return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
//     })
//   ),
//   transports: [
//     new winston.transports.Console(), // Log to console
//     new winston.transports.File({ filename: 'error.log', level: 'error' }) // Save errors to file
//   ]
// });

// module.exports = logger;

// 3. Use It in Your App:
// const logger = require('./logger');

// // Example error logging
// try {
//   throw new Error('Something went wrong');
// } catch (err) {
//   logger.error(`Caught error: ${err.message}`);
// }

// 📄 You can log other levels too:
// logger.info('Server started on port 4000');
// logger.warn('Something might be off');
// logger.debug('Debugging details');

// 🛠️ Tip: Centralized Error Middleware (for Express apps)
// app.use((err, req, res, next) => {
//   logger.error(`${req.method} ${req.url} - ${err.message}`);
//   res.status(500).json({ error: 'Internal Server Error' });
// });
