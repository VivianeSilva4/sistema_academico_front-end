// Seleciona os botões das abas
const tabClassificacao = document.getElementById('tab-classificacao');
const tabResultados = document.getElementById('tab-resultados');
const tabEventos = document.getElementById('tab-eventos');
const tabEsportes = document.getElementById('tab-esportes');
const tabGerenciamento = document.getElementById('tab-gerenciamento'); // Botão da aba Gerenciamento de Torneio

// Seleciona os conteúdos das abas
const contentClassificacao = document.getElementById('content-classificacao');
const contentResultados = document.getElementById('content-resultados');
const contentEventos = document.getElementById('content-eventos');
const contentEsportes = document.getElementById('content-esportes');
const contentGerenciamento = document.getElementById('content-gerenciamento'); // Conteúdo da aba Gerenciamento de Torneio

// Adiciona verificação de null para elementos cruciais no início
if (!tabClassificacao || !tabResultados || !tabEventos || !tabEsportes || !tabGerenciamento ||
    !contentClassificacao || !contentResultados || !contentEventos || !contentEsportes || !contentGerenciamento) {
    console.error("ERRO CRÍTICO: Um ou mais elementos essenciais das abas não foram encontrados no HTML. Verifique se todos os IDs estão corretos.");
}

// Variáveis para as APIs
const BASE_URL = 'http://localhost:8080';

const classificacaoAPI_URL = `${BASE_URL}/api/classificacao/todos`;
const resultadosAPI_URL = `${BASE_URL}/v4/api/lista`;
const eventosAPI_URL = `${BASE_URL}/v6/api/lista`;
const urlEsportesLista = `${BASE_URL}/v5/api/lista`;

// URLs para Gerenciamento de Torneio
const urlGerarGrupos = `${BASE_URL}/v8/api/gerarGrupos`;
const urlBuscarGrupo = `${BASE_URL}/v8/api`;
const urlListarGrupos = `${BASE_URL}/v8/api/lista`;
const urlApagarGrupo = `${BASE_URL}/v8/api`;

const urlGerarJogosGrupos = `${BASE_URL}/v4/api/jogos/gerar`;

const urlBuscarJogo = `${BASE_URL}/v4/api`;
const urlListarJogos = `${BASE_URL}/v4/api/lista`;
const urlApagarJogo = `${BASE_URL}/v4/api`;
const urlRegistrarResultado = `${BASE_URL}/v4/api/jogos`;

const urlGerarFaseEliminatoria = `${BASE_URL}/v9/api/gerarFaseEliminatoria`;
const urlGerarSemifinalChaveCheia = `${BASE_URL}/v9/api/semifinal/chave-cheia`;
const urlGerarSemifinalChaveNaoCheia = `${BASE_URL}/v9/api/semifinal/chave-nao-cheia`;
const urlGerarFinal = `${BASE_URL}/v9/api/final`;
const urlObterVencedorTorneio = `${BASE_URL}/v9/api/vencedor-torneio`;


// Elementos globais para mensagens e contêineres
const messageBox = document.getElementById('message-box');
const tabelasContainer = document.getElementById('tabelas-container');
const resultadosList = document.getElementById('resultados-list');
const eventosList = document.getElementById('eventos-list');

const loadingClassificacao = document.getElementById('loading-classificacao');
const loadingResultados = document.getElementById('loading-resultados');
const loadingEventos = document.getElementById('loading-eventos');

// Elementos para a lista de esportes na aba de esportes
const esportesListaContainer = document.getElementById('esportes-lista-container');
const loadingEsportes = document.getElementById('loading-esportes');


// Elementos específicos da aba de Gerenciamento de Torneio
const eventoIdGruposSelect = document.getElementById('eventoId-grupos');
const grupoIdInput = document.getElementById('grupoId');
const grupoDetalhesDiv = document.getElementById('grupo-detalhes');

const jogoIdBuscaInput = document.getElementById('jogoId-busca');
const jogoDetalhesDiv = document.getElementById('jogo-detalhes');

