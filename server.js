import 'dotenv/config';
import express from 'express';
import { beolvas, kiir } from './storage.js';

const PORT = process.env.PORT || 3000;

const app = express();
app.use(express.json());

function ervenyes({ nev, liter, bubis_e }) {
    return typeof nev === 'string'
        && nev.trim() !== ''
        && !/[;\r\n]/.test(nev)
        && typeof liter === 'number'
        && liter > 0
        && typeof bubis_e === 'boolean';
}

function valasz(id, { nev, liter, bubis_e }) {
    return { id, nev, liter, bubis_e };
}

function letezik(id, uditok) {
    return Number.isInteger(id) && id >= 1 && id <= uditok.length;
}

app.get('/uditok', async (req, res) => {
    const uditok = await beolvas();

    res.json(uditok.map((udito, index) => valasz(index + 1, udito)));
});

app.get('/udito/:id', async (req, res) => {
    const id = Number(req.params.id);
    const uditok = await beolvas();

    if (!letezik(id, uditok)) {
        return res.status(404).json({ error: 'Nincs ilyen üdítő.' });
    }

    res.json(valasz(id, uditok[id - 1]));
});

app.post('/udito/:id', async (req, res) => {
    const id = Number(req.params.id);
    const udito = req.body ?? {};
    const uditok = await beolvas();

    if (!Number.isInteger(id) || id < 1 || id > uditok.length + 1) {
        return res.status(400).json({ error: `Az id 1 és ${uditok.length + 1} között lehet.` });
    }

    if (!ervenyes(udito)) {
        return res.status(400).json({ error: 'Hibás adatok.' });
    }

    uditok.splice(id - 1, 0, udito);
    await kiir(uditok);

    res.status(201).json(valasz(id, udito));
});

app.patch('/udito/:id', async (req, res) => {
    const id = Number(req.params.id);
    const uditok = await beolvas();

    if (!letezik(id, uditok)) {
        return res.status(404).json({ error: 'Nincs ilyen üdítő.' });
    }

    const udito = { ...uditok[id - 1], ...req.body };

    if (!ervenyes(udito)) {
        return res.status(400).json({ error: 'Hibás adatok.' });
    }

    uditok[id - 1] = udito;
    await kiir(uditok);

    res.json(valasz(id, udito));
});

app.delete('/udito/:id', async (req, res) => {
    const id = Number(req.params.id);
    const uditok = await beolvas();

    if (!letezik(id, uditok)) {
        return res.status(404).json({ error: 'Nincs ilyen üdítő.' });
    }

    uditok.splice(id - 1, 1);
    await kiir(uditok);

    res.json({ deletedId: id });
});

app.use((error, req, res, next) => {
    console.error(error);
    res.status(error.status || 500).json({ error: error.message });
});

app.listen(PORT, () => {
    console.log(`A szerver fut: http://localhost:${PORT}`);
});
