const {Storage} = require('@google-cloud/storage');
const storage = new Storage({keyFilename: "../photos-vet-clinic-3608e0a7e620.json"});
const bucket = storage.bucket("photos-vet-clinic");
const express = require('express'); 
const { verifyJWT } = require('./Token');

const photoRouter = express.Router();

const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize:  15 * 1024 * 1024,
  },
});

//upload a photo
photoRouter.route('/upload/:petId').post(verifyJWT, upload.single('file'), async (req, res) => {
    //console.log(req.file);
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    try {
        const file = req.file;
        if (!file) {
            res.status(400).send('No file uploaded.');
            return;
        }
        const extension = file.originalname.split('.').pop();

        const blob = bucket.file(`${req.params.petId}-petPhoto.${extension}`);
        const blobStream = blob.createWriteStream({
            resumable: false,
        });

        blobStream.on('error', err => {
            console.error('Error uploading file:', err);
            res.status(500).send('Error uploading file');
        });

        blobStream.on('finish', () => {
            const publicUrl = `https://storage.googleapis.com/${bucket.name}/${blob.name}`;
            res.status(200).send({imageUrl: publicUrl});
        });

        blobStream.end(file.buffer);
    } catch (error) {
        console.error('Error uploading file:', error);
        res.status(500).send('Error uploading file');
    }
});


//get photo by petId
photoRouter.route('/photo/:petId').get(verifyJWT, async (req, res) => {
    const petId = req.params.petId;
    try {
        const [files] = await bucket.getFiles({
            prefix: `${petId}`
        });

        const petFiles = files.filter(file => file.name.startsWith(`${petId}-petPhoto`));

        if (petFiles.length === 0) {
            res.status(404).send('No photo found for this pet.');
            return;
        }

        const file = petFiles[0];
        const data = await file.download();
        const blob = data[0];

        res.status(200).contentType('image/jpeg').send(blob); 
    } catch (error) {
        console.error('Error fetching photo:', error);
        res.status(500).send('Error fetching photos');
    }
});


module.exports = photoRouter;