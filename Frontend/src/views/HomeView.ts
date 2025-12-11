import { createElement } from '../utils/dom.js';
import { Navbar } from '../components/Navbar.js';

/**
 * Renders the home view: nickname input + game mode selection.
 */
export function HomeView(): HTMLElement {
    const container = createElement(
    'div',
    { 
      className: 'w-full min-h-screen bg-gradient-to-br from-gray-900 to-black p-4'
    },
    null,
    Navbar(),
    
    createElement(
      'main',
      { 
        className: 'max-w-6xl mx-auto p-4 mt-20 space-y-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-8 items-start'
      },
      null,
      
      // Sección izquierda: Nickname
      createElement(
        'section',
        { 
          className: 'bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-gray-700'
        },
        null,
        createElement('h2', { 
          className: 'text-2xl font-bold mb-4 text-blue-400' 
        }, '🎮 Configura tu Perfil'),
        
        nicknameForm(),
        
        // Información adicional
        createElement(
          'div',
          { className: 'mt-6 p-4 bg-gray-900/50 rounded-lg border border-gray-700' },
          null,
          createElement('h3', { className: 'font-bold text-lg mb-2 text-gray-300' }, '¿Para qué sirve?'),
          createElement('p', { className: 'text-gray-400 text-sm' }, 
            'Tu nickname será visible para otros jugadores en partidas, torneos y rankings.')
        )
      ),
      // Sección derecha: Login/Register
      createElement(
        'section',
        { 
          className: 'bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-gray-700'
        },
        null,
        createElement('h2', { 
          className: 'text-2xl font-bold mb-4 text-green-400' 
        }, '🔐 Acceso a Pong Arena'),
        
        // Tabs para Login/Register
        createTabs(),
        
        // Aquí se mostrarán los formularios según la pestaña activa
        createElement('div', { id: 'auth-forms', className: 'mt-4' })
      )
    )
  );
  
  // Inicializar los formularios
  setTimeout(() => initializeAuthForms(), 0);
  
  return container;
}

/**
 * Creates tabs for Login and Register.
 */
function createTabs(): HTMLElement {
  const tabsContainer = createElement('div', {
    className: 'flex border-b border-gray-700'
  });
  
  const registerTab = createElement(
    'button',
    {
      className: 'flex-1 py-3 font-medium text-center border-b-2 border-green-500 text-green-400',
      onclick: () => switchToTab('register')
    },
    'Registro'
  );
  
  const loginTab = createElement(
    'button',
    {
      className: 'flex-1 py-3 font-medium text-center border-b-2 border-transparent text-gray-400 hover:text-gray-300',
      onclick: () => switchToTab('login')
    },
    'Login'
  );
  
  tabsContainer.appendChild(registerTab);
  tabsContainer.appendChild(loginTab);
  
  return tabsContainer;
}

/**
 * Switches between login and register tabs.
 */
function switchToTab(tab: 'login' | 'register'): void {
  const tabs = document.querySelectorAll('#auth-forms ~ div button');
  const formsContainer = document.getElementById('auth-forms');
  
  if (!formsContainer) return;
  
  // Actualizar pestañas activas
  tabs.forEach((tabBtn, index) => {
    if ((tab === 'register' && index === 0) || (tab === 'login' && index === 1)) {
      tabBtn.classList.remove('border-transparent', 'text-gray-400', 'hover:text-gray-300');
      tabBtn.classList.add('border-green-500', 'text-green-400');
    } else {
      tabBtn.classList.remove('border-green-500', 'text-green-400');
      tabBtn.classList.add('border-transparent', 'text-gray-400', 'hover:text-gray-300');
    }
  });
  
  // Mostrar formulario correspondiente
  formsContainer.innerHTML = '';
  if (tab === 'register') {
    formsContainer.appendChild(registerForm());
  } else {
    formsContainer.appendChild(loginForm());
  }
}

/**
 * Initializes the auth forms.
 */
function initializeAuthForms(): void {
  const formsContainer = document.getElementById('auth-forms');
  console.log("initializeAuthForms");
  if (formsContainer) {
    formsContainer.appendChild(registerForm());
  }
}


/**
 * Creates the nickname input form.
 */
