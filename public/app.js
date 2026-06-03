const API = 'http://localhost:3000';
let token = localStorage.getItem('token') || null; // Guarda o token para não deslogar ao dar F5

// Função auxiliar para simplificar os headers com o Token automático
function obterHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

// Atualiza o estado visual do login na barra superior
function atualizarInterfaceAuth() {
    const formLogin = document.getElementById('form-login');
    const btnLogout = document.getElementById('btn-logout');
    const statusText = document.getElementById('auth-status');

    if (token) {
        formLogin.classList.add('escondido');
        btnLogout.classList.remove('escondido');
        statusText.innerText = "🔒 Autenticado com sucesso.";
    } else {
        formLogin.classList.remove('escondido');
        btnLogout.classList.add('escondido');
        statusText.innerText = "🔑 Não autenticado. Faz login para operar.";
    }
}

// Execução do Login
document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        const res = await fetch(`${API}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: document.getElementById('login-email').value,
                password: document.getElementById('login-password').value
            })
        });
        const dados = await res.json();
        if (res.ok && dados.token) {
            token = dados.token;
            localStorage.setItem('token', token);
            atualizarInterfaceAuth();
            alert('Login efetuado!');
            // Recarrega a secção ativa agora com o token funcional
            const secaoAtiva = document.querySelector('.secao:not(.escondido)').id.replace('secao-', '');
            mostrarSecao(secaoAtiva);
        } else {
            alert(dados.erro || 'Credenciais inválidas');
        }
    } catch (err) {
        alert('Erro ao ligar ao servidor.');
    }
});

function logout() {
    token = null;
    localStorage.removeItem('token');
    atualizarInterfaceAuth();
    alert('Sessão encerrada.');
    location.reload();
}

// Navegação entre secções
function mostrarSecao(nome) {
    document.querySelectorAll('.secao').forEach(s => s.classList.add('escondido'));
    document.getElementById(`secao-${nome}`).classList.remove('escondido');

    const loaders = {
        ervas: carregarErvas,
        planos: carregarPlanos,
        lotes: carregarLotes,
        tarefas: carregarTarefas,
        medicoes: carregarMedicoes,
        alertas: carregarAlertas,
        utilizadores: carregarUtilizadores,
        logs: carregarLogs
    };
    if (loaders[nome]) loaders[nome]();
}

// ─── ERVAS AROMÁTICAS ───────────────────────────────────────
async function carregarErvas() {
    const res = await fetch(`${API}/ervas-aromaticas`, { headers: obterHeaders() });
    const ervas = await res.json();
    const lista = document.getElementById('lista-ervas');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${ervas.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = ervas.map(e => `
        <div class="card">
            <div class="card-info">
                <strong>${e.nome}</strong>
                <p>${e.especie}</p>
                <p>${e.descricao || ''}</p>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('ervas-aromaticas', '${e._id}', carregarErvas)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-erva').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/ervas-aromaticas`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            nome: document.getElementById('erva-nome').value,
            especie: document.getElementById('erva-especie').value,
            descricao: document.getElementById('erva-descricao').value
        })
    });
    e.target.reset();
    carregarErvas();
});

// ─── PLANOS DE CULTIVO ──────────────────────────────────────
async function carregarPlanos() {
    const res = await fetch(`${API}/planos-cultivo`, { headers: obterHeaders() });
    const planos = await res.json();
    const lista = document.getElementById('lista-planos');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${planos.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = planos.map(p => `
        <div class="card">
            <div class="card-info">
                <strong>${p.nome}</strong>
                <p>Tipo: ${p.tipo} | Duração: ${p.duracaoDias} dias</p>
                <p>Temp: ${p.temperaturaMin ?? '-'}°C – ${p.temperaturaMax ?? '-'}°C | Humidade: ${p.humidadeMin ?? '-'}% – ${p.humidadeMax ?? '-'}%</p>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('planos-cultivo', '${p._id}', carregarPlanos)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-plano').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/planos-cultivo`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            ervaAromaticaId: document.getElementById('plano-ervaId').value,
            nome: document.getElementById('plano-nome').value,
            tipo: document.getElementById('plano-tipo').value,
            duracaoDias: parseInt(document.getElementById('plano-duracao').value),
            temperaturaMin: parseFloat(document.getElementById('plano-tempMin').value) || undefined,
            temperaturaMax: parseFloat(document.getElementById('plano-tempMax').value) || undefined,
            humidadeMin: parseFloat(document.getElementById('plano-humMin').value) || undefined,
            humidadeMax: parseFloat(document.getElementById('plano-humMax').value) || undefined,
            planoRega: document.getElementById('plano-rega').value || undefined,
            planoFertilizacao: document.getElementById('plano-fertilizacao').value || undefined
        })
    });
    e.target.reset();
    carregarPlanos();
});

