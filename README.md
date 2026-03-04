# WebRTC P2P Demo con PeerJS

## Descripción del Proyecto

He desarrollado una aplicación web completa que implementa comunicación punto a punto (P2P) en tiempo real utilizando WebRTC y la librería PeerJS. Este proyecto demuestra mi capacidad para implementar tecnologías de comunicación web modernas, permitiendo videollamadas directas entre dos navegadores sin necesidad de servidores intermedios para el flujo de datos.

La aplicación ofrece una interfaz intuitiva y responsiva que funciona tanto en dispositivos móviles como en escritorio, con un diseño moderno y una experiencia de usuario optimizada.

## ¿Qué es WebRTC?

WebRTC (Web Real-Time Communication) es una tecnología de código abierto desarrollada por Google que permite la comunicación en tiempo real directamente entre navegadores web. Proporciona APIs para el acceso a cámaras y micrófonos, así como para el establecimiento de conexiones P2P seguras.

En mi proyecto, utilizo WebRTC para:

- Capturar video y audio desde los dispositivos del usuario mediante `navigator.mediaDevices.getUserMedia()`
- Establecer conexiones directas entre pares sin servidores intermediarios
- Transmitir flujos de video en tiempo real con baja latencia
- Implementar NAT traversal para superar las limitaciones de red

## ¿Qué es PeerJS?

PeerJS es una librería JavaScript que simplifica enormemente el desarrollo de aplicaciones WebRTC. Abstrae la complejidad de la API nativa de WebRTC proporcionando una interfaz más sencilla y manejable.

En mi implementación, PeerJS me permite:

- Gestionar la conexión con servidores STUN/TURN automáticamente
- Simplificar el proceso de establecimiento de llamadas con métodos como `peer.call()` y `call.answer()`
- Manejar eventos de conexión de forma estructurada
- Abstraer la configuración de servidores ICE (Interactive Connectivity Establishment)

## ¿Cómo funciona la comunicación P2P en este proyecto?

He implementado un sistema de comunicación P2P que sigue el siguiente flujo técnico:

### 1. Inicialización y Conexión
- Al cargar la página, mi aplicación crea una instancia de PeerJS que se conecta automáticamente a los servidores públicos de PeerJS
- Se genera un identificador único (Peer ID) que se muestra inmediatamente en la interfaz
- Este ID sirve como "dirección" para que otros usuarios puedan conectarse

### 2. Descubrimiento de Pares
- Los usuarios intercambian sus Peer IDs mediante cualquier canal externo (mensaje, correo, etc.)
- El ID remoto se ingresa manualmente en el campo correspondiente
- Este enfoque simula aplicaciones reales donde el descubrimiento de pares requiere un mecanismo externo

### 3. Establecimiento de Conexión
- Cuando un usuario inicia una llamada, PeerJS utiliza el Peer ID remoto para localizar al otro par
- Se establece una conexión mediante los servidores STUN de Google para NAT traversal
- Se negocian las capacidades multimedia y se establecen las rutas de comunicación

### 4. Transmisión de Media
- Una vez establecida la conexión, los flujos de video y audio se transmiten directamente entre los navegadores
- No hay servidores intermediarios en el flujo de datos, garantizando privacidad y baja latencia
- La conexión se mantiene activa mientras ambos usuarios permanezcan en la página

## Flujo Técnico de Conexión Detallado

### Paso 1: Configuración Inicial
```javascript
// Creación del peer con configuración ICE
this.peer = new Peer({
    debug: 3,
    config: {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ]
    }
});
```

### Paso 2: Manejo de Eventos
Mi aplicación implementa un sistema completo de manejo de eventos:

- **peer.on('open')**: Se activa cuando la conexión con el servidor PeerJS es exitosa
- **peer.on('call')**: Se dispara cuando se recibe una llamada entrante
- **call.on('stream')**: Se ejecuta cuando se recibe el flujo de video remoto
- **call.on('close')**: Maneja la finalización de la llamada

### Paso 3: Captura de Media Local
```javascript
this.localStream = await navigator.mediaDevices.getUserMedia({
    video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user'
    },
    audio: true
});
```

### Paso 4: Establecimiento de Llamada
- **Llamada saliente**: `peer.call(remoteId, localStream)`
- **Contestación de llamada**: `call.answer(localStream)`
- **Recepción de stream**: `call.on('stream', (remoteStream) => {...})`

## Características Implementadas

### Funcionalidades Principales
- **Generación automática de Peer ID**: Cada usuario recibe un identificador único al cargar la página
- **Captura de video y audio**: Acceso a cámara y micrófono con manejo de permisos
- **Llamadas salientes y entrantes**: Sistema bidireccional completo de comunicación
- **Video local con mute**: El video local se muestra silenciado para evitar eco
- **Video remoto en tiempo real**: Visualización inmediata del stream del otro usuario

### Manejo de Errores y Estados
- **Gestión de permisos de cámara**: Detección y manejo de denegación de acceso
- **Estados de conexión**: Indicadores visuales del estado de la comunicación
- **Logging detallado**: Registro completo de eventos en consola para depuración
- **Manejo de desconexiones**: Recuperación automática de conexión

