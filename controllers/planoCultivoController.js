const { Router } = require('express');
const router = Router();
const PlanoCultivo = require('../models/planoCultivo');
const { autorizar } = require('../middleware/auth');
const registarLog = require('../middleware/logAuditoria');

// GET - Todos os utilizadores autenticados podem ver
router.get('/', async (req, res) => {
    try {
        const planos = await PlanoCultivo.find();
        res.status(200).json(planos);
    } catch (err) {
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const plano = await PlanoCultivo.findById(req.params.id);
        if (!plano) return res.status(404).json({ erro: 'Plano não encontrado' });
        res.status(200).json(plano);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// POST - Só Responsável e Admin criam + Validação de Regras de Negócio
router.post('/', autorizar('responsavel', 'administrador'), registarLog('Criação', 'PlanoCultivo'), async (req, res) => {
    try {
        // [REGRAS DE NEGÓCIO DO SPRINT 2]
        if (req.body.tipo === 'regular') {
            if (req.body.temperaturaMin === undefined || req.body.temperaturaMax === undefined) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos 'regular' exigem intervalos de temperatura." });
            }
        } else if (req.body.tipo === 'emergencia') {
            if (!req.body.tipoIntervencao || !req.body.dosagem) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos de 'emergencia' exigem intervenção e dosagem." });
            }
        } else if (req.body.tipo === 'pontual') {
            if (!req.body.autorizacaoResponsavel) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos 'pontual' exigem autorização do responsável técnico." });
            }
        }

        const plano = await PlanoCultivo.create(req.body);
        res.status(201).json(plano);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// PUT - Só Responsável e Admin atualizam + Validação de Regras de Negócio
router.put('/:id', autorizar('responsavel', 'administrador'), registarLog('Atualização', 'PlanoCultivo'), async (req, res) => {
    try {
        // [REGRAS DE NEGÓCIO DO SPRINT 2]
        if (req.body.tipo === 'regular') {
            if (req.body.temperaturaMin === undefined || req.body.temperaturaMax === undefined) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos 'regular' exigem intervalos de temperatura." });
            }
        } else if (req.body.tipo === 'emergencia') {
            if (!req.body.tipoIntervencao || !req.body.dosagem) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos de 'emergencia' exigem intervenção e dosagem." });
            }
        } else if (req.body.tipo === 'pontual') {
            if (req.body.autorizacaoResponsavel === false) {
                return res.status(400).json({ erro: "Erro de Negócio: Planos 'pontual' exigem autorização do responsável técnico." });
            }
        }

        const plano = await PlanoCultivo.findByIdAndUpdate(
            req.params.id, req.body, { new: true, runValidators: true }
        );
        if (!plano) return res.status(404).json({ erro: 'Plano não encontrado' });
        res.status(200).json(plano);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        if (err.name === 'ValidationError') {
            const mensagens = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ erros: mensagens });
        }
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

// DELETE - Só Administrador elimina
router.delete('/:id', autorizar('administrador'), registarLog('Eliminação', 'PlanoCultivo'), async (req, res) => {
    try {
        const plano = await PlanoCultivo.findByIdAndDelete(req.params.id);
        if (!plano) return res.status(404).json({ erro: 'Plano não encontrado' });
        res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ erro: 'ID inválido' });
        res.status(500).json({ erro: 'Erro interno do servidor' });
    }
});

module.exports = router;