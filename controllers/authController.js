const { Router } = require('express');
const router = Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Utilizador = require('../models/utilizador');

const SEGREDO = 'greenherb_segredo_jwt';

// POST /auth/registo
router.post('/registo', async (req, res) => {
    try {
        const { nome, email, password, tipo } = req.body;

        const existe = await Utilizador.findOne({ email });
        if (existe) {
            return res.status(400).json({ erro: 'Email já está registado' });
        }

        const passwordEncriptada = await bcrypt.hash(password, 10);

        const utilizador = await Utilizador.create({
            nome, email, password: passwordEncriptada, tipo
        });

        res.status(201).json({
            mensagem: 'Utilizador criado com sucesso',
            utilizador: {
                id: utilizador._id,
                nome: utilizador.nome,
                email: utilizador.email,
                tipo: utilizador.tipo
            }
        });
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// POST /auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const utilizador = await Utilizador.findOne({ email });
        if (!utilizador) {
            return res.status(401).json({ erro: 'Credenciais inválidas' });
        }

        const passwordCorreta = await bcrypt.compare(password, utilizador.password);
        if (!passwordCorreta) {
            return res.status(401).json({ erro: 'Credenciais inválidas' });
        }

        const token = jwt.sign(
            { id: utilizador._id, tipo: utilizador.tipo },
            SEGREDO,
            { expiresIn: '8h' }
        );

        res.status(200).json({
            mensagem: 'Login efetuado com sucesso',
            token,
            utilizador: {
                id: utilizador._id,
                nome: utilizador.nome,
                email: utilizador.email,
                tipo: utilizador.tipo
            }
        });
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;