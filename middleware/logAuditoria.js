const LogAuditoria = require('../models/logAuditoria');

const registarLog = (acao, entidade) => {
    return async (req, res, next) => {
        const original = res.json.bind(res);
        res.json = async (data) => {
            // só regista log se a operação foi bem sucedida
            if (res.statusCode >= 200 && res.statusCode < 300) {
                try {
                    await LogAuditoria.create({
                        utilizadorId: req.utilizador?.id || null,
                        acao,
                        entidade,
                        dataHora: new Date()
                    });
                } catch (err) {
                    console.error('Erro ao registar log:', err);
                }
            }
            return original(data);
        };
        next();
    };
};

module.exports = registarLog;