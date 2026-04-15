import express from "express";
import fs from "fs";
import { exec } from "child_process";
import multer from "multer";
import path from "path";

const app = express();

// carpetas
const UPLOADS_DIR = "uploads/";
const AUDIOS_DIR = "audios/";

// crear carpetas si no existen
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR);
if (!fs.existsSync(AUDIOS_DIR)) fs.mkdirSync(AUDIOS_DIR);

// servir audios públicamente
app.use("/audio", express.static(AUDIOS_DIR));

// multer
const upload = multer({ dest: UPLOADS_DIR });

app.post("/convert", upload.single("audio"), (req, res) => {
  if (!req.file) {
    return res.status(400).send("No file uploaded");
  }

  const inputPath = req.file.path;

  // nombre único
  const fileName = `voice_${Date.now()}.ogg`;
  const outputPath = path.join(AUDIOS_DIR, fileName);

  //  conversión correcta para WhatsApp
  const command = `ffmpeg -i ${inputPath} -c:a libopus -b:a 64k -vbr on -f ogg ${outputPath}`;

  exec(command, (error) => {
    if (error) {
      console.error(error);
      return res.status(500).send("Error converting file");
    }

    // borrar original
    fs.unlinkSync(inputPath);

    // IMPORTANTE: usar dominio real en producción
    const baseUrl = `${req.protocol}://${req.get("host")}`;

    // devolver URL pública
    res.json({
      url: `${baseUrl}/audio/${fileName}`,
    });
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});