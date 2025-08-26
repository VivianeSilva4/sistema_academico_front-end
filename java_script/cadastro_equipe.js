const urlTecnicos = 'http://localhost:8080/v1/api/usuarios/tecnicos'; 
const urlAtletas = 'http://localhost:8080/v1/api/usuarios/atletas';  
const urlEsportes = 'http://localhost:8080/v5/api/lista'; 
const urlCadastroEquipe = 'http://localhost:8080/v7/api/equipes/post'; 

const selectTecnico = document.getElementById('select-tecnico');
const selectAtletas = document.getElementById('select-atletas');
const selectEsporte = document.getElementById('select-esporte'); // Novo elemento
const cursoEquipeInput = document.getElementById('curso-equipe');
const formCadastroEquipe = document.getElementById('form-cadastro-equipe');

let todosAtletas = []; 
let todosTecnicos = []; 
let todosEsportes = []; 

async function fetchData(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Erro ao carregar dados do endpoint: ${url} - ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        console.error('Falha na requisição:', error);
        return [];
    }
}

async function popularSelectTecnicos() {
    todosTecnicos = await fetchData(urlTecnicos);
    selectTecnico.innerHTML = '<option value="" disabled selected>Selecione um técnico</option>'; 
    
    todosTecnicos.forEach(tecnico => {
        const option = document.createElement('option');
        option.value = tecnico.id;
        option.textContent = tecnico.nomeCompleto;
        
        option.dataset.cursoId = tecnico.curso ? tecnico.curso.id : ''; 
        option.dataset.nomeCurso = tecnico.curso ? tecnico.curso.nome : 'N/A'; 
        
        selectTecnico.appendChild(option);
    });
}

async function popularSelectEsportes() { // Nova função para popular esportes
    todosEsportes = await fetchData(urlEsportes);
    selectEsporte.innerHTML = '<option value="" disabled selected>Selecione um esporte</option>';

    todosEsportes.forEach(esporte => {
        const option = document.createElement('option');
        option.value = esporte.id;
        option.textContent = esporte.nome;
        selectEsporte.appendChild(option);
    });
}


function popularSelectAtletas(cursoId) {
    selectAtletas.innerHTML = ''; 
    
    const atletasDoCurso = todosAtletas.filter(atleta => atleta.curso && atleta.curso.id == cursoId);
    
    if (atletasDoCurso.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'Nenhum atleta encontrado para este curso';
        option.disabled = true;
        selectAtletas.appendChild(option);
    } else {
        atletasDoCurso.forEach(atleta => {
            const option = document.createElement('option');
            option.value = atleta.id;
            option.textContent = atleta.nomeCompleto;
            selectAtletas.appendChild(option);
        });
    }
}

selectTecnico.addEventListener('change', (event) => {
    const selectedOption = event.target.options[event.target.selectedIndex];
    const cursoId = selectedOption.dataset.cursoId;
    const nomeCurso = selectedOption.dataset.nomeCurso;

    cursoEquipeInput.value = nomeCurso || ''; 
    popularSelectAtletas(cursoId); 
});

document.addEventListener('DOMContentLoaded', async () => {
    await popularSelectTecnicos();
    await popularSelectEsportes(); // Carrega os esportes
    todosAtletas = await fetchData(urlAtletas); 
});

formCadastroEquipe.addEventListener('submit', async (event) => {
    event.preventDefault(); 

    const nomeEquipe = document.getElementById('nome-equipe').value;
    const tecnicoId = selectTecnico.value;
    const esporteId = selectEsporte.value; // Pega o ID do esporte selecionado
    const cursoId = selectTecnico.options[selectTecnico.selectedIndex].dataset.cursoId; // Pega o ID do curso do técnico

    const atletasSelecionados = Array.from(selectAtletas.options)
                                   .filter(option => option.selected)
                                   .map(option => parseInt(option.value)); 

    if (!nomeEquipe || !tecnicoId || !esporteId || !cursoId || atletasSelecionados.length === 0) {
        alert('Por favor, preencha todos os campos e selecione ao menos um atleta.');
        return;
    }

    const dadosEquipe = {
        nome: nomeEquipe,
        tecnicoDaEquipe: parseInt(tecnicoId), // Nome da propriedade conforme EquipeRequestDto
        esporte: parseInt(esporteId),         // Nome da propriedade conforme EquipeRequestDto
        curso: parseInt(cursoId),             // Nome da propriedade conforme EquipeRequestDto
        atletas: atletasSelecionados,          // Nome da propriedade conforme EquipeRequestDto
    };

    console.log('Dados a serem enviados:', dadosEquipe);

    try {
        const response = await fetch(urlCadastroEquipe, {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(dadosEquipe) 
        });

        if (!response.ok) {
            const errorBody = await response.json(); // Tenta ler o corpo do erro como JSON
            const errorMessage = errorBody.message || `Erro: ${response.statusText}`;
            throw new Error(`Erro ao cadastrar equipe: ${errorMessage}`);
        }

        alert('Equipe cadastrada com sucesso! 🎉');
        formCadastroEquipe.reset(); 
        cursoEquipeInput.value = ''; 
        selectAtletas.innerHTML = ''; 
        selectTecnico.value = ''; 
        selectEsporte.value = ''; // Reseta o select do esporte

    } catch (error) {
        console.error('Erro no cadastro:', error);
        alert('Equipe já foi cadastrada');
    }
});