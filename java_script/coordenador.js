const tabClassificacao = document.getElementById('tab-classificacao');
const tabResultados = document.getElementById('tab-resultados');
const tabEventos = document.getElementById('tab-eventos');
const tabCadastro = document.getElementById('tab-cadastro');

const contentClassificacao = document.getElementById('content-classificacao');
const contentResultados = document.getElementById('content-resultados');
const contentEventos = document.getElementById('content-eventos');
const contentCadastro = document.getElementById('content-cadastro');

const classificacaoAPI_URL = 'http://localhost:8080/api/classificacao/todos';
const resultadosAPI_URL = 'http://localhost:8080/v4/api/lista';
const eventosAPI_URL = 'http://localhost:8080/v6/api/lista'; // Endpoint para listar eventos
const urlCadastrarEvento = 'http://localhost:8080/v6/api/eventos'; // Endpoint para cadastrar evento
const urlEsportes = 'http://localhost:8080/v5/api/lista'; // Endpoint para listar esportes
const urlTecnicos = 'http://localhost:8080/v1/api/usuarios/tecnicos';
const urlAtletas = 'http://localhost:8080/v1/api/usuarios/atletas';
const urlUsuarioBase = 'http://localhost:8080/v1/api';
const urlCursos = 'http://localhost:8080/v3/api/cursos'; // Endpoint para cadastrar curso
const urlCampusLista = 'http://localhost:8080/v2/api/lista'; // Endpoint para listar campi
const urlCadastroCampus = 'http://localhost:8080/v2/api/campus'; // Endpoint para cadastrar campus

const selectAtletaParaTecnico = document.getElementById('select-atleta-para-tecnico');
const idCoordenadorInput = document.getElementById('id-coordenador-input');

// Novos elementos para Cadastro de Curso
const formCadastroCurso = document.getElementById('form-cadastro-curso');
const nomeCursoInput = document.getElementById('nome-curso');
const nivelCursoSelect = document.getElementById('nivel-curso');
const selectCampus = document.getElementById('select-campus');

// Novos elementos para Cadastro de Campus
const formCadastroCampus = document.getElementById('form-cadastro-campus');
const nomeCampusInput = document.getElementById('nome-campus');
const enderecoCampusInput = document.getElementById('endereco-campus');

// Novos elementos para Cadastro de Evento
const formCadastroEvento = document.getElementById('form-cadastro-evento');
const nomeEventoInput = document.getElementById('nome-evento');
const dataEventoInput = document.getElementById('data-evento');
const horarioEventoInput = document.getElementById('horario-evento');
const nivelEventoSelect = document.getElementById('nivel-evento');
const selectEsporte = document.getElementById('select-esporte');


let todosAtletas = [];
let todosTecnicos = [];
let todosCampi = [];
let todosEsportes = []; // Novo array para armazenar os esportes

const tabelasContainer = document.getElementById('tabelas-container');
const resultadosList = document.getElementById('resultados-list');
const eventosList = document.getElementById('eventos-list');

const loadingClassificacao = document.getElementById('loading-classificacao');
const loadingResultados = document.getElementById('loading-resultados');
const loadingEventos = document.getElementById('loading-eventos');

const mainMessageDisplay = document.createElement('div');
mainMessageDisplay.classList.add('message');
document.querySelector('.main-container').prepend(mainMessageDisplay);

function showMessage(message, type = 'success') {
    mainMessageDisplay.textContent = message;
    mainMessageDisplay.classList.remove('success', 'error');
    mainMessageDisplay.classList.add(type);
    mainMessageDisplay.style.display = 'block';
    setTimeout(() => {
        mainMessageDisplay.style.display = 'none';
    }, 5000);
}

function showLoading(element) {
    if (element) element.style.display = 'block';
}

function hideLoading(element) {
    if (element) element.style.display = 'none';
}

