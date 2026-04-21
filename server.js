const { Pool } = require('pg');
const express = require('express');
const app = express();
 
const pool = new Pool({
    user: 'postgres',      
    host: 'localhost',     
    database: 'user_api', 
    password: 'hello1209', 
    port: 5432,
});

app.use(express.json());


app.post('/api/users', async (req, res) => {
    const { first_name, last_name, age } = req.body;
    if (!first_name || !last_name) {
        return res.status(400).json({ error: 'first_name и last_name обязательны' });
    }
    try {
        const query = `
            INSERT INTO users (first_name, last_name, age, created_at, updated_at)
            VALUES ($1, $2, $3, NOW(), NOW())
            RETURNING *
        `;
        const values = [first_name, last_name, age];
        const result = await pool.query(query, values);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM users ORDER BY id');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.get('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.patch('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, age } = req.body;
    try {

        let updates = [];
        let values = [];
        if (first_name !== undefined) {
            updates.push(`first_name = $${values.length + 1}`);
            values.push(first_name);
        }
        if (last_name !== undefined) {
            updates.push(`last_name = $${values.length + 1}`);
            values.push(last_name);
        }
        if (age !== undefined) {
            updates.push(`age = $${values.length + 1}`);
            values.push(age);
        }
        if (updates.length === 0) {
            return res.status(400).json({ error: 'Нет данных для обновления' });
        }

        updates.push(`updated_at = NOW()`);
        values.push(id); 
        const query = `
            UPDATE users
            SET ${updates.join(', ')}
            WHERE id = $${values.length}
            RETURNING *
        `;
        const result = await pool.query(query, values);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.delete('/api/users/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.status(204).send(); 
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});