function nicknameForm(): HTMLElement {
  const form = createElement('form', {
    className: 'space-y-4',
    id: 'nickname-form'
  }) as HTMLFormElement;

  const inputGroup = createElement(
    'div',
    { className: 'flex flex-col' },
    null,
    createElement('label', { 
      htmlFor: 'nickname', 
      className: 'text-sm font-medium text-gray-300 mb-1' 
    }, 'Tu apodo'),
    
    createElement('input', {
      id: 'nickname',
      name: 'nickname',
      type: 'text',
      placeholder: 'Ej: PlayerOne',
      className: 'px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500',
      required: true,
      minLength: '3',
      maxLength: '20'
    }),
    
    createElement('div', { className: 'flex items-center mt-2' }, null,
      createElement('div', { className: 'w-2 h-2 rounded-full bg-green-500 mr-2' }),
      createElement('span', { className: 'text-xs text-gray-400' }, 
        'Disponible - 3-20 caracteres')
    )
  );

  const submitBtn = createElement(
    'button',
    {
      type: 'submit',
      className: 'w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-medium transition-all duration-300 transform hover:scale-[1.02]'
    },
    'Guardar Nickname'
  ) as HTMLButtonElement;

  form.appendChild(inputGroup);
  form.appendChild(submitBtn);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const nickname = formData.get('nickname') as string;
    
    if (nickname && nickname.length >= 3 && nickname.length <= 20) {
      try {
        // Guardar en sessionStorage
        sessionStorage.setItem('nickname', nickname.trim());
        
        // Mostrar mensaje de éxito
        showNotification('✅ Nickname guardado correctamente', 'success');
        
        // Cambiar estilo del botón
        submitBtn.textContent = '✓ Guardado';
        submitBtn.disabled = true;
        submitBtn.className = 'w-full py-3 bg-green-600 rounded-lg font-medium cursor-not-allowed';
        
        setTimeout(() => {
          submitBtn.textContent = 'Guardar Nickname';
          submitBtn.disabled = false;
          submitBtn.className = 'w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg font-medium transition-all duration-300 transform hover:scale-[1.02]';
        }, 2000);
        
      } catch (error) {
        showNotification('❌ Error al guardar el nickname', 'error');
      }
    }
  });

  return form;
}
/**
 * Creates the register form.
 */
