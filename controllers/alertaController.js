const { Router } = require('express');
const router = Router();
const Alerta = require('../models/alerta');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

router.get('/', async (req, res) => {
    try {
        const alertas = await Alerta.find();
        res.status(200).json(alertas);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const alerta = await Alerta.findById(req.params.id);
        if (!alerta) return res.status(404).json({ erro: 'Alerta não encontrado' });
        res.status(200).json(alerta);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.post('/', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Criação', 'Alerta'), async (req, res) => {
    try {
        const alerta = await Alerta.create(req.body);
        res.status(201).json(alerta);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.put('/:id', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Atualização', 'Alerta'), async (req, res) => {
    try {
        const alerta = await Alerta.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!alerta) return res.status(404).json({ erro: 'Alerta não encontrado' });
        res.status(200).json(alerta);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'Alerta'), async (req, res) => {
    try {
        const alerta = await Alerta.findByIdAndDelete(req.params.id);
        if (!alerta) return res.status(404).json({ erro: 'Alerta não encontrado' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;