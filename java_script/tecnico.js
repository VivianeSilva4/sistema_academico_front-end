// Seleciona os botões das abas
const tabClassificacao = document.getElementById('tab-classificacao');
const tabResultados = document.getElementById('tab-resultados');
const tabEventos = document.getElementById('tab-eventos');
const tabCadastro = document.getElementById('tab-cadastro');
const tabEsportes = document.getElementById('tab-esportes'); // NOVO: Botão da aba Esportes

// Seleciona os conteúdos das abas
const contentClassificacao = document.getElementById('content-classificacao');
const contentResultados = document.getElementById('content-resultados');
const contentEventos = document.getElementById('content-eventos');
const contentCadastro = document.getElementById('content-cadastro');
const contentEsportes = document.getElementById('content-esportes'); // NOVO: Conteúdo da aba Esportes

// Adiciona verificação de null para elementos cruciais no início
if (!tabClassificacao || !tabResultados || !tabEventos || !tabCadastro || !tabEsportes ||
    !contentClassificacao || !contentResultados || !contentEventos || !contentCadastro || !contentEsportes) {
    console.error("Um ou mais elementos essenciais das abas não foram encontrados no HTML. Por favor, verifique se todos os IDs estão corretos.");
}

// Variáveis para as APIs
const classificacaoAPI_URL = 'http://localhost:8080/api/classificacao/todos';
const resultadosAPI_URL = 'http://localhost:8080/v4/api/lista';
const eventosAPI_URL = 'http://localhost:8080/v6/api/lista';
const urlEsportesLista = 'http://localhost:8080/v5/api/lista'; // Endpoint para listar esportes
const urlTecnicos = 'http://localhost:8080/v1/api/usuarios/tecnicos';
const urlAtletas = 'http://localhost:8080/v1/api/usuarios/atletas';
const urlCursos = 'http://localhost:8080/v3/api/lista'; // Endpoint para listar cursos
const urlCadastroUsuario = 'http://localhost:8080/v1/api/usuarios'; // Endpoint para cadastrar usuário
const urlCadastroEquipe = 'http://localhost:8080/v7/api/equipes/post'; // Endpoint para cadastrar equipe


// Elementos do formulário de Cadastro de Usuário
const formCadastroUsuario = document.getElementById('form-cadastro-usuario');
const nomeUsuarioInput = document.getElementById('nome');
const apelidoUsuarioInput = document.getElementById('apelido');
const telefoneUsuarioInput = document.getElementById('telefone');
const emailUsuarioInput = document.getElementById('email');
const senhaUsuarioInput = document.getElementById('senha');
const matriculaUsuarioInput = document.getElementById('matricula');
const cursoSelectUsuario = document.getElementById('curso-select-usuario');
const tipoSelectUsuario = document.getElementById('tipo-select-usuario');

// Elementos do formulário de Cadastro de Equipe
const selectTecnico = document.getElementById('select-tecnico'); // Select de técnico para cadastro de equipe
const selectAtletas = document.getElementById('select-atletas'); // Select de múltiplos atletas para equipe
const selectEsporteEquipe = document.getElementById('select-esporte-equipe'); // Select de esporte para equipe
const cursoEquipeInput = document.getElementById('curso-equipe');
const formCadastroEquipe = document.getElementById('form-cadastro-equipe');


// Elementos do formulário de Promover Atleta para Técnico
const selectAtletaParaTecnico = document.getElementById('select-atleta-para-tecnico');
const idCoordenadorInput = document.getElementById('id-coordenador-input');


// Arrays para armazenar dados do backend
let todosAtletas = [];
let todosTecnicos = [];
let todosEsportes = [];
let todosCursos = [];

// Seleciona os contêineres de conteúdo e indicadores de carregamento
const tabelasContainer = document.getElementById('tabelas-container');
const resultadosList = document.getElementById('resultados-list');
const eventosList = document.getElementById('eventos-list');

const loadingClassificacao = document.getElementById('loading-classificacao');
const loadingResultados = document.getElementById('loading-resultados');
const loadingEventos = document.getElementById('loading-eventos');

// Elementos para a lista de esportes na aba de esportes
const esportesListaContainer = document.getElementById('esportes-lista-container');
const loadingEsportes = document.getElementById('loading-esportes');