async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorBody = await response.text(); // Tenta ler como texto para depuração
            throw new Error(`Erro ao carregar dados do endpoint: ${url} - ${response.status} ${response.statusText} - Detalhes: ${errorBody}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Falha na requisição:', error);
        showMessage(`Erro ao carregar dados: ${error.message}`, 'error');
        return [];
    }
}

async function popularSelectTecnicos() {
    todosTecnicos = await fetchData(urlTecnicos);
    selectAtletaParaTecnico.innerHTML = '<option value="" disabled selected>Selecione um técnico</option>';
    
    const tecnicosIds = new Set(todosTecnicos.map(t => t.id));
    const atletasNaoTecnicos = todosAtletas.filter(atleta => !tecnicosIds.has(atleta.id));
    
    if (atletasNaoTecnicos.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Nenhum atleta disponível para promoção';
        option.disabled = true;
        selectAtletaParaTecnico.appendChild(option);
    } else {
        atletasNaoTecnicos.forEach(atleta => {
            const option = document.createElement('option');
            option.value = atleta.id;
            option.textContent = atleta.nomeCompleto;
            selectAtletaParaTecnico.appendChild(option);
        });
    }
}

async function popularSelectCampi() {
    todosCampi = await fetchData(urlCampusLista);
    selectCampus.innerHTML = '<option value="" disabled selected>Selecione um Campus</option>';

    if (todosCampi.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Nenhum campus disponível';
        option.disabled = true;
        selectCampus.appendChild(option);
    } else {
        todosCampi.forEach(campus => {
            const option = document.createElement('option');
            option.value = campus.id;
            option.textContent = campus.nome;
            selectCampus.appendChild(option);
        });
    }
}

async function popularSelectEsportes() {
    todosEsportes = await fetchData(urlEsportes);
    selectEsporte.innerHTML = '<option value="" disabled selected>Selecione um Esporte</option>';

    if (todosEsportes.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Nenhum esporte disponível';
        option.disabled = true;
        selectEsporte.appendChild(option);
    } else {
        todosEsportes.forEach(esporte => {
            const option = document.createElement('option');
            option.value = esporte.id;
            option.textContent = esporte.nome;
            selectEsporte.appendChild(option);
        });
    }
}


// Event Listener para Promover Atleta para Técnico
document.getElementById('form-promover-tecnico').addEventListener("submit", async function(event){
    event.preventDefault();

    const idTecnico = selectAtletaParaTecnico.value;
    const idCoodernador = idCoordenadorInput.value;

    if (!idTecnico || !idCoodernador) {
        showMessage('Por favor, selecione um atleta e insira o ID do coordenador.', 'error');
        return;
    }

    console.log(`Promovendo atleta ${idTecnico} a técnico pelo coordenador ${idCoodernador}`);

    try {
        const response = await fetch(`${urlUsuarioBase}/${idTecnico}/${idCoodernador}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorResponse = await response.json().catch(() => null);
            const errorMessage = errorResponse?.message || `Erro: ${response.statusText}`;
            throw new Error(`Erro na resposta do servidor: ${errorMessage}`);
        }

        showMessage('Atleta promovido a técnico com sucesso! 🎉', 'success');
        document.getElementById('form-promover-tecnico').reset();
        todosAtletas = await fetchData(urlAtletas);
        todosTecnicos = await fetchData(urlTecnicos);
        popularSelectTecnicos();

    } catch (error) {
        console.error('Erro ao promover atleta a técnico:', error);
        showMessage(`Ocorreu um erro ao promover atleta: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
    }
});


// Event Listener para Cadastrar Curso
formCadastroCurso.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nome = nomeCursoInput.value;
    const nivel = nivelCursoSelect.value;
    const campus = selectCampus.value;

    if (!nome || !nivel || !campus) {
        showMessage('Por favor, preencha todos os campos para cadastrar o curso.', 'error');
        return;
    }

    const dadosCurso = {
        nome: nome,
        nivel: nivel,
        campus: parseInt(campus),
    };

    console.log('Dados do curso a serem enviados:', dadosCurso);

    try {
        const response = await fetch(urlCursos, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosCurso)
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => null);
            const errorMessage = errorBody?.message || `Erro: ${response.statusText}`;
            throw new Error(`Erro ao cadastrar curso: ${errorMessage}`);
        }

        showMessage('Curso cadastrado com sucesso! 🎉', 'success');
        formCadastroCurso.reset();
        popularSelectCampi();
    } catch (error) {
        console.error('Erro no cadastro de curso:', error);
        showMessage(`Erro ao cadastrar curso: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
    }
});


// Event Listener para Cadastrar Campus
formCadastroCampus.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nome = nomeCampusInput.value;
    const endereco = enderecoCampusInput.value;

    if (!nome || !endereco) {
        showMessage('Por favor, preencha todos os campos para cadastrar o campus.', 'error');
        return;
    }

    const dadosCampus = {
        nome: nome,
        endereco: endereco,
    };

    console.log('Dados do campus a serem enviados:', dadosCampus);

    try {
        const response = await fetch(urlCadastroCampus, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosCampus)
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => null);
            const errorMessage = errorBody?.message || `Erro: ${response.statusText}`;
            throw new Error(`Erro ao cadastrar campus: ${errorMessage}`);
        }

        showMessage('Campus cadastrado com sucesso! �', 'success');
        formCadastroCampus.reset();
        popularSelectCampi();
    } catch (error) {
        console.error('Erro no cadastro de campus:', error);
        showMessage(`Erro ao cadastrar campus: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
    }
});


// Event Listener para Cadastrar Evento
formCadastroEvento.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nome = nomeEventoInput.value;
    const data = dataEventoInput.value;
    const horario = horarioEventoInput.value;
    const nivel = nivelEventoSelect.value;
    const esporte = selectEsporte.value;

    if (!nome || !data || !horario || !nivel || !esporte) {
        showMessage('Por favor, preencha todos os campos para cadastrar o evento.', 'error');
        return;
    }

    const dadosEvento = {
        nome: nome,
        data: data,
        horario: horario,
        nivel: nivel,
        esporte: parseInt(esporte),
    };

    console.log('Dados do evento a serem enviados:', dadosEvento);

    try {
        const response = await fetch(urlCadastrarEvento, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dadosEvento)
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => null);
            const errorMessage = errorBody?.message || `Erro: ${response.statusText}`;
            throw new Error(`Erro ao cadastrar evento: ${errorMessage}`);
        }

        showMessage('Evento cadastrado com sucesso! 🎉', 'success');
        formCadastroEvento.reset();
        popularEventos();
        popularSelectEsportes();
    } catch (error) {
        console.error('Erro no cadastro de evento:', error);
        showMessage(`Erro ao cadastrar evento: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
    }
});