const jogoIdResultadoInput = document.getElementById('jogoId-resultado');
const placarEquipe1ResultadoInput = document.getElementById('placarEquipe1-resultado');
const placarEquipe2ResultadoInput = document.getElementById('placarEquipe2-resultado');
const dataJogoResultadoInput = document.getElementById('dataJogo-resultado');
const horarioJogoResultadoInput = document.getElementById('horarioJogo-resultado');
const woAResultadoCheckbox = document.getElementById('woA-resultado');
const woBResultadoCheckbox = document.getElementById('woB-resultado');
const finalizadoResultadoCheckbox = document.getElementById('finalizado-resultado');

const eventoIdEliminatoriaSelect = document.getElementById('eventoId-eliminatoria');
const eventoIdSemifinalSelect = document.getElementById('eventoId-semifinal');
const eventoIdFinalSelect = document.getElementById('eventoId-final');
const eventoIdVencedorSelect = document.getElementById('eventoId-vencedor');
const vencedorTorneioDiv = document.getElementById('vencedor-torneio');

const eventoIdJogosGruposSelect = document.getElementById('eventoId-jogos-grupos');
const btnGerarJogosGrupos = document.getElementById('btn-gerar-jogos-grupos');


// Função para exibir mensagens ao usuário
function showMessage(message, type = 'success') {
    if (messageBox) {
        messageBox.textContent = message;
        messageBox.classList.remove('success', 'error');
        messageBox.classList.add(type);
        messageBox.style.display = 'block';
        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 5000);
    } else {
        console.warn("Elemento 'messageBox' não encontrado. Mensagem: " + message);
    }
}

// Funções para mostrar/esconder indicadores de carregamento
function showLoading(element) {
    if (element) element.style.display = 'block';
}

function hideLoading(element) {
    if (element) element.style.display = 'none';
}

// Função genérica para buscar dados da API
async function makeApiCall(url, options, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            console.log(`[makeApiCall] Tentando buscar: ${url} (tentativa ${i + 1}/${retries})`);
            const response = await fetch(url, options);
            if (!response.ok) {
                let errorDetails = `Erro na API: ${response.status} ${response.statusText}`;
                try {
                    const errorJson = await response.json();
                    errorDetails += ` - Detalhes: ${JSON.stringify(errorJson)}`;
                    if (errorJson.message) {
                        throw new Error(errorJson.message);
                    } else if (errorJson.error) {
                        throw new Error(errorJson.error);
                    } else {
                        throw new Error("Ocorreu um erro no servidor. Por favor, tente novamente.");
                    }
                } catch (jsonError) {
                    const errorText = await response.text();
                    errorDetails += ` - Resposta bruta: ${errorText}`;
                    throw new Error("Ocorreu um erro no servidor. Por favor, tente novamente.");
                }
            }
            return await response.text();
        } catch (error) {
            console.error(`[makeApiCall] Erro na requisição para ${url}:`, error.message);

            if (i < retries - 1) {
                await new Promise(res => setTimeout(res, delay));
                delay *= 2;
            } else {
                if (error.message.includes("Failed to fetch")) {
                    throw new Error(`Não foi possível conectar ao backend em ${BASE_URL}. Por favor, verifique se o seu servidor Spring Boot está a correr e se as configurações de CORS permitem o acesso a partir desta origem.`);
                } else {
                    throw new Error(error.message || `Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.`);
                }
            }
        }
    }
}

// Funções para renderizar tabelas
function renderGroupsTable(groups, containerElement) {
    if (!containerElement) {
        console.error("Elemento contêiner para a tabela de grupos não encontrado.");
        return;
    }
    containerElement.innerHTML = '';
    containerElement.style.display = 'block';

    if (!groups || groups.length === 0) {
        containerElement.innerHTML = '<p class="table-message">Nenhum grupo encontrado.</p>';
        return;
    }

    const table = document.createElement('table');
    table.classList.add('custom-table', 'full-width-table'); 
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th class="custom-th">ID</th>
            <th class="custom-th">Nome</th>
            <th class="custom-th">Evento</th>
        </tr>
    `;
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    tbody.classList.add('custom-tbody');
    groups.forEach(group => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td class="custom-td">${group.id || 'N/A'}</td>
            <td class="custom-td">${group.nome || 'N/A'}</td>
            <td class="custom-td">${group.evento || 'N/A'}</td>
        `;
    });
    table.appendChild(tbody);
    containerElement.appendChild(table);
}

