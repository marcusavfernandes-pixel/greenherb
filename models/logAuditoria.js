const mongoose = require('mongoose');

const schema = new mongoose.Schema(
    {
        utilizadorId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, 'O utilizador é obrigatório']
        },
        acao: {
            type: String,
            required: [true, 'A ação é obrigatória']
        },
        entidade: {
            type: String,
            required: [true, 'A entidade é obrigatória']
        },
        dataHora: {
            type: Date,
            required: [true, 'A data e hora são obrigatórias']
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('LogAuditoria', schema);