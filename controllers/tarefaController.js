const { Router } = require('express');
const router = Router();
const Tarefa = require('../models/tarefa');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

router.get('/', async (req, res) => {
    try {
        const tarefas = await Tarefa.find();
        res.status(200).json(tarefas);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const tarefa = await Tarefa.findById(req.params.id);
        if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada' });
        res.status(200).json(tarefa);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// técnico, responsável e administrador podem criar e atualizar tarefas
router.post('/', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Criação', 'Tarefa'), async (req, res) => {
    try {
        const tarefa = await Tarefa.create(req.body);
        res.status(201).json(tarefa);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.put('/:id', autorizar('tecnico', 'responsavel', 'administrador'), registarLog('Atualização', 'Tarefa'), async (req, res) => {
    try {
        const tarefa = await Tarefa.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada' });
        res.status(200).json(tarefa);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'Tarefa'), async (req, res) => {
    try {
        const tarefa = await Tarefa.findByIdAndDelete(req.params.id);
        if (!tarefa) return res.status(404).json({ erro: 'Tarefa não encontrada' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;