import express from 'express';
import { readFile, writeFile } from 'fs/promises';
import cors from 'cors';

const app = express();
const port = process.env.PORT || 3001;
const DB_FILE = './db.json';

// Configurar middlewares
app.use(cors());
app.use(express.json());

// Ruta para obtener todos los mensajes
app.get('/', async (req, res) => {
    try {
        const data = await readFile(DB_FILE, 'utf-8');
        res.status(200).json(JSON.parse(data));
    } catch (error) {
        if (error.code === 'ENOENT') {
            // Si el archivo no existe, envía un array vacío
            res.status(200).json([]);
        } else {
            console.error("Error al leer el archivo JSON:", error);
            res.status(500).json({ error: 'Error interno del servidor.' });
        }
    }
});

app.post('/', async (req, res) => {
    const { user, message } = req.body;
    
    if (!user || !message) {
        return res.status(400).json({ error: 'Missing user or message data.' });
    }

    try {
        let dbContent = [];

        try {
            const data = await readFile(DB_FILE, 'utf-8');
            const parsedData = JSON.parse(data);
            
            // Si el contenido es un array, úsalo. Si no, inicialízalo.
            if (Array.isArray(parsedData)) {
                dbContent = parsedData;
            } else {
                console.warn("Warning: db.json is not an array. It will be initialized as a new one.");
            }
        } catch (readError) {
            // Si el archivo no existe o está vacío, dbContent seguirá siendo un array vacío.
            if (readError.code !== 'ENOENT' && readError instanceof SyntaxError) {
                console.error("Error reading/parsing JSON file:", readError);
            }
        }
        
        const newMessage = { id: Date.now(), user, message };
        dbContent.push(newMessage);
        
        const updatedData = JSON.stringify(dbContent, null, 2);
        await writeFile(DB_FILE, updatedData, 'utf-8');
        
        res.status(201).json(newMessage);

    } catch (error) {
        console.error('Error processing request:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`Servidor local escuchando en http://localhost:${port}`);
});