// Elemento para exibir mensagens gerais
const mainMessageDisplay = document.createElement('div');
mainMessageDisplay.classList.add('message');
const mainContainer = document.querySelector('.main-container');
if (mainContainer) {
    mainContainer.prepend(mainMessageDisplay);
} else {
    console.error("Elemento '.main-container' não encontrado. Não foi possível adicionar o display de mensagens.");
}


// Função para exibir mensagens ao usuário
function showMessage(message, type = 'success') {
    if (mainMessageDisplay) {
        mainMessageDisplay.textContent = message;
        mainMessageDisplay.classList.remove('success', 'error');
        mainMessageDisplay.classList.add(type);
        mainMessageDisplay.style.display = 'block';
        setTimeout(() => {
            mainMessageDisplay.style.display = 'none';
        }, 5000);
    } else {
        console.warn("mainMessageDisplay não encontrado. Mensagem: " + message);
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
async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Erro ao carregar dados do endpoint: ${url} - ${response.status} ${response.statusText} - Detalhes: ${errorBody}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Falha na requisição:', error);
        showMessage(`Erro ao carregar dados: ${error.message}`, 'error');
        return [];
    }
}

// NOVO: Função para popular o select de técnicos para o formulário de cadastro de equipe
async function popularSelectTecnicos() {
    todosTecnicos = await fetchData(urlTecnicos);
    if (selectTecnico) { // Referencia o selectTecnico do formulário de equipe
        selectTecnico.innerHTML = '<option value="" disabled selected>Selecione um técnico</option>';
        todosTecnicos.forEach(tecnico => {
            const option = document.createElement('option');
            option.value = tecnico.id;
            option.textContent = tecnico.nomeCompleto;
            option.dataset.cursoId = tecnico.curso ? tecnico.curso.id : ''; // Armazena o ID do curso
            option.dataset.nomeCurso = tecnico.curso ? tecnico.curso.nome : 'N/A'; // Armazena o nome do curso
            selectTecnico.appendChild(option);
        });
    } else {
        console.warn("Elemento 'selectTecnico' (para equipe) não encontrado. Não foi possível popular o select.");
    }
}

// NOVO: Função para popular o select de atletas para promoção (antigo popularSelectTecnicos)
async function popularSelectAtletasParaPromocao() {
    todosTecnicos = await fetchData(urlTecnicos); // Recarrega técnicos para garantir que a lista de promoção esteja atualizada
    if (selectAtletaParaTecnico) { // Referencia o selectAtletaParaTecnico do formulário de promoção
        selectAtletaParaTecnico.innerHTML = '<option value="" disabled selected>Selecione um atleta</option>';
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
    } else {
        console.warn("Elemento 'selectAtletaParaTecnico' não encontrado.");
    }
}

async function popularSelectEsportes(selectElement) {
    todosEsportes = await fetchData(urlEsportesLista);
    if (selectElement) {
        selectElement.innerHTML = '<option value="" disabled selected>Selecione um Esporte</option>';

        if (todosEsportes.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Nenhum esporte disponível';
            option.disabled = true;
            selectElement.appendChild(option);
        } else {
            todosEsportes.forEach(esporte => {
                const option = document.createElement('option');
                option.value = esporte.id;
                option.textContent = esporte.nome;
                selectElement.appendChild(option);
            });
        }
    } else {
        console.warn("Elemento select de esportes não encontrado.");
    }
}

async function popularCursos(selectElement) {
    todosCursos = await fetchData(urlCursos);
    if (selectElement) {
        selectElement.innerHTML = '<option value="" disabled selected>Selecione um curso</option>';
        if (todosCursos.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Nenhum curso disponível';
            option.disabled = true;
            selectElement.appendChild(option);
        } else {
            todosCursos.forEach(curso => {
                const option = document.createElement('option');
                option.value = curso.id;
                option.textContent = curso.nome;
                selectElement.appendChild(option);
            });
        }
    } else {
        console.warn("Elemento select de cursos não encontrado.");
    }
}

