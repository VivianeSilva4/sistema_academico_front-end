const BASE_URL = 'http://localhost:8080';

const urlGerarGrupos = `${BASE_URL}/v8/api/gerarGrupos`;
const urlBuscarGrupo = `${BASE_URL}/v8/api`;
const urlListarGrupos = `${BASE_URL}/v8/api/lista`;
const urlApagarGrupo = `${BASE_URL}/v8/api`;

const urlBuscarJogo = `${BASE_URL}/v4/api`;
const urlListarJogos = `${BASE_URL}/v4/api/lista`;
const urlApagarJogo = `${BASE_URL}/v4/api`;
const urlRegistrarResultado = `${BASE_URL}/v4/api/jogos`;

const urlGerarFaseEliminatoria = `${BASE_URL}/v9/api/gerarFaseEliminatoria`;
const urlGerarSemifinalChaveCheia = `${BASE_URL}/v9/api/semifinal/chave-cheia`;
const urlGerarSemifinalChaveNaoCheia = `${BASE_URL}/v9/api/semifinal/chave-nao-cheia`;
const urlGerarFinal = `${BASE_URL}/v9/api/final`;
const urlObterVencedorTorneio = `${BASE_URL}/v9/api/vencedor-torneio`;

const urlListarEventos = `${BASE_URL}/v6/api/lista`;

const messageBox = document.getElementById('message-box');
const grupoDetalhesDiv = document.getElementById('grupo-detalhes');
const jogoDetalhesDiv = document.getElementById('jogo-detalhes');

function showMessage(message, type = 'success') {
    messageBox.textContent = message;
    messageBox.classList.remove('success', 'error');

    if (type === 'success') {
        messageBox.classList.add('success');
    } else {
        messageBox.classList.add('error');
    }
    messageBox.style.display = 'block';
    setTimeout(() => {
        messageBox.style.display = 'none';
    }, 5000);
}

async function initializeAppLogic() {
    await fetchAndPopulateEvents();
}

async function makeApiCall(url, options, retries = 3, delay = 1000) {
    for (let i = 0; i < retries; i++) {
        try {
            console.log(`Tentando buscar: ${url} (tentativa ${i + 1}/${retries})`);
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
            console.error(`Erro na requisição para ${url}:`, error.message);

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


async function fetchAndPopulateEvents() {
    const eventSelects = [
        document.getElementById('eventoId-grupos'),
        document.getElementById('select-evento-para-tabela'),
        document.getElementById('eventoId-eliminatoria'),
        document.getElementById('eventoId-semifinal'),
        document.getElementById('eventoId-final'),
        document.getElementById('eventoId-vencedor')
    ];

    eventSelects.forEach(select => {
        if (select) { 
            select.innerHTML = '<option value="">Carregando Eventos...</option>';
        }
    });

    try {
        const responseText = await makeApiCall(urlListarEventos, { method: 'GET' });
        const events = JSON.parse(responseText);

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
                }
            }
        });

        if (events && events.length > 0) {
            const defaultEventId = events[0].id;
            const selectEventoParaTabela = document.getElementById('select-evento-para-tabela');
            if (selectEventoParaTabela) {
                selectEventoParaTabela.value = defaultEventId;
            } else {
                console.warn("Elemento 'select-evento-para-tabela' não encontrado. Não foi possível definir o evento padrão ou carregar a tabela de jogos.");
            }
        } else {
            // Não há games-table-body para atualizar
        }

    } catch (error) {
        console.error("Erro ao carregar eventos (detalhes para dev):", error);
        showMessage(`Erro ao carregar eventos: ${error.message}`, 'error');
        eventSelects.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Erro ao carregar eventos</option>';
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', initializeAppLogic);

const selectEventoParaTabela = document.getElementById('select-evento-para-tabela');
if (selectEventoParaTabela) {
    selectEventoParaTabela.addEventListener('change', (event) => {
        // Não há fetchAndPopulateGamesTable para chamar
    });
} else {
    console.warn("Elemento 'select-evento-para-tabela' não encontrado. O listener de mudança não foi anexado.");
}


document.getElementById('btn-gerar-grupos').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-grupos').value;
    if (!eventoId) { showMessage('Selecione um evento para gerar grupos.', 'error'); return; }
    try {
        await makeApiCall(`${urlGerarGrupos}/${eventoId}`, { method: 'POST' });
        showMessage('Fase de grupos gerada com sucesso!', 'success');
    } catch (error) { showMessage(`Erro ao gerar grupos: ${error.message}`, 'error'); }
});

