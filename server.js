import express from "express";
import fs from "fs";
import { exec } from "child_process";
import multer from "multer";
import path from "path";

const app = express();
const upload = multer({ dest: "uploads/" });

app.post("/convert", upload.single("audio"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  const inputPath = req.file.path;
  const outputPath = `${inputPath}.ogg`;

  // ️ Conversión correcta para WhatsApp voice note
  const command = `ffmpeg -i ${inputPath} -c:a libopus -b:a 64k -vbr on -f ogg ${outputPath}`;

  exec(command, (error) => {
    if (error) {
      console.error(error);
      return res.status(500).send("Error converting file");
    }

    res.download(outputPath, "voice.ogg", () => {
      fs.unlinkSync(inputPath);
      fs.unlinkSync(outputPath);
    });
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});