function renderIndividualGameOrGamesTable(games, containerElement) {
    if (!containerElement) {
        console.error("Elemento contêiner para a tabela de jogos não encontrado.");
        return;
    }
    containerElement.innerHTML = '';
    containerElement.style.display = 'block';

    let gamesArray = Array.isArray(games) ? games : [games];

    if (!gamesArray || gamesArray.length === 0) {
        containerElement.innerHTML = '<p class="table-message">Nenhum jogo encontrado.</p>';
        return;
    }

    const table = document.createElement('table');
    table.classList.add('custom-table', 'full-width-table'); 
    const thead = document.createElement('thead');
    thead.innerHTML = `
        <tr>
            <th class="custom-th">ID</th>
            <th class="custom-th">Equipe A</th>
            <th class="custom-th">Equipe B</th>
            <th class="custom-th">Grupo</th>
            <th class="custom-th">Fase</th>
            <th class="custom-th">Placar</th>
            <th class="custom-th">Data</th>
            <th class="custom-th">Horário</th>
            <th class="custom-th">WO A</th>
            <th class="custom-th">WO B</th>
            <th class="custom-th">Finalizado</th>
            <th class="custom-th">Árbitro</th>
        </tr>
    `;
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    tbody.classList.add('custom-tbody');
    gamesArray.forEach(game => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td class="custom-td">${game.id || 'N/A'}</td>
            <td class="custom-td">${game.equipeA || 'N/A'}</td>
            <td class="custom-td">${game.equipeB || 'N/A'}</td>
            <td class="custom-td">${game.grupo || 'N/A'}</td>
            <td class="custom-td">${game.fase || 'N/A'}</td>
            <td class="custom-td">${game.placaA !== undefined && game.placaB !== undefined ? `${game.placaA} - ${game.placaB}` : 'N/A'}</td>
            <td class="custom-td">${game.dataJogo || 'N/A'}</td>
            <td class="custom-td">${game.horarioJogo || 'N/A'}</td>
            <td class="custom-td">${game.woA ? 'Sim' : 'Não'}</td>
            <td class="custom-td">${game.woB ? 'Sim' : 'Não'}</td>
            <td class="custom-td">${game.finalizado ? 'Sim' : 'Não'}</td>
            <td class="custom-td">${game.arbitro || 'N/A'}</td>
        `;
    });
    table.appendChild(tbody);
    containerElement.appendChild(table);
}

// Funções para popular selects de evento na aba de Gerenciamento de Torneio
async function fetchAndPopulateEvents() {
    console.log("[fetchAndPopulateEvents] Iniciando a busca e população dos selects de evento.");
    const eventSelects = [
        eventoIdGruposSelect,
        eventoIdEliminatoriaSelect,
        eventoIdSemifinalSelect,
        eventoIdFinalSelect,
        eventoIdVencedorSelect,
        eventoIdJogosGruposSelect
    ];

    eventSelects.forEach(select => {
        if (select) {
            select.innerHTML = '<option value="">Carregando Eventos...</option>';
        } else {
            console.warn(`[fetchAndPopulateEvents] Um dos selects de evento não foi encontrado: ${select}.`);
        }
    });

    try {
        const responseText = await makeApiCall(eventosAPI_URL, { method: 'GET' });
        const events = JSON.parse(responseText);
        console.log("[fetchAndPopulateEvents] Eventos carregados:", events);

        eventSelects.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Selecione um Evento</option>';
                if (events && events.length > 0) {
                    events.forEach(event => {
                        const option = document.createElement('option');
                        option.value = event.id;
                        option.textContent = event.nome || `Evento ID ${event.id}`;
                        select.appendChild(option);
                    });
                } else {
                    const option = document.createElement('option');
                    option.value = '';
                    option.textContent = 'Nenhum evento disponível';
                    option.disabled = true;
                    select.appendChild(option);
                }
            }
        });
        console.log("[fetchAndPopulateEvents] Selects de evento populados com sucesso.");
    } catch (error) {
        console.error("[fetchAndPopulateEvents] Erro ao carregar ou popular eventos:", error);
        showMessage(`Erro ao carregar eventos: ${error.message}`, 'error');
        eventSelects.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Erro ao carregar eventos</option>';
            }
        });
    }
}

// Funções de popular as abas
async function popularTabelasPorGrupo() {
    showLoading(loadingClassificacao);
    if (tabelasContainer) {
        tabelasContainer.innerHTML = '';
    } else {
        console.warn("Elemento 'tabelasContainer' não encontrado.");
        hideLoading(loadingClassificacao);
        return;
    }
    try {
        const responseText = await makeApiCall(classificacaoAPI_URL, { method: 'GET' });
        const dadosPorGrupo = JSON.parse(responseText);
        for (const [nomeGrupo, dadosClassificacao] of Object.entries(dadosPorGrupo)) {
            const tabelaDiv = document.createElement('div');
            tabelaDiv.classList.add('tabela-grupo-card');
            const tituloGrupo = document.createElement('h2');
            tituloGrupo.textContent = nomeGrupo;
            tabelaDiv.appendChild(tituloGrupo);
            const tabela = document.createElement('table');
            tabela.classList.add('classificacao-table');
            tabela.innerHTML = `
                <thead>
                    <tr>
                        <th class="posicao-th">#</th>
                        <th class="equipe-th">Equipe</th>
                        <th class="pontos-th">PTS</th>
                        <th class="th-small">VIT</th>
                        <th class="th-small">DER</th>
                        <th class="th-small">EMP</th>
                        <th class="th-small">SG</th>
                    </tr>
                </thead>
                <tbody></tbody>
            `;
            const tbody = tabela.querySelector('tbody');
            dadosClassificacao.forEach((item, index) => {
                const novaLinha = document.createElement('tr');
                novaLinha.innerHTML = `
                    <td class="posicao-td">${index + 1}</td>
                    <td class="equipe-td">${item.nomeEquipe}</td>
                    <td class="pontos-td">${item.pontos}</td>
                    <td class="td-small">${item.vitorias}</td>
                    <td class="td-small">${item.derrotas}</td>
                    <td class="td-small">${item.empates}</td>
                    <td class="td-small">${item.saldoGols}</td>
                `;
                tbody.appendChild(novaLinha);
            });
            tabelaDiv.appendChild(tabela);
            tabelasContainer.appendChild(tabelaDiv);
        }
        hideLoading(loadingClassificacao);
    } catch (error) {
        console.error("Erro ao carregar dados da API de classificação:", error);
        if (tabelasContainer) {
            tabelasContainer.innerHTML = `<p class="error-message">Não foi possível carregar a classificação. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        }
        hideLoading(loadingClassificacao);
    }
}

