const { Router } = require('express');
const router = Router();
const Utilizador = require('../models/utilizador');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

// só administrador pode gerir utilizadores
router.get('/', autorizar('administrador'), async (req, res) => {
    try {
        const utilizadores = await Utilizador.find().select('-password');
        res.status(200).json(utilizadores);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', autorizar('administrador'), async (req, res) => {
    try {
        const utilizador = await Utilizador.findById(req.params.id).select('-password');
        if (!utilizador) return res.status(404).json({ erro: 'Utilizador não encontrado' });
        res.status(200).json(utilizador);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.put('/:id', autorizar('administrador'), registarLog('Atualização', 'Utilizador'), async (req, res) => {
    try {
        const utilizador = await Utilizador.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        ).select('-password');
        if (!utilizador) return res.status(404).json({ erro: 'Utilizador não encontrado' });
        res.status(200).json(utilizador);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'Utilizador'), async (req, res) => {
    try {
        const utilizador = await Utilizador.findByIdAndDelete(req.params.id);
        if (!utilizador) return res.status(404).json({ erro: 'Utilizador não encontrado' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;