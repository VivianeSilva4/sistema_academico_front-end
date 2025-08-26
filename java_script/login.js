// Adiciona a funcionalidade de mostrar/ocultar a senha
const togglePassword = document.querySelector('#togglePassword');
const passwordInput = document.querySelector('#senha');

togglePassword.addEventListener('click', function (e) {
    // Altera o tipo do input de 'password' para 'text' e vice-versa
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    // Alterna o ícone de olho aberto para olho fechado
    this.querySelector('i').classList.toggle('fa-eye-slash');
});

// Sua lógica de login existente, exatamente como você a forneceu.
document.querySelector('#bnts').addEventListener("click", function(event) {
    event.preventDefault(); 

    const email = document.getElementById('login').value;
    const password = document.getElementById('senha').value;

    const errorMessageElement = document.getElementById('erro');
    
    errorMessageElement.textContent = '';

    const loginData = {
        email: email,
        password: password
    };

    const loginApiUrl = 'http://localhost:8080/v1/api/login'; 

    fetch(loginApiUrl, {
        method: 'POST', 
        headers: {
            'Content-Type': 'application/json' 
        },
        body: JSON.stringify(loginData) 
    })
    .then(response => {
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('E-mail ou senha inválidos. Por favor, tente novamente.');
            } else {
                throw new Error('Erro ao tentar fazer login. Por favor, verifique sua conexão ou tente novamente mais tarde.');
            }
        }
        
        return response.json();
    })
    .then(data => {
        
        const userRole = data.role; 

        switch (userRole) {
            case 'coordenador':
                window.location.href = 'coordenador.html'; 
                break;
            case 'tecnico':
                window.location.href = 'tecnico.html'; 
                break;
            case 'arbitro':
                window.location.href = 'a.html'; 
                break;
            case 'atleta':
                window.location.href = 'atleta.html';  
                break;
            default:
                errorMessageElement.textContent = 'Tipo de usuário não reconhecido. Por favor, contacte o administrador do sistema.';
        }
    })
    .catch(error => {
        errorMessageElement.textContent = error.message;
        console.error('Erro de login:', error);
    });
});