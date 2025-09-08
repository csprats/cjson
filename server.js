import express from 'express'
import { readFile, writeFile } from 'fs/promises'
import cors from 'cors'

const app = express();
const port = process.env.PORT || 3004;
const DB_FILE = './db.json';

app.use(cors());
app.use(express.json());


app.get('/', async (req, res) => {
  try {
    const data = await readFile('./public/index.html', 'utf8');
    res.send(data);
  } catch (err) {
    console.error('Error reading HTML:', err);
    res.status(500).send('Error chargin HTML');
  }
});

app.get('/data', async (req, res) => {
    try {
        const data = await readFile(DB_FILE, 'utf-8');
        res.status(200).json(JSON.parse(data));
    } catch (error) {
        if (error.code === 'ENOENT') {
            res.status(200).json([]);
        } else {
            console.error("Error reading JSON:", error);
            res.status(500).json({ error: 'Server error.' });
        }
    }
});

app.get('/data/:name', async (req, res) => {
    const { name } = req.params;
    
    try {
        const dataJSON = await readFile(DB_FILE, 'utf-8');
        const data = JSON.parse(dataJSON);

        if (data[name]) {
            res.status(200).json(data[name]);
        } else {
            res.status(200).json([]);
        }

    } catch (error) {
        if (error.code === 'ENOENT' || error instanceof SyntaxError) {
            res.status(200).json([]);
        } else {
            console.error("Error reading or parsing the JSON:", error);
            res.status(500).json({ error: 'Server error.' });
        }
    }
});

app.post('/data/:name', async (req, res) => {
    const { name } = req.params;
    const { user, message } = req.body;
    
    if (!user || !message) {
        return res.status(400).json({ error: 'Missing user or message data.' });
    }

    try {
        let dbContent = [];

        try {
            const data = await readFile(DB_FILE, 'utf-8');
            const parsedData = JSON.parse(data)
            
            if (Array.isArray(parsedData[name])) {
                dbContent = parsedData
            } else {
                console.warn("Warning: db.json is not an array. It will be initialized as a new one.");
            }
        } catch (readError) {
            if (readError.code !== 'ENOENT' && readError instanceof SyntaxError) {
                console.error("Error reading/parsing JSON file:", readError);
            }
        }
        
        const newMessage = { id: Date.now(), user, message };
        dbContent[name].push(newMessage);

        const updatedData = JSON.stringify(dbContent, null, 2);
        await writeFile(DB_FILE, updatedData, 'utf-8');
        
        res.status(201).json(newMessage);

    } catch (error) {
        console.error('Error processing request:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
    console.log(`Local server listening in http://localhost:${port}`);
});