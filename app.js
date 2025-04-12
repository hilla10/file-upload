const express = require('express');
const fileUPload = require('express-fileupload');
const path = require('path');
const cors = require('cors');
const fileExtLimiter = require('./middleware/fileExtLimiter');
const fileSizeLimiter = require('./middleware/fileSizeLimiter');
const filesPayloadExist = require('./middleware/filesPayloadExist');

const PORT = process.env.PORT || 3500;
const app = express();

app.use(cors());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.post(
  '/upload',
  fileUPload({ createParentpath: true }),
  filesPayloadExist,
  fileExtLimiter(['.png', '.jpg', 'jpeg']),
  fileSizeLimiter,
  async (req, res) => {
    const files = req.files;
    console.log(files);

    try {
      const movePromises = Object.keys(files).map((key) => {
        const filepath = path.join(__dirname, 'files', files[key].name);
        return files[key].mv(filepath);
      });

      await Promise.all(movePromises);

      return res.json({
        status: 'success',
        message: Object.keys(files).toString(),
      });
    } catch (err) {
      return res.status(500).json({ status: 'error', message: err.message });
    }
  }
);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
