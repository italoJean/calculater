const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Servir los archivos estáticos de la calculadora
app.use(express.static(path.join(__dirname)));

// Conectar a la base de datos SQLite
const db = new sqlite3.Database('./history.db', (err) => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err.message);
    } else {
        console.log('Conectado a la base de datos SQLite.');
        // Crear tabla de historial si no existe
        db.run(`CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            expression TEXT,
            result TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

// GET: Obtener las últimas 10 operaciones
app.get('/api/history', (req, res) => {
    const query = 'SELECT expression, result FROM history ORDER BY id DESC LIMIT 10';
    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// POST: Guardar una nueva operación
app.post('/api/history', (req, res) => {
    const { expression, result } = req.body;
    
    if (!expression || result === undefined) {
        return res.status(400).json({ error: 'Faltan datos' });
    }
    
    const query = 'INSERT INTO history (expression, result) VALUES (?, ?)';
    db.run(query, [expression, result], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ id: this.lastID, expression, result });
    });
});

// DELETE: Limpiar todo el historial
app.delete('/api/history', (req, res) => {
    db.run('DELETE FROM history', function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Historial eliminado', rowsDeleted: this.changes });
    });
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 Servidor en funcionamiento: Abre http://localhost:${port} en tu navegador`);
});