async function popularResultadosDosJogos() {
    showLoading(loadingResultados);
    if (resultadosList) {
        resultadosList.innerHTML = '';
    } else {
        console.warn("Elemento 'resultadosList' não encontrado.");
        hideLoading(loadingResultados);
        return;
    }
    try {
        const responseText = await makeApiCall(urlListarJogos, { method: 'GET' });
        const jogos = JSON.parse(responseText);
        if (jogos.length === 0) {
            if (resultadosList) resultadosList.innerHTML = `<p class="loading-indicator">Nenhum resultado de jogo disponível.</p>`;
        } else {
            jogos.forEach(jogo => {
                const dataJogo = jogo.dataJogo ? new Date(jogo.dataJogo).toLocaleDateString('pt-BR') : 'Data Indefinida';
                const horarioJogo = jogo.horarioJogo || 'Hora Indefinida';
                const faseJogo = jogo.fase || 'Fase Indefinida';
                const statusText = jogo.finalizado ? 'Finalizado' : 'Agendado';
                const statusClass = jogo.finalizado ? 'finished' : 'scheduled';
                const equipeA = jogo.equipeA || 'Time A Desconhecido';
                const equipeB = jogo.equipeB || 'Time B Desconhecido';
                const placaA = jogo.placaA !== undefined ? jogo.placaA : '?';
                const placaB = jogo.placaB !== undefined ? jogo.placaB : '?';
                let scoreDisplay = `${placaA} x ${placaB}`;
                let scoreColorClass = '';
                if (jogo.finalizado) {
                    if (placaA > placaB) {
                        scoreColorClass = 'score-highlight';
                    } else if (placaA < placaB) {
                        scoreColorClass = 'score-loss';
                    } else {
                        scoreColorClass = 'score-draw';
                    }
                }
                const resultItem = `
                    <div class="result-item">
                        <p class="result-item-date">${dataJogo} - ${horarioJogo}</p>
                        <p class="result-item-fase">${faseJogo}</p>
                        <p class="result-item-score">
                            ${equipeA} <span class="${scoreColorClass}">${scoreDisplay}</span> ${equipeB}
                        </p>
                        <span class="status-badge ${statusClass}">
                            ${statusText}
                        </span>
                    </div>
                `;
                if (resultadosList) resultadosList.insertAdjacentHTML('beforeend', resultItem);
            });
        }
        hideLoading(loadingResultados);
    } catch (error) {
        console.error("Erro ao carregar dados da API de resultados:", error);
        if (resultadosList) {
            resultadosList.innerHTML = `<p class="error-message">Não foi possível carregar os resultados. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        }
        hideLoading(loadingResultados);
    }
}

async function popularEventos() {
    showLoading(loadingEventos);
    if (eventosList) {
        eventosList.innerHTML = '';
    } else {
        console.warn("Elemento 'eventosList' não encontrado.");
        hideLoading(loadingEventos);
        return;
    }
    try {
        const responseText = await makeApiCall(eventosAPI_URL, { method: 'GET' });
        const eventos = JSON.parse(responseText);
        if (eventos.length === 0) {
            if (eventosList) eventosList.innerHTML = `<p class="loading-indicator">Nenhum evento disponível.</p>`;
        } else {
            eventos.forEach(event => {
                const dataEvento = event.data ? new Date(event.data).toLocaleDateString('pt-BR') : 'Data Indefinida';
                const horarioEvento = event.horario || 'Hora Indefinida';
                const nivelEvento = event.nivel || 'Nível Indefinido';
                const esporteEvento = event.esporte || 'Esporte Indefinido';
                const eventItem = `
                    <div class="event-item">
                        <p class="event-item-name">${event.nome || 'Nome do Evento Indefinido'}</p>
                        <p class="event-item-detail"><strong>Data:</strong> ${dataEvento}</p>
                        <p class="event-item-detail"><strong>Horário:</strong> ${horarioEvento}</p>
                        <p class="event-item-detail"><strong>Nível:</strong> ${nivelEvento}</p>
                        <p class="event-item-detail"><strong>Esporte:</strong> ${esporteEvento}</p>
                    </div>
                `;
                if (eventosList) eventosList.insertAdjacentHTML('beforeend', eventItem);
            });
        }
        hideLoading(loadingEventos);
    } catch (error) {
        console.error("Erro ao carregar dados da API de eventos:", error);
        if (eventosList) {
            eventosList.innerHTML = `<p class="error-message">Não foi possível carregar os eventos. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        }
        hideLoading(loadingEventos);
    }
}