function registerForm(): HTMLElement {
  const form = createElement('form', {
    className: 'space-y-4',
    id: 'register-form'
  }) as HTMLFormElement;
  console.log("dins de register form");
  const fields = [
    {
      id: 'reg-alias',
      name: 'alias',
      label: 'Alias',
      type: 'text',
      placeholder: 'Tu nombre de jugador',
      required: true,
      minLength: 3,
      maxLength: 20
    },
    {
      id: 'reg-email',
      name: 'email',
      label: 'Email',
      type: 'email',
      placeholder: 'tucorreo@ejemplo.com',
      required: true
    },
    {
      id: 'reg-image',
      name: 'image_path',
      label: 'URL de Imagen (opcional)',
      type: 'url',
      placeholder: 'http://defoult/tu-imagen.jpg',
      required: false
    }
  ];

    fields.forEach(field => {
    // Crear atributos específicos para cada campo
    const inputAttrs: Record<string, string> = {
      id: field.id,
      name: field.name,
      type: field.type,
      placeholder: field.placeholder,
      className: 'px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-white placeholder-gray-500'
    };
    
    // Solo aplicar required como string
    if (field.required) {
      inputAttrs.required = 'true';
    }
    
    // Aplicar minLength y maxLength SOLO si el campo los tiene definidos
    if (field.minLength !== undefined) {
      inputAttrs.minLength = field.minLength.toString();
    }
    
    if (field.maxLength !== undefined) {
      inputAttrs.maxLength = field.maxLength.toString();
    }
    
    const fieldGroup = createElement(
      'div',
      { className: 'flex flex-col' },
      null,
      createElement('label', { 
        htmlFor: field.id, 
        className: 'text-sm font-medium text-gray-300 mb-1' 
      }, field.label),
      
      createElement('input', inputAttrs)
    );
    
    // Añadir indicador de caracteres SOLO para el alias
    if (field.name === 'alias') {
      const charIndicator = createElement(
        'div',
        { className: 'flex items-center mt-2' },
        null,
        createElement('div', { className: 'w-2 h-2 rounded-full bg-green-500 mr-2' }),
        createElement('span', { className: 'text-xs text-gray-400' }, 
          '3-20 caracteres')
      );
      fieldGroup.appendChild(charIndicator);
    }
    
    form.appendChild(fieldGroup);
  });

  const submitBtn = createElement(
    'button',
    {
      type: 'submit',
      className: 'w-full py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-lg font-medium transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center'
    },
    null,
    createElement('span', { className: 'mr-2' }, '📧'),
    createElement('span', {}, 'Registrarse con Email')
  ) as HTMLButtonElement;

  form.appendChild(submitBtn);

  // Info sobre el proceso
  const infoText = createElement(
    'div',
    { className: 'mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-700' },
    null,
    createElement('p', { className: 'text-sm text-gray-400' }, 
      '⚠️ Te enviaremos un magic link a tu email para verificar tu cuenta.')
  );
  
  form.appendChild(infoText);

  // Modifica el evento submit de registerForm:

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="animate-spin mr-2">⟳</span>Enviando...';
    
    try {
      // Obtener valores directamente
      const aliasInput = form.querySelector('#reg-alias') as HTMLInputElement;
      const emailInput = form.querySelector('#reg-email') as HTMLInputElement;
      const imageInput = form.querySelector('#reg-image') as HTMLInputElement;
      
      const data = {
        alias: aliasInput?.value.trim() || '',
        email: emailInput?.value.trim().toLowerCase() || '', // Convertir a minúsculas
        image_path: imageInput?.value.trim() || 'assets/default.png'
      };

      console.log('Datos a enviar:', data); // Debug

      // Validaciones básicas
      if (!data.alias || !data.email) {
        throw new Error('Por favor, completa todos los campos obligatorios');
      }
      
      if (data.alias.length < 3 || data.alias.length > 20) {
        throw new Error('El alias debe tener entre 3 y 20 caracteres');
      }
      
      // Validar email según el regex del backend
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(data.email)) {
        throw new Error('Por favor, introduce un email válido');
      }
      
      // Enviar petición al backend con manejo de CORS
      const response = await fetch('http://localhost:3000/user/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        mode: 'cors', // Añadir modo CORS explícito
        credentials: 'same-origin', // o 'include' si necesitas cookies
        body: JSON.stringify(data)
      });
      
      console.log('Response status:', response.status); // Debug
      
      // Intentar obtener el cuerpo de la respuesta incluso si hay error
      let result;
      try {
        result = await response.json();
        console.log('Response data:', result); // Debug
      } catch (jsonError) {
        console.error('Error parsing JSON:', jsonError);
        result = { message: 'Error procesando la respuesta del servidor' };
      }
      
      if (response.ok) {
        showNotification('✅ Magic link enviado a tu email!', 'success');
        
        // Limpiar formulario
        form.reset();
        
        // Mostrar instrucciones
        const instructions = createElement(
          'div',
          { 
            className: 'mt-4 p-4 bg-blue-900/30 border border-blue-700 rounded-lg'
          },
          null,
          createElement('h4', { className: 'font-bold text-blue-300 mb-2' }, '📬 Revisa tu email'),
          createElement('p', { className: 'text-sm text-blue-400 mb-2' }, 
            `Hemos enviado un enlace mágico a ${data.email}. Haz clic en él para completar el registro.`),
          createElement('p', { className: 'text-xs text-gray-400' }, 
            'Si no ves el email, revisa tu carpeta de spam. El link expira en 15 minutos.')
        );
        
        form.appendChild(instructions);
        
      } else {
        // Mostrar error específico del backend si está disponible
        const errorMessage = result?.message || 
                            result?.error || 
                            `Error ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }
      
    } catch (error: any) {
      console.error('Register error completo:', error);
      showNotification(`❌ ${error.message}`, 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span class="mr-2">📧</span>Registrarse con Email';
    }
  });
  return form;
}

/**
 * Creates the login form.
 */
function loginForm(): HTMLElement {
  const form = createElement('form', {
    className: 'space-y-4',
    id: 'login-form'
  }) as HTMLFormElement;

  const emailGroup = createElement(
    'div',
    { className: 'flex flex-col' },
    null,
    createElement('label', { 
      htmlFor: 'login-email', 
      className: 'text-sm font-medium text-gray-300 mb-1' 
    }, 'Email'),
    
    createElement('input', {
      id: 'login-email',
      name: 'email',
      type: 'email',
      placeholder: 'tucorreo@ejemplo.com',
      className: 'px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-white placeholder-gray-500',
      required: true
    })
  );

  const submitBtn = createElement(
    'button',
    {
      type: 'submit',
      className: 'w-full py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 rounded-lg font-medium transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center'
    },
    null,
    createElement('span', { className: 'mr-2' }, '🔑'),
    createElement('span', {}, 'Iniciar Sesión con Email')
  ) as HTMLButtonElement;

  form.appendChild(emailGroup);
  form.appendChild(submitBtn);

  // Info sobre el proceso
  const infoText = createElement(
    'div',
    { className: 'mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-700' },
    null,
    createElement('p', { className: 'text-sm text-gray-400' }, 
      '⚠️ Te enviaremos un magic link a tu email para acceder sin contraseña.')
  );
  
  form.appendChild(infoText);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="animate-spin mr-2">⟳</span>Enviando...';
    
    try {
      const formData = new FormData(form);
      const email = formData.get('email') as string;
      
      if (!email) {
        throw new Error('Por favor, introduce tu email');
      }
      
      // Enviar petición al backend
      const response = await fetch('http://localhost:3000/user/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        showNotification('✅ Magic link enviado a tu email!', 'success');
        
        // Limpiar formulario
        form.reset();
        
        // Mostrar instrucciones
        const instructions = createElement(
          'div',
          { 
            className: 'mt-4 p-4 bg-purple-900/30 border border-purple-700 rounded-lg animate-pulse'
          },
          null,
          createElement('h4', { className: 'font-bold text-purple-300 mb-2' }, '📬 Revisa tu email'),
          createElement('p', { className: 'text-sm text-purple-400' }, 
            'Hemos enviado un enlace mágico a tu correo. Haz clic en él para acceder.'),
          createElement('p', { className: 'text-xs text-gray-400 mt-2' }, 
            'Si no ves el email, revisa tu carpeta de spam.')
        );
        
        form.appendChild(instructions);
        
      } else {
        throw new Error(result.message || 'Error en el login');
      }
      
    } catch (error: any) {
      showNotification(`❌ ${error.message}`, 'error');
      console.error('Login error:', error);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span class="mr-2">🔑</span>Iniciar Sesión con Email';
    }
  });

  return form;
}

/**
 * Shows a notification message.
 */
function showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
  // Remover notificaciones anteriores
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();
  
  const colors = {
    success: 'bg-green-900/90 border-green-700 text-green-300',
    error: 'bg-red-900/90 border-red-700 text-red-300',
    info: 'bg-blue-900/90 border-blue-700 text-blue-300'
  };
  
  const notification = createElement(
    'div',
    {
      className: `notification fixed top-24 right-4 z-50 p-4 rounded-lg border ${colors[type]} shadow-2xl animate-slide-in`
    },
    message
  );
  
  document.body.appendChild(notification);
  
  // Auto-remover después de 5 segundos
  setTimeout(() => {
    notification.classList.remove('animate-slide-in');
    notification.classList.add('animate-slide-out');
    setTimeout(() => notification.remove(), 300);
  }, 5000);
}

/**
 * Adds CSS animations for notifications.
 */
const style = document.createElement('style');
style.textContent = `
  @keyframes slide-in {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slide-out {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
  
  .animate-slide-in {
    animation: slide-in 0.3s ease-out forwards;
  }
  
  .animate-slide-out {
    animation: slide-out 0.3s ease-in forwards;
  }
  
  /* Responsive */
  @media (max-width: 768px) {
    main {
      grid-template-columns: 1fr !important;
      gap: 2rem !important;
    }
  }
`;
document.head.appendChild(style);

export default  showNotification;