document.getElementById('btn-buscar-grupo').addEventListener('click', async () => {
    const grupoId = document.getElementById('grupoId').value;
    if (!grupoId) { showMessage('Insira o ID do grupo para buscar.', 'error'); return; }
    try {
        const response = await makeApiCall(`${urlBuscarGrupo}/${grupoId}`, { method: 'GET' });
        const data = JSON.parse(response);
        renderGroupsTable([data], grupoDetalhesDiv);
        showMessage('Grupo encontrado!', 'success'); // Mensagem de sucesso adicionada
    } catch (error) { showMessage(`Erro ao buscar grupo: ${error.message}`, 'error'); }
});

document.getElementById('btn-listar-grupos').addEventListener('click', async () => {
    try {
        const response = await makeApiCall(urlListarGrupos, { method: 'GET' });
        const data = JSON.parse(response);
        renderGroupsTable(data, grupoDetalhesDiv);
        showMessage('Grupos listados com sucesso!', 'success'); // Mensagem de sucesso adicionada
    } catch (error) { showMessage(`Erro ao listar grupos: ${error.message}`, 'error'); }
});

document.getElementById('btn-apagar-grupo').addEventListener('click', async () => {
    const grupoId = document.getElementById('grupoId').value;
    if (!grupoId) { showMessage('Insira o ID do grupo para apagar.', 'error'); return; }
    try {
        await makeApiCall(`${urlApagarGrupo}/${grupoId}`, { method: 'DELETE' });
        showMessage('Grupo apagado com sucesso!', 'success');
        grupoDetalhesDiv.style.display = 'none';
    } catch (error) { showMessage(`Erro ao apagar grupo: ${error.message}`, 'error'); }
});

document.getElementById('btn-buscar-jogo').addEventListener('click', async () => {
    const jogoId = document.getElementById('jogoId-busca').value;
    if (!jogoId) { showMessage('Insira o ID do jogo para buscar.', 'error'); return; }
    try {
        const response = await makeApiCall(`${urlBuscarJogo}/${jogoId}`, { method: 'GET' });
        const data = JSON.parse(response);
        renderIndividualGameOrGamesTable(data, jogoDetalhesDiv);
        showMessage('Jogo encontrado com sucesso!', 'success'); // Mensagem de sucesso adicionada
    } catch (error) { showMessage(`Erro ao buscar jogo: ${error.message}`, 'error'); }
});

document.getElementById('btn-listar-jogos').addEventListener('click', async () => {
    try {
        const response = await makeApiCall(urlListarJogos, { method: 'GET' });
        const data = JSON.parse(response);
        renderIndividualGameOrGamesTable(data, jogoDetalhesDiv);
        showMessage('Jogos listados com sucesso!', 'success'); // Mensagem de sucesso adicionada
    } catch (error) { showMessage(`Erro ao listar jogos: ${error.message}`, 'error'); }
});

document.getElementById('btn-apagar-jogo').addEventListener('click', async () => {
    const jogoId = document.getElementById('jogoId-busca').value;
    if (!jogoId) { showMessage('Insira o ID do jogo para apagar.', 'error'); return; }
    try {
        await makeApiCall(`${urlApagarJogo}/${jogoId}`, { method: 'DELETE' });
        showMessage('Jogo apagado com sucesso!', 'success');
        jogoDetalhesDiv.style.display = 'none';
    } catch (error) { showMessage(`Erro ao apagar jogo: ${error.message}`, 'error'); }
});