// Funções de popular tabelas e listas (mantidas)
async function popularTabelasPorGrupo() {
    showLoading(loadingClassificacao);
    tabelasContainer.innerHTML = '';
    try {
        const response = await fetch(classificacaoAPI_URL);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }
        const dadosPorGrupo = await response.json();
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
        tabelasContainer.innerHTML = `<p class="error-message">Não foi possível carregar a classificação. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        hideLoading(loadingClassificacao);
    }
}

async function popularResultadosDosJogos() {
    showLoading(loadingResultados);
    resultadosList.innerHTML = '';
    try {
        const response = await fetch(resultadosAPI_URL);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }
        const jogos = await response.json();
        if (jogos.length === 0) {
            resultadosList.innerHTML = `<p class="loading-indicator">Nenhum resultado de jogo disponível.</p>`;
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
                resultadosList.insertAdjacentHTML('beforeend', resultItem);
            });
        }
        hideLoading(loadingResultados);
    } catch (error) {
        console.error("Erro ao carregar dados da API de resultados:", error);
        resultadosList.innerHTML = `<p class="error-message">Não foi possível carregar os resultados. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        hideLoading(loadingResultados);
    }
}

async function popularEventos() {
    showLoading(loadingEventos);
    eventosList.innerHTML = '';
    try {
        const response = await fetch(eventosAPI_URL);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }
        const eventos = await response.json();
        if (eventos.length === 0) {
            eventosList.innerHTML = `<p class="loading-indicator">Nenhum evento disponível.</p>`;
        } else {
            eventos.forEach(evento => {
                const dataEvento = evento.data ? new Date(evento.data).toLocaleDateString('pt-BR') : 'Data Indefinida';
                const horarioEvento = evento.horario || 'Hora Indefinida';
                const nivelEvento = evento.nivel || 'Nível Indefinido';
                const esporteEvento = evento.esporte || 'Esporte Indefinido';
                const eventItem = `
                    <div class="event-item">
                        <p class="event-item-name">${evento.nome || 'Nome do Evento Indefinido'}</p>
                        <p class="event-item-detail"><strong>Data:</strong> ${dataEvento}</p>
                        <p class="event-item-detail"><strong>Horário:</strong> ${horarioEvento}</p>
                        <p class="event-item-detail"><strong>Nível:</strong> ${nivelEvento}</p>
                        <p class="event-item-detail"><strong>Esporte:</strong> ${esporteEvento}</p>
                    </div>
                `;
                eventosList.insertAdjacentHTML('beforeend', eventItem);
            });
        }
        hideLoading(loadingEventos);
    } catch (error) {
        console.error("Erro ao carregar dados da API de eventos:", error);
        eventosList.innerHTML = `<p class="error-message">Não foi possível carregar os eventos. Por favor, verifique se o seu **backend** está a correr em \`http://localhost:8080\` e se as configurações de **CORS** permitem a comunicação. Erro: ${error.message}</p>`;
        hideLoading(loadingEventos);
    }
}

// Event Listeners para as abas
tabClassificacao.addEventListener('click', () => showTabContent('classificacao'));
tabResultados.addEventListener('click', () => showTabContent('resultados'));
tabEventos.addEventListener('click', () => showTabContent('eventos'));
tabCadastro.addEventListener('click', () => showTabContent('cadastro'));

function showTabContent(tabId) {
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
        button.classList.add('inactive');
    });

    if (tabId === 'classificacao') {
        contentClassificacao.classList.add('active');
        tabClassificacao.classList.remove('inactive');
        tabClassificacao.classList.add('active');
        popularTabelasPorGrupo();
    } else if (tabId === 'resultados') {
        contentResultados.classList.add('active');
        tabResultados.classList.remove('inactive');
        tabResultados.classList.add('active');
        popularResultadosDosJogos();
    } else if (tabId === 'eventos') {
        contentEventos.classList.add('active');
        tabEventos.classList.remove('inactive');
        tabEventos.classList.add('active');
        popularEventos();
    } else if (tabId === 'cadastro') {
        contentCadastro.classList.add('active');
        tabCadastro.classList.remove('inactive');
        tabCadastro.classList.add('active');
        popularSelectTecnicos();
        popularSelectCampi();
        popularSelectEsportes();
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    showTabContent('classificacao');
    todosAtletas = await fetchData(urlAtletas);
    todosTecnicos = await fetchData(urlTecnicos);
});