### Experiencia de Usuario
- **Diseño responsivo**: Adaptación automática a diferentes tamaños de pantalla
- **Interfaz intuitiva**: Controles claros y retroalimentación visual inmediata
- **Indicadores de estado**: Mensajes informativos sobre el estado de la conexión
- **Botones contextuales**: Los botones cambian según el estado actual

## Cómo Ejecutar el Proyecto

### Requisitos Previos
1. **Navegador compatible**: Chrome, Firefox, Safari, o Edge en sus versiones recientes
2. **Conexión HTTPS**: WebRTC requiere conexión segura para funcionar
3. **Dispositivo multimedia**: Cámara y micrófono (pueden ser virtuales para pruebas)

### Pasos de Ejecución

#### Opción 1: Servidor Local con HTTPS
1. Clona o descarga los archivos del proyecto
2. Instala un servidor HTTPS local (como `http-server` con certificados SSL)
3. Inicia el servidor y accede a través de `https://localhost`
4. Abre la aplicación en dos pestañas o navegadores diferentes

#### Opción 2: Servidor de Desarrollo
```bash
# Usando Python 3
python -m http.server 8000 --bind localhost

# Usando Node.js con http-server
npx http-server -S -C cert.pem -K key.pem
```

#### Opción 3: Plataforma de Hosting
- Sube los archivos a cualquier plataforma de hosting estático
- Asegúrate de que el sitio sirva contenido sobre HTTPS
- Comparte el enlace con otros usuarios para probar la comunicación

### Flujo de Prueba
1. Abre la aplicación en dos navegadores diferentes
2. Copia el Peer ID de la primera instancia
3. Pégalo en el campo "Peer ID Remoto" de la segunda instancia
4. Enciende la cámara en ambas instancias
5. Inicia una llamada desde cualquiera de los dos navegadores
6. Verifica que ambos videos se muestren correctamente

## Requisitos Técnicos

### Requisitos Indispensables
- **HTTPS obligatorio**: WebRTC solo funciona sobre conexiones seguras
- **Navegadores modernos**: Soporte completo para WebRTC y getUserMedia API
- **Permisos de usuario**: Aceptación explícita para acceso a cámara y micrófono

### Configuración de Red
- **Acceso a servidores STUN**: Para NAT traversal (implementados en mi código)
- **Firewall permisivo**: Permitir tráfico UDP en rangos específicos si es necesario
- **Ancho de banda**: Mínimo 1 Mbps para video de calidad aceptable

### Compatibilidad de Navegadores
- **Chrome 60+**: Soporte completo
- **Firefox 55+**: Soporte completo
- **Safari 11+**: Soporte con algunas limitaciones
- **Edge 79+**: Soporte completo (basado en Chromium)

## Posibles Mejoras Futuras

### Mejoras Técnicas
1. **Implementación de servidor TURN**: Para conexiones en redes restringidas con NAT simétrico
2. **Sistema de signaling propio**: Reemplazar PeerJS por un servidor WebSocket personalizado
3. **Compartición de pantalla**: Extender la funcionalidad para compartir pantalla además de cámara
4. **Chat de texto**: Implementar canal de comunicación de texto adicional al video
5. **Grabación de llamadas**: Permitir grabar las conversaciones para análisis posterior

### Mejoras de Experiencia de Usuario
1. **Diseño de salas virtuales**: Sistema de salas donde múltiples usuarios pueden unirse
2. **Gestión de contactos**: Agenda de contactos frecuentes con nombres personalizados
3. **Historial de llamadas**: Registro de llamadas realizadas y recibidas
4. **Notificaciones push**: Alertas cuando un contacto está disponible para llamar
5. **Modo pantalla completa**: Optimización para presentaciones y reuniones

### Mejoras de Rendimiento
1. **Adaptación de bitrate**: Ajuste dinámico de calidad según condiciones de red
2. **Codecs de video avanzados**: Implementación de VP9 y AV1 para mejor compresión
3. **Balanceo de carga**: Distribución inteligente del tráfico en redes múltiples
4. **Optimización móvil**: Reducción de consumo de datos en dispositivos móviles

### Mejoras de Seguridad
1. **Encriptación end-to-end**: Implementación de capas adicionales de seguridad
2. **Autenticación de usuarios**: Sistema de login y verificación de identidad
3. **Control de acceso**: Permisos granulares para diferentes tipos de usuarios
4. **Auditoría de seguridad**: Registro de eventos para análisis forense

## Conclusión

Este proyecto representa mi comprensión y capacidad para implementar tecnologías web modernas de comunicación en tiempo real. He creado una solución completa que no solo funciona técnicamente, sino que también ofrece una experiencia de usuario intuitiva y profesional.

La implementación demuestra mi habilidad para:
- Integrar APIs complejas como WebRTC de manera efectiva
- Manejar eventos asíncronos y estados de conexión
- Diseñar interfaces responsivas y accesibles
- Implementar manejo robusto de errores
- Escribir código limpio, modular y bien documentado

Considero este proyecto como una base sólida para aplicaciones más complejas de comunicación en tiempo real, y estoy preparado para extenderlo con funcionalidades adicionales según los requisitos específicos que puedan surgir.
