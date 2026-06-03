const { Router } = require('express');
const router = Router();
const LogAuditoria = require('../models/logAuditoria');

// Apenas leitura — os logs são gerados automaticamente pelo sistema
router.get('/', async (req, res) => {
    try {
        const logs = await LogAuditoria.find();
        res.status(200).json(logs);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const log = await LogAuditoria.findById(req.params.id);
        if (!log) return res.status(404).json({ erro: 'Log não encontrado' });
        res.status(200).json(log);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;