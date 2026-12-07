import './auth.css';
const registerForm = document.querySelector('#register-form');
const loginForm = document.querySelector('#login-form');
const message = document.querySelector('#message');

// Registration
if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const name = document.querySelector('#name').value;
        const email = document.querySelector('#email').value;
        const password = document.querySelector('#password').value;

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            message.textContent = 'Registration successful!';
            message.style.color = 'green';

            window.location.href = '/login.html';

        } catch (error) {
            message.textContent = error.message;
            message.style.color = 'red';
        }
    });
}

// Login
if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const email = document.querySelector('#email').value;
        const password = document.querySelector('#password').value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            sessionStorage.setItem('token', data.token);

            window.location.href = '/index.html';

        } catch (error) {
            message.textContent = error.message;
            message.style.color = 'red';
        }
    });
}