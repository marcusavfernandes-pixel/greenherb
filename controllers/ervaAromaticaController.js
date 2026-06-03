const { Router } = require('express');
const router = Router();
const ErvaAromatica = require('../models/ervaAromatica');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

// GET — técnico, responsável e administrador podem ver
router.get('/', async (req, res) => {
    try {
        const ervas = await ErvaAromatica.find();
        res.status(200).json(ervas);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const erva = await ErvaAromatica.findById(req.params.id);
        if (!erva) return res.status(404).json({ erro: 'Erva aromática não encontrada' });
        res.status(200).json(erva);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// POST — só responsável e administrador podem criar
router.post('/', autorizar('responsavel', 'administrador'), registarLog('Criação', 'ErvaAromatica'), async (req, res) => {
    try {
        const erva = await ErvaAromatica.create(req.body);
        res.status(201).json(erva);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// PUT — só responsável e administrador podem atualizar
router.put('/:id', autorizar('responsavel', 'administrador'), registarLog('Atualização', 'ErvaAromatica'), async (req, res) => {
    try {
        const erva = await ErvaAromatica.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!erva) return res.status(404).json({ erro: 'Erva aromática não encontrada' });
        res.status(200).json(erva);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// DELETE — só administrador pode eliminar
router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'ErvaAromatica'), async (req, res) => {
    try {
        const erva = await ErvaAromatica.findByIdAndDelete(req.params.id);
        if (!erva) return res.status(404).json({ erro: 'Erva aromática não encontrada' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;