// Funções para popular a lista de esportes
async function popularListaEsportes() {
    showLoading(loadingEsportes);
    if (esportesListaContainer) {
        esportesListaContainer.innerHTML = '';
    } else {
        console.warn("Elemento 'esportesListaContainer' não encontrado.");
        hideLoading(loadingEsportes);
        return;
    }

    try {
        const esportes = await makeApiCall(urlEsportesLista, { method: 'GET' });
        const parsedEsportes = JSON.parse(esportes);

        if (parsedEsportes.length === 0) {
            esportesListaContainer.innerHTML = `<p class="loading-indicator">Nenhum esporte cadastrado.</p>`;
        } else {
            const table = document.createElement('table');
            table.classList.add('classificacao-table');
            table.innerHTML = `
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>Mín. Atletas</th>
                        <th>Máx. Atletas</th>
                    </tr>
                </thead>
                <tbody></tbody>
            `;
            const tbody = table.querySelector('tbody');

            parsedEsportes.forEach(esporte => {
                const row = tbody.insertRow();
                row.innerHTML = `
                    <td>${esporte.id || 'N/A'}</td>
                    <td>${esporte.nome || 'N/A'}</td>
                    <td>${esporte.minimoDeAtleta !== undefined ? esporte.minimoDeAtleta : 'N/A'}</td>
                    <td>${esporte.maximoDeAtleta !== undefined ? esporte.maximoDeAtleta : 'N/A'}</td>
                `;
            });
            esportesListaContainer.appendChild(table);
        }
        hideLoading(loadingEsportes);
    } catch (error) {
        console.error("Erro ao carregar lista de esportes:", error);
        esportesListaContainer.innerHTML = `<p class="error-message">Não foi possível carregar a lista de esportes. Erro: ${error.message}</p>`;
        hideLoading(loadingEsportes);
    }
}


