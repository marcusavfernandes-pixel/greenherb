const mongoose = require('mongoose');

const schema = new mongoose.Schema(
    {
        loteCultivoId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, 'O lote de cultivo é obrigatório']
        },
        medicaoAmbientalId: {
            type: mongoose.Schema.Types.ObjectId
        },
        mensagem: {
            type: String,
            required: [true, 'A mensagem é obrigatória']
        },
        nivel: {
            type: String,
            enum: ['informativo', 'aviso', 'critico'],
            required: [true, 'O nível é obrigatório']
        },
        estado: {
            type: String,
            enum: ['ativo', 'resolvido', 'ignorado'],
            required: [true, 'O estado é obrigatório']
        },
        justificacao: { type: String },
        dataHora: {
            type: Date,
            required: [true, 'A data e hora são obrigatórias']
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Alerta', schema);