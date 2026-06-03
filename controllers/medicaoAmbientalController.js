const { Router } = require('express');
const router = Router();
const MedicaoAmbiental = require('../models/medicaoAmbiental');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

router.get('/', async (req, res) => {
    try {
        const medicoes = await MedicaoAmbiental.find();
        res.status(200).json(medicoes);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const medicao = await MedicaoAmbiental.findById(req.params.id);
        if (!medicao) return res.status(404).json({ erro: 'Medição não encontrada' });
        res.status(200).json(medicao);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// POST - Técnicos, responsáveis e admins podem registar medições
router.post('/', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Criação', 'MedicaoAmbiental'), async (req, res) => {
    try {
        const medicao = await MedicaoAmbiental.create(req.body);
        res.status(201).json(medicao);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// PUT - ADICIONADO: Permitir atualizar medições (correções técnicas)
router.put('/:id', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Atualização', 'MedicaoAmbiental'), async (req, res) => {
    try {
        const medicao = await MedicaoAmbiental.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!medicao) return res.status(404).json({ erro: 'Medição não encontrada' });
        res.status(200).json(medicao);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// DELETE - Só administrador pode apagar medições corrompidas
router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'MedicaoAmbiental'), async (req, res) => {
    try {
        const medicao = await MedicaoAmbiental.findByIdAndDelete(req.params.id);
        if (!medicao) return res.status(404).json({ erro: 'Medição não encontrada' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;