// Event Listeners para as abas
if (tabClassificacao) tabClassificacao.addEventListener('click', () => showTabContent('classificacao'));
if (tabResultados) tabResultados.addEventListener('click', () => showTabContent('resultados'));
if (tabEventos) tabEventos.addEventListener('click', () => showTabContent('eventos'));
if (tabEsportes) tabEsportes.addEventListener('click', () => showTabContent('esportes')); // Listener para a aba Esportes
if (tabGerenciamento) tabGerenciamento.addEventListener('click', () => showTabContent('gerenciamento'));

// Função para mostrar o conteúdo da aba selecionada
function showTabContent(tabId) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
        button.classList.add('inactive');
    });

    let targetContent;
    let targetButton;

    if (tabId === 'classificacao') {
        targetContent = contentClassificacao;
        targetButton = tabClassificacao;
        popularTabelasPorGrupo();
    } else if (tabId === 'resultados') {
        targetContent = contentResultados;
        targetButton = tabResultados;
        popularResultadosDosJogos();
    } else if (tabId === 'eventos') {
        targetContent = contentEventos;
        targetButton = tabEventos;
        popularEventos();
    } else if (tabId === 'esportes') { // Lógica para a aba Esportes
        targetContent = contentEsportes;
        targetButton = tabEsportes;
        popularListaEsportes(); // Chama a função para popular a lista de esportes
    } else if (tabId === 'gerenciamento') {
        targetContent = contentGerenciamento;
        targetButton = tabGerenciamento;
        fetchAndPopulateEvents(); // Popula os selects de evento nesta aba
    }

    if (targetContent && targetButton) {
        targetContent.classList.add('active');
        targetButton.classList.remove('inactive');
        targetButton.classList.add('active');
    } else {
        console.error(`Target content or button not found for tabId: ${tabId}. Check HTML IDs.`);
    }
}

// Carrega os dados iniciais ao carregar a página
document.addEventListener('DOMContentLoaded', async () => {
    showTabContent('classificacao'); // Mostra a aba de classificação por padrão
});

