const jwt = require('jsonwebtoken');
const SEGREDO = 'greenherb_segredo_jwt';

const verificarToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ erro: 'Acesso negado — token em falta' });
    }

    try {
        const decoded = jwt.verify(token, SEGREDO);
        req.utilizador = decoded;
        next();
    } catch (err) {
        return res.status(403).json({ erro: 'Token inválido ou expirado' });
    }
};

const autorizar = (...perfis) => {
    return (req, res, next) => {
        if (!perfis.includes(req.utilizador.tipo)) {
            return res.status(403).json({ erro: 'Sem permissão para esta operação' });
        }
        next();
    };
};

module.exports = { verificarToken, autorizar };