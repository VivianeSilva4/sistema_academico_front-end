document.querySelector('#bnt').addEventListener("click", function(event){
   event.preventDefault();

   
   const nome = document.getElementById('nome').value;
   const apelido = document.getElementById('apelido').value;
   const telefone = document.getElementById('telefone').value;
   const email = document.getElementById('email').value;
   const senha = document.getElementById('senha').value;
   const matricula = document.getElementById('matricula').value;
   const curso = document.getElementById('curso-select').value;
   const tipo = document.getElementById('tipo-select').value;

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

   

   fetch('http://localhost:8080/v1/api/usuarios', {
      method: 'POST',
      headers: {
         'Content-Type': 'application/json'
      },
      body: JSON.stringify(dados)
   })
   .then(response => {
  if (!response.ok) {
    if(response.status >= 400){
      throw new Error('Erro na resposta do servidor.');
    }
  }

  if (response.status === 204 || response.status === 201) { 
    return null; 
  }

  return response.json(); 
}).then(data => {
      if (data) {
         console.log('Dados recebidos do back-end:', data);
         alert('Mensagem enviada com sucesso!');
      } else {
         console.log('Requisição bem-sucedida, mas sem dados de retorno.');
         alert('Usuário cadastrado com sucesso!');
      }
      document.getElementById('caixa').reset();
   })
   .catch(error => {
      console.error('Erro ao enviar o formulário:', error);
      alert('Ocorreu um erro ao enviar a mensagem. Tente novamente.');
   });
})

document.addEventListener('DOMContentLoaded', () => {
    const cursoSelect = document.getElementById('curso-select');
    const apiUrl = 'http://localhost:8080/v3/api/lista'; // Substitua pelo seu endpoint real

    // Função para buscar os cursos do backend
    function buscarCursos() {
        fetch(apiUrl)
            .then(response => {
                // Verifica se a requisição foi bem-sucedida
                if (!response.ok) {
                    throw new Error(`Erro na rede: ${response.statusText}`);
                }
                return response.json();
            })
            .then(data => {
                // Itera sobre os dados recebidos e cria as opções
                data.forEach(curso => {
                    const option = document.createElement('option');
                    option.value = curso.id;       // O valor será o ID do curso
                    option.textContent = curso.nome; // O texto visível será o nome do curso
                    cursoSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error('Houve um problema ao buscar os cursos:', error);
                // Exibe uma mensagem de erro para o usuário
                const errorOption = document.createElement('option');
                errorOption.textContent = 'Não foi possível carregar os cursos';
                errorOption.disabled = true;
                cursoSelect.appendChild(errorOption);
            });
    }

    // Chama a função para buscar os cursos quando a página carregar
    buscarCursos();
});