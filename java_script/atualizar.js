// Adiciona a funcionalidade de mostrar/ocultar a senha para o campo 'Nova senha'
const togglePassword = document.querySelector('#togglePassword');
const passwordInput = document.querySelector('#senha');

togglePassword.addEventListener('click', function (e) {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    this.querySelector('i').classList.toggle('fa-eye-slash');
});

// Adiciona a funcionalidade de mostrar/ocultar a senha para o campo 'Confirmar Nova Senha'
const toggleConfirmPassword = document.querySelector('#toggleConfirmPassword');
const confirmPasswordInput = document.querySelector('#confirmaSenha');

toggleConfirmPassword.addEventListener('click', function (e) {
    const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    confirmPasswordInput.setAttribute('type', type);
    this.querySelector('i').classList.toggle('fa-eye-slash');
});


// Sua lógica de atualização de senha existente
document.getElementById('idForm').addEventListener("submit", function(event) {
    event.preventDefault(); 

    const email = document.getElementById('login').value;
    const novaSenha = document.getElementById('senha').value;
    const confirmaSenha = document.getElementById('confirmaSenha').value;
    const messageElement = document.getElementById('message'); 

    messageElement.textContent = ''; 
    messageElement.style.color = 'red'; 
    
    if (novaSenha !== confirmaSenha) {
        messageElement.textContent = 'As senhas não coincidem!';
        return;
    }
    if (novaSenha.length < 6) { 
        messageElement.textContent = 'A senha deve ter no mínimo 6 caracteres.';
        return;
    }

    const updateData = {
        password: novaSenha
    };

    const updateApiUrl = `http://localhost:8080/v1/api/${email}`;

    fetch(updateApiUrl, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    })
    .then(response => {
        if (response.ok) {
            messageElement.textContent = 'Senha atualizada com sucesso!';
            messageElement.style.color = 'green';
            document.getElementById('idForm').reset();
        } else if (response.status === 404) {
            return response.text().then(msg => { throw new Error(msg); });
        } else {
            return response.text().then(msg => { throw new Error(msg || 'Erro ao atualizar a senha. Tente novamente.'); });
        }
    })
    .catch(error => {
        messageElement.textContent = error.message;
        messageElement.style.color = 'red';
        console.error('Erro ao atualizar a senha:', error);
    });
});