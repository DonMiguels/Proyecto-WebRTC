// WebRTC P2P - Versión optimizada (~150 líneas)
class SimpleWebRTC {
    constructor() {
        this.peer = new Peer({ debug: 1 });
        this.localStream = null;
        this.currentCall = null;
        this.isBroadcaster = false;
        
        this.elements = {
            peerId: document.getElementById('peerIdDisplay'),
            remoteId: document.getElementById('remotePeerId'),
            cameraBtn: document.getElementById('cameraBtn'),
            callBtn: document.getElementById('callBtn'),
            localVideo: document.getElementById('localVideo'),
            remoteVideo: document.getElementById('remoteVideo'),
            status: document.getElementById('statusMessage')
        };
        
        this.init();
    }
    
    init() {
        // Ocultar botones hasta seleccionar rol
        this.elements.cameraBtn.style.display = 'none';
        this.elements.callBtn.style.display = 'none';
        
        // Eventos PeerJS
        this.peer.on('open', id => {
            this.elements.peerId.textContent = id;
            this.log(`Conectado: ${id}`);
        });
        
        this.peer.on('call', call => {
            if (this.currentCall) return;
            call.answer(this.localStream);
            this.setupCall(call);
            this.log('Llamada entrante');
        });
        
        this.peer.on('error', err => this.log(`Error: ${err.message}`));
        
        // UI
        this.createRoleSelector();
        this.setupButtons();
    }
    
    createRoleSelector() {
        const roleDiv = document.createElement('div');
        roleDiv.className = 'role-selector';
        roleDiv.innerHTML = `
            <h4>Selecciona tu rol:</h4>
            <button id="broadcasterBtn" class="btn btn-primary">📹 Enviar Video</button>
            <button id="viewerBtn" class="btn btn-success">👁️ Solo Ver</button>
        `;
        
        document.querySelector('.controls').before(roleDiv);
        
        document.getElementById('broadcasterBtn').onclick = () => this.setRole(true);
        document.getElementById('viewerBtn').onclick = () => this.setRole(false);
    }
    
    setRole(isBroadcaster) {
        this.isBroadcaster = isBroadcaster;
        
        if (isBroadcaster) {
            this.elements.cameraBtn.style.display = 'block';
            this.elements.callBtn.style.display = 'block';
            this.elements.cameraBtn.disabled = false;
            this.log('Rol: Enviando video');
        } else {
            this.elements.cameraBtn.style.display = 'none';
            this.elements.callBtn.style.display = 'block';
            this.elements.callBtn.disabled = false;
            this.log('Rol: Solo recibiendo video');
            if (this.localStream) this.stopCamera();
        }
        
        // Actualizar botones de rol
        document.getElementById('broadcasterBtn').className = isBroadcaster ? 'btn btn-danger' : 'btn btn-primary';
        document.getElementById('viewerBtn').className = isBroadcaster ? 'btn btn-success' : 'btn btn-danger';
    }
    
    setupButtons() {
        this.elements.cameraBtn.onclick = () => this.toggleCamera();
        this.elements.callBtn.onclick = () => this.makeCall();
        
        this.elements.remoteId.oninput = () => {
            const hasId = this.elements.remoteId.value.trim();
            const needsCamera = this.isBroadcaster && !this.localStream;
            this.elements.callBtn.disabled = !hasId || needsCamera || !!this.currentCall;
        };
    }
    
    async toggleCamera() {
        if (this.localStream) {
            this.stopCamera();
        } else {
            try {
                this.localStream = await navigator.mediaDevices.getUserMedia({ 
                    video: true, 
                    audio: true 
                });
                this.elements.localVideo.srcObject = this.localStream;
                this.elements.cameraBtn.textContent = '📷 Apagar';
                this.log('Cámara encendida');
            } catch (err) {
                this.log(`Error cámara: ${err.message}`);
            }
        }
    }
    
    stopCamera() {
        this.localStream?.getTracks().forEach(track => track.stop());
        this.elements.localVideo.srcObject = null;
        this.localStream = null;
        this.elements.cameraBtn.textContent = '📷 Encender';
        this.log('Cámara apagada');
    }
    
    makeCall() {
        const remoteId = this.elements.remoteId.value.trim();
        if (!remoteId) {
            this.log('Ingresa un ID remoto');
            return;
        }
        
        if (this.isBroadcaster && !this.localStream) {
            this.log('Enciende la cámara primero');
            return;
        }
        
        this.currentCall = this.peer.call(remoteId, this.localStream);
        this.setupCall(this.currentCall);
        this.log(`Llamando a ${remoteId}`);
    }
    
    setupCall(call) {
        this.currentCall = call;
        this.elements.callBtn.textContent = '📞 Colgar';
        
        call.on('stream', stream => {
            if (!this.isBroadcaster) {
                this.elements.remoteVideo.srcObject = stream;
                this.log('Video recibido');
            }
        });
        
        call.on('close', () => this.endCall());
        call.on('error', () => this.endCall());
    }
    
    endCall() {
        this.currentCall?.close();
        this.currentCall = null;
        this.elements.remoteVideo.srcObject = null;
        this.elements.callBtn.textContent = '📞 Llamar';
        this.log('Llamada finalizada');
    }
    
    log(message) {
        const time = new Date().toLocaleTimeString();
        this.elements.status.textContent = `[${time}] ${message}`;
    }
    
}

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    const app = new SimpleWebRTC();
    window.webrtcApp = app;
});