// ─── LOTES DE CULTIVO ───────────────────────────────────────
async function carregarLotes() {
    const res = await fetch(`${API}/lotes-cultivo`, { headers: obterHeaders() });
    const lotes = await res.json();
    const lista = document.getElementById('lista-lotes');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${lotes.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = lotes.map(l => `
        <div class="card">
            <div class="card-info">
                <strong>${l.localizacao || 'Sem localização'}</strong>
                <p>Início: ${new Date(l.dataInicio).toLocaleDateString('pt-PT')}</p>
                <span class="badge badge-${l.estado}">${l.estado}</span>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('lotes-cultivo', '${l._id}', carregarLotes)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-lote').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/lotes-cultivo`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            planoCultivoId: document.getElementById('lote-planoId').value,
            dataInicio: document.getElementById('lote-dataInicio').value,
            dataFimPrevista: document.getElementById('lote-dataFimPrevista').value || undefined,
            estado: document.getElementById('lote-estado').value,
            localizacao: document.getElementById('lote-localizacao').value || undefined
        })
    });
    e.target.reset();
    carregarLotes();
});

// ─── TAREFAS ────────────────────────────────────────────────
async function carregarTarefas() {
    const res = await fetch(`${API}/tarefas`, { headers: obterHeaders() });
    const tarefas = await res.json();
    const lista = document.getElementById('lista-tarefas');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${tarefas.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = tarefas.map(t => `
        <div class="card">
            <div class="card-info">
                <strong>${t.descricao}</strong>
                <p>Tipo: ${t.tipo} | Data prevista: ${new Date(t.dataPrevista).toLocaleDateString('pt-PT')}</p>
                <span class="badge badge-${t.estado}">${t.estado}</span>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('tarefas', '${t._id}', carregarTarefas)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-tarefa').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/tarefas`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            loteCultivoId: document.getElementById('tarefa-loteId').value,
            tipo: document.getElementById('tarefa-tipo').value,
            descricao: document.getElementById('tarefa-descricao').value,
            dataPrevista: document.getElementById('tarefa-dataPrevista').value,
            estado: document.getElementById('tarefa-estado').value
        })
    });
    e.target.reset();
    carregarTarefas();
});

// ─── MEDIÇÕES AMBIENTAIS ────────────────────────────────────
async function carregarMedicoes() {
    const res = await fetch(`${API}/medicoes-ambientais`, { headers: obterHeaders() });
    const medicoes = await res.json();
    const lista = document.getElementById('lista-medicoes');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${medicoes.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = medicoes.map(m => `
        <div class="card">
            <div class="card-info">
                <strong>${new Date(m.dataHora).toLocaleString('pt-PT')}</strong>
                <p>🌡️ ${m.temperatura}°C | 💧 ${m.humidade}% | ☀️ ${m.luminosidade} lux</p>
                <p>${m.observacao || ''}</p>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('medicoes-ambientais', '${m._id}', carregarMedicoes)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-medicao').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/medicoes-ambientais`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            loteCultivoId: document.getElementById('medicao-loteId').value,
            temperatura: parseFloat(document.getElementById('medicao-temperatura').value),
            humidade: parseFloat(document.getElementById('medicao-humidade').value),
            luminosidade: parseFloat(document.getElementById('medicao-luminosidade').value),
            dataHora: document.getElementById('medicao-dataHora').value,
            observacao: document.getElementById('medicao-observacao').value || undefined
        })
    });
    e.target.reset();
    carregarMedicoes();
});

