import express from 'express';
import cloudinary from '../config/cloudinary.js';
const router = express.Router();

router.post('/upload', async (req, res) => {
    try{
        const {dataUri} = req.body;
        
        const result = await cloudinary.uploader.upload(dataUri);
        res.status(200).json({
            url: result.secure_url
        })
    }
    catch(err: any){
        res.status(500).json({
            message: err.message
        })
    }
})

export default router;
