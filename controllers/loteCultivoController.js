const { Router } = require('express');
const router = Router();
const LoteCultivo = require('../models/loteCultivo');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

router.get('/', async (req, res) => {
    try {
        const lotes = await LoteCultivo.find();
        res.status(200).json(lotes);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const lote = await LoteCultivo.findById(req.params.id);
        if (!lote) return res.status(404).json({ erro: 'Lote não encontrado' });
        res.status(200).json(lote);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.post('/', autorizar('responsavel', 'administrador'), registarLog('Criação', 'LoteCultivo'), async (req, res) => {
    try {
        const lote = await LoteCultivo.create(req.body);
        res.status(201).json(lote);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.put('/:id', autorizar('responsavel', 'administrador'), registarLog('Atualização', 'LoteCultivo'), async (req, res) => {
    try {
        const lote = await LoteCultivo.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!lote) return res.status(404).json({ erro: 'Lote não encontrado' });
        res.status(200).json(lote);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'LoteCultivo'), async (req, res) => {
    try {
        const lote = await LoteCultivo.findByIdAndDelete(req.params.id);
        if (!lote) return res.status(404).json({ erro: 'Lote não encontrado' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;