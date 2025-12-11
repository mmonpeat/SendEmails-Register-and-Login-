import showNotification from '../views/HomeView.js'

export async function verifyMagicLinkToken(token: string): Promise<{success: boolean; user?: any; message: string}> {
  try {
    // Verificar token de registro
    const response = await fetch('http://localhost:3000/verify-register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token })
    });
    
    if (response.ok) {
      const result = await response.json();
      return { success: true, user: result.data, message: result.message };
    }
    
    // Si no es token de registro, probar con login
    const loginResponse = await fetch('http://localhost:3000/verify-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token })
    });
    
    if (loginResponse.ok) {
      const result = await loginResponse.json();
      
      // Guardar datos de usuario en localStorage/sessionStorage
      if (result.data) {
        localStorage.setItem('user', JSON.stringify(result.data));
        sessionStorage.setItem('isAuthenticated', 'true');
        
        // Guardar también el nickname si no existe
        if (!sessionStorage.getItem('nickname') && result.data.alias) {
          sessionStorage.setItem('nickname', result.data.alias);
        }
      }
      
      return { success: true, user: result.data, message: result.message };
    }
    
    return { success: false, message: 'Token inválido o expirado' };
    
  } catch (error) {
    console.error('Token verification error:', error);
    return { success: false, message: 'Error de conexión con el servidor' };
  }
}

/**
 * Función para verificar si hay token en la URL (cuando el usuario hace clic en el magic link)
 */
export function checkForMagicLinkToken(): void {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');
  
  if (token) {
    // Limpiar la URL
    window.history.replaceState({}, document.title, window.location.pathname);
    
    // Mostrar carga
    const loading = document.createElement('div');
    loading.className = 'fixed inset-0 bg-black/80 flex items-center justify-center z-50';
    loading.innerHTML = `
      <div class="bg-gray-800 p-8 rounded-2xl border border-gray-700 text-center">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
        <p class="text-xl font-bold text-green-400">Verificando magic link...</p>
        <p class="text-gray-400 mt-2">Por favor, espera un momento</p>
      </div>
    `;
    document.body.appendChild(loading);
    
    // Verificar token
    verifyMagicLinkToken(token).then(result => {
      loading.remove();
      
      if (result.success) {
        showNotification(`✅ ${result.message}`, 'success');
        
        // Redirigir a la página principal después de 2 segundos
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      } else {
        showNotification(`❌ ${result.message}`, 'error');
      }
    });
  }
}