// ─── ALERTAS ────────────────────────────────────────────────
async function carregarAlertas() {
    const res = await fetch(`${API}/alertas`, { headers: obterHeaders() });
    const alertas = await res.json();
    const lista = document.getElementById('lista-alertas');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${alertas.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = alertas.map(a => `
        <div class="card">
            <div class="card-info">
                <strong>${a.mensagem}</strong>
                <p>${new Date(a.dataHora).toLocaleString('pt-PT')}</p>
                <span class="badge badge-${a.nivel}">${a.nivel}</span>
                <span class="badge badge-${a.estado}">${a.estado}</span>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('alertas', '${a._id}', carregarAlertas)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-alerta').addEventListener('submit', async (e) => {
    e.preventDefault();
    await fetch(`${API}/alertas`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            loteCultivoId: document.getElementById('alerta-loteId').value,
            mensagem: document.getElementById('alerta-mensagem').value,
            nivel: document.getElementById('alerta-nivel').value,
            estado: document.getElementById('alerta-estado').value,
            justificacao: document.getElementById('alerta-justificacao').value || undefined,
            dataHora: document.getElementById('alerta-dataHora').value
        })
    });
    e.target.reset();
    carregarAlertas();
});

// ─── UTILIZADORES (REGISTO) ─────────────────────────────────
async function carregarUtilizadores() {
    const res = await fetch(`${API}/utilizadores`, { headers: obterHeaders() });
    const utilizadores = await res.json();
    const lista = document.getElementById('lista-utilizadores');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${utilizadores.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = utilizadores.map(u => `
        <div class="card">
            <div class="card-info">
                <strong>${u.nome}</strong>
                <p>${u.email}</p>
                <span class="badge badge-ativo">${u.tipo}</span>
            </div>
            <div class="card-acoes">
                <button class="btn-eliminar" onclick="eliminar('utilizadores', '${u._id}', carregarUtilizadores)">Eliminar</button>
            </div>
        </div>
    `).join('');
}

document.getElementById('form-utilizador').addEventListener('submit', async (e) => {
    e.preventDefault();
    // Bate na rota de registo configurada no backend
    const res = await fetch(`${API}/auth/registo`, {
        method: 'POST',
        headers: obterHeaders(),
        body: JSON.stringify({
            nome: document.getElementById('utilizador-nome').value,
            email: document.getElementById('utilizador-email').value,
            password: document.getElementById('utilizador-password').value,
            tipo: document.getElementById('utilizador-tipo').value
        })
    });

    if (res.ok) {
        alert('Utilizador criado com sucesso!');
        e.target.reset();
        carregarUtilizadores();
    } else {
        const dados = await res.json();
        alert(dados.erro || 'Erro ao criar utilizador.');
    }
});

// ─── LOGS DE AUDITORIA ──────────────────────────────────────
async function carregarLogs() {
    const res = await fetch(`${API}/logs-auditoria`, { headers: obterHeaders() });
    const logs = await res.json();
    const lista = document.getElementById('lista-logs');
    if (!res.ok) return lista.innerHTML = `<p style="color:red">${logs.erro || 'Erro ao carregar.'}</p>`;

    lista.innerHTML = logs.length === 0
        ? '<p style="color:#888">Sem logs registados.</p>'
        : logs.map(l => `
            <div class="card">
                <div class="card-info">
                    <strong>${l.acao}</strong>
                    <p>Entidade: ${l.entidade}</p>
                    <p>Utilizador (ID): ${l.utilizadorId || 'Sistema'}</p>
                    <p>${new Date(l.dataHora).toLocaleString('pt-PT')}</p>
                </div>
            </div>
        `).join('');
}

// ─── FUNÇÃO GENÉRICA DE ELIMINAR ────────────────────────────
async function eliminar(recurso, id, callback) {
    if (!confirm('Tens a certeza que queres eliminar?')) return;
    const res = await fetch(`${API}/${recurso}/${id}`, {
        method: 'DELETE',
        headers: obterHeaders()
    });
    if (res.ok) {
        callback();
    } else {
        const dados = await res.json();
        alert(dados.erro || 'Sem permissões suficientes.');
    }
}

// Inicialização
atualizarInterfaceAuth();
mostrarSecao('ervas');