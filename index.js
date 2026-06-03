// Forçar o uso de DNS público para evitar o erro ECONNREFUSED do MongoDB Atlas
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);


const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = 3000;

const authRouter = require('./controllers/authController');
const planoCultivoRouter = require('./controllers/planoCultivoController');
const ervaAromaticaRouter = require('./controllers/ervaAromaticaController');
const loteCultivoRouter = require('./controllers/loteCultivoController');
const tarefaRouter = require('./controllers/tarefaController');
const medicaoAmbientalRouter = require('./controllers/medicaoAmbientalController');
const alertaRouter = require('./controllers/alertaController');
const utilizadorRouter = require('./controllers/utilizadorController');
const logAuditoriaRouter = require('./controllers/logAuditoriaController');

const { verificarToken } = require('./middleware/auth');

const MONGO_URI = 'mongodb+srv://makuz:greenherb404@cluster0.svmzwu2.mongodb.net/greenherb';

app.use(express.json());

app.use(express.static('public'));

// Middleware de logging
app.use((req, res, next) => {
    const dataHora = new Date().toLocaleString();
    console.log(`[${dataHora}] ${req.method} ${req.url}`);
    next();
});

// Rotas públicas
app.use('/auth', authRouter);


// Rotas protegidas
app.use('/ervas-aromaticas', verificarToken, ervaAromaticaRouter);
app.use('/planos-cultivo', verificarToken, planoCultivoRouter);
app.use('/lotes-cultivo', verificarToken, loteCultivoRouter);
app.use('/tarefas', verificarToken, tarefaRouter);
app.use('/medicoes-ambientais', verificarToken, medicaoAmbientalRouter);
app.use('/alertas', verificarToken, alertaRouter);
app.use('/utilizadores', verificarToken, utilizadorRouter);
app.use('/logs-auditoria', verificarToken, logAuditoriaRouter);

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Ligado ao MongoDB!');
        app.listen(port, () => {
            console.log(`Servidor a correr na porta ${port}`);
        });
    })
    .catch(err => {
        console.error('Erro ao ligar ao MongoDB:', err);
    });