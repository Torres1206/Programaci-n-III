const connectionStatus = document.querySelector('#connection-status');

async function verifyServer() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) throw new Error('El servidor no respondio correctamente.');

    connectionStatus.classList.add('is-online');
    connectionStatus.innerHTML = '<span class="connection-dot" aria-hidden="true"></span>Sistema disponible';
  } catch {
    connectionStatus.classList.add('is-offline');
    connectionStatus.innerHTML = '<span class="connection-dot" aria-hidden="true"></span>Sin conexion';
  }
}

verifyServer();
