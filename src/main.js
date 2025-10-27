import './style.css';
import { bootstrapCameraKit, createMediaStreamSource, Transform2D } from '@snap/camera-kit';

// Configuration
const CAMERA_KIT_API_TOKEN = 'eyJhbGciOiJIUzI1NiIsImtpZCI6IkNhbnZhc1MyU0hNQUNQcm9kIiwidHlwIjoiSldUIn0.eyJhdWQiOiJjYW52YXMtY2FudmFzYXBpIiwiaXNzIjoiY2FudmFzLXMyc3Rva2VuIiwibmJmIjoxNzYxMzk1NDE5LCJzdWIiOiJmYjNmMjQ2NS00YTVkLTQ4MTYtOWE5YS1lNjZjNDBiZGM0OWJ-U1RBR0lOR34xMTU2ZmVhZi1jMjIzLTQ4NjUtYjQzMC1jNmMwMDYwOGRlZDUifQ._RQN3eZwEJm2tZdMSS-B6zw9N8-X9Rd1wfwnzj4xk4w';
const LENS_ID = '726cd258-ebdd-4c4c-b5fd-363e5ca6ab81';
const LENS_GROUP_ID = '115f8551-fa45-4f78-9ac7-75b2fca27402';

let session = null;
let lens = null;

// Initialisation
async function initCameraKit() {
    try {
        console.log('🚀 Initialisation Camera Kit...');

        const cameraKit = await bootstrapCameraKit({
            apiToken: CAMERA_KIT_API_TOKEN
        });

        console.log('✅ CameraKit créé');

        // Créer la session
        const canvas = document.getElementById('ar-canvas');
        session = await cameraKit.createSession({
            liveRenderTarget: canvas
        });

        console.log('✅ Session créée');

        // Obtenir le flux webcam
        const mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
        });

        const source = createMediaStreamSource(mediaStream, {
            transform: Transform2D.MirrorX,
            cameraType: 'user'
        });

        await session.setSource(source);
        console.log('✅ Source caméra configurée');

        // Charger la Lens
        lens = await cameraKit.lensRepository.loadLens(
            LENS_ID,
            LENS_GROUP_ID
        );

        console.log('✅ Lens chargée');

        // Appliquer la Lens
        await session.applyLens(lens);
        console.log('✅ Lens appliquée');

        // Démarrer
        await session.play();
        console.log('✅ Session démarrée');

        // Cacher le loader
        document.getElementById('loader').style.display = 'none';

        // Attacher les boutons
        attachButtonListeners();

    } catch (error) {
        console.error('❌ Erreur:', error);
        document.getElementById('loader').innerHTML = '❌ Erreur: ' + error.message;
    }
}

// Gestion des boutons
function attachButtonListeners() {
    const buttons = document.querySelectorAll('.dish-btn');

    buttons.forEach(button => {
        button.addEventListener('click', function() {
            const dishId = this.getAttribute('data-dish');
            
            buttons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            switchDish(dishId);
        });
    });
}

// Envoyer événement à la Lens
function switchDish(dishId) {
    if (!lens) {
        console.error('❌ Lens non chargée');
        return;
    }

    console.log('🍽️ Switch vers:', dishId);

    try {
        lens.state.customEvents.send('switch_dish', dishId);
        console.log('✅ Événement envoyé');
    } catch (error) {
        console.error('❌ Erreur:', error);
    }
}

// Démarrage
initCameraKit();