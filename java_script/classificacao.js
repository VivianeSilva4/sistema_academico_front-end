
const urlAPI = 'http://localhost:8080/api/classificacao/todos';
const tabelasContainer = document.getElementById('tabelas-container');

async function popularTabelasPorGrupo() {
    try {
        const response = await fetch(urlAPI);
        if (!response.ok) {
            throw new Error(`Erro na rede: ${response.statusText}`);
        }

        const dadosPorGrupo = await response.json();

        // Para cada grupo (ex: "Grupo A", "Grupo B")
        for (const [nomeGrupo, dadosClassificacao] of Object.entries(dadosPorGrupo)) {

            // Cria um contêiner para a nova tabela
            const tabelaDiv = document.createElement('div');
            tabelaDiv.classList.add('tabela-grupo-card'); // Usando a nova classe de card

            // Cria e adiciona o cabeçalho do grupo
            const tituloGrupo = document.createElement('h2');
            tituloGrupo.textContent = nomeGrupo;
            tabelaDiv.appendChild(tituloGrupo);

            // Cria a tabela
            const tabela = document.createElement('table');
            tabela.classList.add('classificacao-table'); // Usando a nova classe de tabela

            // Adiciona o cabeçalho da tabela (thead)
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

            // Preenche o corpo da tabela com os dados do grupo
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

    } catch (error) {
        console.error("Erro ao carregar dados da API:", error);
        tabelasContainer.innerHTML = `<p class="error-message">Não foi possível carregar a classificação. Verifique se o backend está a correr e se o endpoint está correto.</p>`;
    }
}

document.addEventListener('DOMContentLoaded', popularTabelasPorGrupo);