async function popularSelectAtletas(cursoId = null) { // Função agora é async
    todosAtletas = await fetchData(urlAtletas); // Garante que todosAtletas está atualizado

    if (selectAtletas) { // Referencia o selectAtletas do formulário de equipe
        selectAtletas.innerHTML = '';

        let atletasFiltrados = todosAtletas;
        if (cursoId) {
            atletasFiltrados = todosAtletas.filter(atleta => atleta.curso && atleta.curso.id == cursoId);
        }
        
        if (atletasFiltrados.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Nenhum atleta disponível para este curso';
            option.disabled = true;
            selectAtletas.appendChild(option);
        } else {
            atletasFiltrados.forEach(atleta => {
                const option = document.createElement('option');
                option.value = atleta.id;
                option.textContent = atleta.nomeCompleto;
                selectAtletas.appendChild(option);
            });
        }
    } else {
        console.warn("Elemento 'selectAtletas' não encontrado. Não foi possível popular o select.");
    }
}

// Funções para popular listas (não selects)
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
        const esportes = await fetchData(urlEsportesLista);

        if (esportes.length === 0) {
            esportesListaContainer.innerHTML = `<p class="loading-indicator">Nenhum esporte cadastrado.</p>`;
        } else {
            const table = document.createElement('table');
            table.classList.add('classificacao-table'); // Reutiliza o estilo de tabela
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

            esportes.forEach(esporte => {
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


// Event Listener para Cadastro de Usuário
if (formCadastroUsuario) {
    formCadastroUsuario.addEventListener("submit", async function(event){
        event.preventDefault();

        const nome = nomeUsuarioInput ? nomeUsuarioInput.value : '';
        const apelido = apelidoUsuarioInput ? apelidoUsuarioInput.value : '';
        const telefone = telefoneUsuarioInput ? telefoneUsuarioInput.value : '';
        const email = emailUsuarioInput ? emailUsuarioInput.value : '';
        const senha = senhaUsuarioInput ? senhaUsuarioInput.value : '';
        const matricula = matriculaUsuarioInput ? matriculaUsuarioInput.value : '';
        const curso = cursoSelectUsuario ? cursoSelectUsuario.value : '';
        const tipo = tipoSelectUsuario ? tipoSelectUsuario.value : '';

        if (!nome || !apelido || !telefone || !email || !senha || !matricula || !curso || !tipo) {
            showMessage('Por favor, preencha todos os campos para cadastrar o usuário.', 'error');
            return;
        }

        const dados = {
            nomeCompleto: nome,
            apelido: apelido,
            telefone: telefone,
            matricula: matricula,
            tipoUsuario: tipo,
            email: email,
            password: senha,
            curso: parseInt(curso),
        };

        console.log('Dados do usuário a serem enviados:', dados);

        try {
            const response = await fetch(urlCadastroUsuario, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dados)
            });

            if (!response.ok) {
                const errorResponse = await response.json().catch(() => null);
                const errorMessage = errorResponse?.message || `Erro: ${response.statusText}`;
                throw new Error(`Erro na resposta do servidor: ${errorMessage}`);
            }

            showMessage('Usuário cadastrado com sucesso! 🎉', 'success');
            formCadastroUsuario.reset();
            todosAtletas = await fetchData(urlAtletas);
            popularSelectTecnicos(); // Atualiza select de técnicos para equipe
            popularSelectAtletasParaPromocao(); // Atualiza select de atletas para promoção
            popularCursos(cursoSelectUsuario);
        } catch (error) {
            console.error('Erro ao cadastrar usuário:', error);
            showMessage(`Ocorreu um erro ao cadastrar o usuário: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
        }
    });
} else {
    console.warn("Elemento 'form-cadastro-usuario' não encontrado. O listener de submit não foi anexado.");
}


// Event listener para mudança de técnico (do seu código)
if (selectTecnico) {
    selectTecnico.addEventListener('change', async (event) => {
        const selectedOption = event.target.options[event.target.selectedIndex];
        const cursoId = selectedOption.dataset.cursoId;
        const nomeCurso = selectedOption.dataset.nomeCurso;

        if (cursoEquipeInput) cursoEquipeInput.value = nomeCurso || ''; 
        await popularSelectAtletas(cursoId); // Chamar popularSelectAtletas com await
    });
} else {
    console.warn("Elemento 'selectTecnico' não encontrado. O listener de mudança não foi anexado.");
}


// Event Listener para Cadastro de Equipe
if (formCadastroEquipe) {
    formCadastroEquipe.addEventListener('submit', async (event) => {
        event.preventDefault();

        const nomeEquipe = document.getElementById('nome-equipe').value;
        const tecnicoId = selectTecnico ? selectTecnico.value : '';
        const esporteId = selectEsporteEquipe ? selectEsporteEquipe.value : '';
        const cursoId = selectTecnico && selectTecnico.options[selectTecnico.selectedIndex] ? selectTecnico.options[selectTecnico.selectedIndex].dataset.cursoId : '';

        const atletasSelecionados = Array.from(selectAtletas ? selectAtletas.options : [])
                                            .filter(option => option.selected)
                                            .map(option => parseInt(option.value)); 

        if (!nomeEquipe || !tecnicoId || !esporteId || !cursoId || atletasSelecionados.length === 0) {
            showMessage('Por favor, preencha todos os campos e selecione ao menos um atleta para cadastrar a equipe.', 'error');
            return;
        }

        const dadosEquipe = {
            nome: nomeEquipe,
            tecnicoDaEquipe: parseInt(tecnicoId), 
            esporte: parseInt(esporteId), 
            curso: parseInt(cursoId), 
            atletas: atletasSelecionados, 
        };

        console.log('Dados da equipe a serem enviados:', dadosEquipe);

        try {
            const response = await fetch(urlCadastroEquipe, {
                method: 'POST', 
                headers: {
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify(dadosEquipe) 
            });

            if (!response.ok) {
                const errorBody = await response.json().catch(() => null); 
                const errorMessage = errorBody?.message || `Erro: ${response.statusText}`;
                throw new Error(`Erro ao cadastrar equipe: ${errorMessage}`);
            }

            showMessage('Equipe cadastrada com sucesso! 🎉', 'success');
            formCadastroEquipe.reset(); 
            if (cursoEquipeInput) cursoEquipeInput.value = ''; 
            if (selectAtletas) selectAtletas.innerHTML = ''; 
            if (selectTecnico) selectTecnico.value = ''; 
            if (selectEsporteEquipe) selectEsporteEquipe.value = ''; 
            
            // Recarregar dados relevantes após o cadastro de equipe
            todosAtletas = await fetchData(urlAtletas);
            popularSelectTecnicos();
            popularSelectEsportes(selectEsporteEquipe);

        } catch (error) {
            console.error('Erro no cadastro de equipe:', error);
            showMessage(`Erro ao cadastrar equipe: ${error.message || 'Verifique o console para mais detalhes.'}`, 'error');
        }
    });
} else {
    console.warn("Elemento 'form-cadastro-equipe' não encontrado. O listener de submit não foi anexado.");
}


// Funções de popular tabelas e listas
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
        const response = await fetch(resultadosAPI_URL);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }
        const jogos = await response.json();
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
        const response = await fetch(eventosAPI_URL);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }
        const eventos = await response.json();
        if (eventos.length === 0) {
            if (eventosList) eventosList.innerHTML = `<p class="loading-indicator">Nenhum evento disponível.</p>`;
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


// Event Listeners para as abas
if (tabClassificacao) tabClassificacao.addEventListener('click', () => showTabContent('classificacao'));
if (tabResultados) tabResultados.addEventListener('click', () => showTabContent('resultados'));
if (tabEventos) tabEventos.addEventListener('click', () => showTabContent('eventos'));
if (tabCadastro) tabCadastro.addEventListener('click', () => showTabContent('cadastro'));
if (tabEsportes) tabEsportes.addEventListener('click', () => showTabContent('esportes')); // Listener para a aba Esportes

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
    } else if (tabId === 'cadastro') {
        targetContent = contentCadastro;
        targetButton = tabCadastro;
        // Funções para popular selects ao abrir a aba de cadastro
        popularCursos(cursoSelectUsuario);
        popularSelectTecnicos(); // Popula o select de técnicos para equipe
        popularSelectEsportes(selectEsporteEquipe); // Popula o select de esportes para equipe
        popularSelectAtletas(); // Popula o select de atletas para o formulário de cadastro de equipe
    } else if (tabId === 'esportes') {
        targetContent = contentEsportes;
        targetButton = tabEsportes;
        popularListaEsportes();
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
    todosAtletas = await fetchData(urlAtletas); // Carrega todos os atletas
    todosTecnicos = await fetchData(urlTecnicos); // Carrega todos os técnicos
});