// Event Listeners para os botões de Gerenciamento de Torneio
if (document.getElementById('btn-gerar-grupos')) {
    document.getElementById('btn-gerar-grupos').addEventListener('click', async () => {
        const eventoId = eventoIdGruposSelect ? eventoIdGruposSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar grupos.', 'error'); return; }
        try {
            await makeApiCall(`${urlGerarGrupos}/${eventoId}`, { method: 'POST' });
            showMessage('Fase de grupos gerada com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar grupos: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-grupos' não encontrado."); }

if (document.getElementById('btn-buscar-grupo')) {
    document.getElementById('btn-buscar-grupo').addEventListener('click', async () => {
        const grupoId = grupoIdInput ? grupoIdInput.value : '';
        if (!grupoId) { showMessage('Insira o ID do grupo para buscar.', 'error'); return; }
        try {
            const response = await makeApiCall(`${urlBuscarGrupo}/${grupoId}`, { method: 'GET' });
            const data = JSON.parse(response);
            renderGroupsTable([data], grupoDetalhesDiv);
            showMessage('Grupo encontrado!', 'success');
        } catch (error) { showMessage(`Erro ao buscar grupo: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-buscar-grupo' não encontrado."); }

if (document.getElementById('btn-listar-grupos')) {
    document.getElementById('btn-listar-grupos').addEventListener('click', async () => {
        try {
            const response = await makeApiCall(urlListarGrupos, { method: 'GET' });
            const data = JSON.parse(response);
            renderGroupsTable(data, grupoDetalhesDiv);
            showMessage('Grupos listados com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao listar grupos: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-listar-grupos' não encontrado."); }

if (document.getElementById('btn-apagar-grupo')) {
    document.getElementById('btn-apagar-grupo').addEventListener('click', async () => {
        const grupoId = grupoIdInput ? grupoIdInput.value : '';
        if (!grupoId) { showMessage('Insira o ID do grupo para apagar.', 'error'); return; }
        try {
            await makeApiCall(`${urlApagarGrupo}/${grupoId}`, { method: 'DELETE' });
            showMessage('Grupo apagado com sucesso!', 'success');
            if (grupoDetalhesDiv) grupoDetalhesDiv.style.display = 'none';
        } catch (error) { showMessage(`Erro ao apagar grupo: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-apagar-grupo' não encontrado."); }

// Event Listener para Gerar Jogos da Fase de Grupos
if (btnGerarJogosGrupos) {
    btnGerarJogosGrupos.addEventListener('click', async () => {
        const eventoId = eventoIdJogosGruposSelect ? eventoIdJogosGruposSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar os jogos da fase de grupos.', 'error'); return; }

        const payload = { evento: parseInt(eventoId) };

        try {
            await makeApiCall(urlGerarJogosGrupos, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            showMessage('Jogos da fase de grupos gerados com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar jogos da fase de grupos: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-jogos-grupos' não encontrado."); }


if (document.getElementById('btn-buscar-jogo')) {
    document.getElementById('btn-buscar-jogo').addEventListener('click', async () => {
        const jogoId = jogoIdBuscaInput ? jogoIdBuscaInput.value : '';
        if (!jogoId) { showMessage('Insira o ID do jogo para buscar.', 'error'); return; }
        try {
            const response = await makeApiCall(`${urlBuscarJogo}/${jogoId}`, { method: 'GET' });
            const data = JSON.parse(response);
            renderIndividualGameOrGamesTable(data, jogoDetalhesDiv);
            showMessage('Jogo encontrado com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao buscar jogo: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-buscar-jogo' não encontrado."); }

if (document.getElementById('btn-listar-jogos')) {
    document.getElementById('btn-listar-jogos').addEventListener('click', async () => {
        try {
            const response = await makeApiCall(urlListarJogos, { method: 'GET' });
            const data = JSON.parse(response);
            renderIndividualGameOrGamesTable(data, jogoDetalhesDiv);
            showMessage('Jogos listados com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao listar jogos: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-listar-jogos' não encontrado."); }

if (document.getElementById('btn-apagar-jogo')) {
    document.getElementById('btn-apagar-jogo').addEventListener('click', async () => {
        const jogoId = jogoIdBuscaInput ? jogoIdBuscaInput.value : '';
        if (!jogoId) { showMessage('Insira o ID do jogo para apagar.', 'error'); return; }
        try {
            await makeApiCall(`${urlApagarJogo}/${jogoId}`, { method: 'DELETE' });
            showMessage('Jogo apagado com sucesso!', 'success');
            if (jogoDetalhesDiv) jogoDetalhesDiv.style.display = 'none';
        } catch (error) { showMessage(`Erro ao apagar jogo: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-apagar-jogo' não encontrado."); }

if (document.getElementById('btn-registrar-resultado')) {
    document.getElementById('btn-registrar-resultado').addEventListener('click', async () => {
        const jogoId = jogoIdResultadoInput ? jogoIdResultadoInput.value : '';
        const placarEquipe1 = placarEquipe1ResultadoInput ? placarEquipe1ResultadoInput.value : '';
        const placarEquipe2 = placarEquipe2ResultadoInput ? placarEquipe2ResultadoInput.value : '';
        const dataJogo = dataJogoResultadoInput ? dataJogoResultadoInput.value : '';
        const horarioJogo = horarioJogoResultadoInput ? horarioJogoResultadoInput.value : '';
        const woA = woAResultadoCheckbox ? woAResultadoCheckbox.checked : false;
        const woB = woBResultadoCheckbox ? woBResultadoCheckbox.checked : false;
        const finalizado = finalizadoResultadoCheckbox ? finalizadoResultadoCheckbox.checked : false;

        if (!jogoId || !placarEquipe1 || !placarEquipe2 || !dataJogo || !horarioJogo) {
            showMessage('Preencha todos os campos obrigatórios para registar o resultado.', 'error');
            return;
        }

        const payload = {
            placaA: parseInt(placarEquipe1),
            placaB: parseInt(placarEquipe2),
            dataJogo: dataJogo,
            horarioJogo: horarioJogo,
            woA: woA,
            woB: woB,
            finalizado: finalizado
        };

        try {
            await makeApiCall(`${urlRegistrarResultado}/${jogoId}/resultado`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            showMessage('Resultado registado com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao registar resultado: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-registrar-resultado' não encontrado."); }

if (document.getElementById('btn-gerar-fase-eliminatoria')) {
    document.getElementById('btn-gerar-fase-eliminatoria').addEventListener('click', async () => {
        const eventoId = eventoIdEliminatoriaSelect ? eventoIdEliminatoriaSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar a fase eliminatória.', 'error'); return; }
        try {
            await makeApiCall(`${urlGerarFaseEliminatoria}/${eventoId}`, { method: 'POST' });
            showMessage('Fase eliminatória gerada com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar fase eliminatória: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-fase-eliminatoria' não encontrado."); }

if (document.getElementById('btn-gerar-semifinal-cheia')) {
    document.getElementById('btn-gerar-semifinal-cheia').addEventListener('click', async () => {
        const eventoId = eventoIdSemifinalSelect ? eventoIdSemifinalSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar as semifinais (chave cheia).', 'error'); return; }
        try {
            await makeApiCall(`${urlGerarSemifinalChaveCheia}/${eventoId}`, { method: 'POST' });
            showMessage('Semifinais (chave cheia) geradas com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar semifinais (chave cheia): ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-semifinal-cheia' não encontrado."); }

if (document.getElementById('btn-gerar-semifinal-nao-cheia')) {
    document.getElementById('btn-gerar-semifinal-nao-cheia').addEventListener('click', async () => {
        const eventoId = eventoIdSemifinalSelect ? eventoIdSemifinalSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar as semifinais (chave não cheia).', 'error'); return; }
        try {
            await makeApiCall(`${urlGerarSemifinalChaveNaoCheia}/${eventoId}`, { method: 'POST' });
            showMessage('Semifinais (chave não cheia) geradas com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar semifinais (chave não cheia): ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-semifinal-nao-cheia' não encontrado."); }

if (document.getElementById('btn-gerar-final')) {
    document.getElementById('btn-gerar-final').addEventListener('click', async () => {
        const eventoId = eventoIdFinalSelect ? eventoIdFinalSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para gerar a final.', 'error'); return; }
        try {
            await makeApiCall(`${urlGerarFinal}/${eventoId}`, { method: 'POST' });
            showMessage('Final gerada com sucesso!', 'success');
        } catch (error) { showMessage(`Erro ao gerar a final: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-gerar-final' não encontrado."); }

if (document.getElementById('btn-obter-vencedor')) {
    document.getElementById('btn-obter-vencedor').addEventListener('click', async () => {
        const eventoId = eventoIdVencedorSelect ? eventoIdVencedorSelect.value : '';
        if (!eventoId) { showMessage('Selecione um evento para obter o vencedor.', 'error'); return; }
        try {
            const response = await makeApiCall(`${urlObterVencedorTorneio}/${eventoId}`, { method: 'GET' });
            const data = response;
            const vencedorNome = data && data !== 'null' && data.trim() !== '' ? data : 'N/A';
            if (vencedorTorneioDiv) {
                vencedorTorneioDiv.innerHTML = `Vencedor: <strong>${vencedorNome}</strong>`;
                vencedorTorneioDiv.style.display = 'block';
            }
            showMessage(`Vencedor do torneio obtido: ${vencedorNome}`, 'success');
        } catch (error) { showMessage(`Erro ao obter o vencedor do torneio: ${error.message}`, 'error'); }
    });
} else { console.warn("Botão 'btn-obter-vencedor' não encontrado."); }