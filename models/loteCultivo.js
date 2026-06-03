const mongoose = require('mongoose');

const schema = new mongoose.Schema(
    {
        planoCultivoId: {
            type: mongoose.Schema.Types.ObjectId,
            required: [true, 'O plano de cultivo é obrigatório']
        },
        dataInicio: {
            type: Date,
            required: [true, 'A data de início é obrigatória']
        },
        dataFimPrevista: { type: Date },
        dataFimReal: { type: Date },
        estado: {
            type: String,
            enum: ['ativo', 'concluido', 'comprometido'],
            required: [true, 'O estado é obrigatório']
        },
        localizacao: { type: String },
        permiteDivisaoParcial: { type: Boolean },
        perdas: { type: Number },
        produtividade: { type: Number }
    },
    { timestamps: true }
);

module.exports = mongoose.model('LoteCultivo', schema);