document.getElementById('btn-registrar-resultado').addEventListener('click', async () => {
    const jogoIdElement = document.getElementById('jogoId-resultado');
    const placarEquipe1Element = document.getElementById('placarEquipe1-resultado');
    const placarEquipe2Element = document.getElementById('placarEquipe2-resultado');
    const dataJogoElement = document.getElementById('dataJogo-resultado');
    const horarioJogoElement = document.getElementById('horarioJogo-resultado');
    const woAElement = document.getElementById('woA-resultado');
    const woBElement = document.getElementById('woB-resultado');
    const finalizadoElement = document.getElementById('finalizado-resultado');

    const jogoId = jogoIdElement ? jogoIdElement.value : '';
    const placarEquipe1 = placarEquipe1Element ? placarEquipe1Element.value : '';
    const placarEquipe2 = placarEquipe2Element ? placarEquipe2Element.value : '';
    const dataJogo = dataJogoElement ? dataJogoElement.value : '';
    const horarioJogo = horarioJogoElement ? horarioJogoElement.value : '';
    const woA = woAElement ? woAElement.checked : false;
    const woB = woBElement ? woBElement.checked : false;
    const finalizado = finalizadoElement ? finalizadoElement.checked : false;

    console.log('Estado do checkbox "Finalizado":', finalizadoElement ? finalizadoElement.checked : 'Elemento não encontrado');
    console.log('Valor da variável "finalizado":', finalizado);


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

document.getElementById('btn-gerar-fase-eliminatoria').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-eliminatoria').value;
    if (!eventoId) { showMessage('Selecione um evento para gerar a fase eliminatória.', 'error'); return; }
    try {
        await makeApiCall(`${urlGerarFaseEliminatoria}/${eventoId}`, { method: 'POST' });
        showMessage('Fase eliminatória gerada com sucesso!', 'success');
    } catch (error) { showMessage(`Erro ao gerar fase eliminatória: ${error.message}`, 'error'); }
});

document.getElementById('btn-gerar-semifinal-cheia').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-semifinal').value;
    if (!eventoId) { showMessage('Selecione um evento para gerar as semifinais (chave cheia).', 'error'); return; }
    try {
        await makeApiCall(`${urlGerarSemifinalChaveCheia}/${eventoId}`, { method: 'POST' });
        showMessage('Semifinais (chave cheia) geradas com sucesso!', 'success');
    } catch (error) { showMessage(`Erro ao gerar semifinais (chave cheia): ${error.message}`, 'error'); }
});

document.getElementById('btn-gerar-semifinal-nao-cheia').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-semifinal').value;
    if (!eventoId) { showMessage('Selecione um evento para gerar as semifinais (chave não cheia).', 'error'); return; }
    try {
        await makeApiCall(`${urlGerarSemifinalChaveNaoCheia}/${eventoId}`, { method: 'POST' });
        showMessage('Semifinais (chave não cheia) geradas com sucesso!', 'success');
    } catch (error) { showMessage(`Erro ao gerar semifinais (chave não cheia): ${error.message}`, 'error'); }
});

document.getElementById('btn-gerar-final').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-final').value;
    if (!eventoId) { showMessage('Selecione um evento para gerar a final.', 'error'); return; }
    try {
        await makeApiCall(`${urlGerarFinal}/${eventoId}`, { method: 'POST' });
        showMessage('Final gerada com sucesso!', 'success');
    } catch (error) { showMessage(`Erro ao gerar a final: ${error.message}`, 'error'); }
});

document.getElementById('btn-obter-vencedor').addEventListener('click', async () => {
    const eventoId = document.getElementById('eventoId-vencedor').value;
    if (!eventoId) { showMessage('Selecione um evento para obter o vencedor.', 'error'); return; }
    try {
        const response = await makeApiCall(`${urlObterVencedorTorneio}/${eventoId}`, { method: 'GET' });
        const data = response; // Removido JSON.parse()
        const vencedorNome = data && data !== 'null' && data.trim() !== '' ? data : 'N/A'; // Trata caso o backend retorne null, string "null" ou string vazia
        document.getElementById('vencedor-torneio').innerHTML = `Vencedor: <strong>${vencedorNome}</strong>`;
        document.getElementById('vencedor-torneio').style.display = 'block';
        showMessage(`Vencedor do torneio obtido: ${vencedorNome}`, 'success');
    } catch (error) { showMessage(`Erro ao obter o vencedor do torneio: ${error.message}`, 'error'); }
});