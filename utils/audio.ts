// This file will manage all sound effects for the application using the Web Audio API
// to ensure sounds are lightweight and don't require external asset loading.

let audioContext: AudioContext | null = null;

const initializeAudioContext = () => {
    if (audioContext === null && typeof window !== 'undefined') {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
};

type SoundType = 'click' | 'confirm' | 'pin' | 'swoosh' | 'success' | 'failure' | 'gameOver';

export const playSound = (type: SoundType) => {
    // Audio context can only be created after a user interaction.
    // We call this on every sound play, but it will only initialize once.
    initializeAudioContext();
    if (!audioContext) return;
    
    // Ensure context is running, especially after a page has been idle.
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    const now = audioContext.currentTime;
    let oscillator: OscillatorNode;
    let gainNode: GainNode;

    switch (type) {
        case 'click':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.3, now + 0.01); // Quick attack
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.1); // Fast decay

            oscillator = audioContext.createOscillator();
            oscillator.type = 'triangle';
            oscillator.frequency.setValueAtTime(440, now);

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start(now);
            oscillator.stop(now + 0.1);
            break;

        case 'pin':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.4, now + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
            
            oscillator = audioContext.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(880, now);
            oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.1);

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start(now);
            oscillator.stop(now + 0.15);
            break;
            
        case 'confirm':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.2, now + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
            
            oscillator = audioContext.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523.25, now); // C5
            oscillator.frequency.linearRampToValueAtTime(659.25, now + 0.1); // E5

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start(now);
            oscillator.stop(now + 0.2);
            break;

        case 'swoosh':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            
            const noiseSource = audioContext.createBufferSource();
            const bufferSize = audioContext.sampleRate * 0.2;
            const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            noiseSource.buffer = buffer;
            
            const bandpass = audioContext.createBiquadFilter();
            bandpass.type = 'bandpass';
            bandpass.frequency.setValueAtTime(400, now);
            bandpass.frequency.linearRampToValueAtTime(1200, now + 0.2);
            
            noiseSource.connect(bandpass);
            bandpass.connect(gainNode);
            gainNode.connect(audioContext.destination);
            noiseSource.start(now);
            noiseSource.stop(now + 0.2);
            break;

        case 'success':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

            oscillator = audioContext.createOscillator();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(523.25, now); // C5
            oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start(now);
            oscillator.stop(now + 0.5);
            break;
        
        case 'failure':
            gainNode = audioContext.createGain();
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.3, now + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

            oscillator = audioContext.createOscillator();
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(220, now);
            oscillator.frequency.exponentialRampToValueAtTime(110, now + 0.2);
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            oscillator.start(now);
            oscillator.stop(now + 0.3);
            break;
        
        case 'gameOver':
             gainNode = audioContext.createGain();
             gainNode.gain.setValueAtTime(0, now);
             gainNode.gain.linearRampToValueAtTime(0.25, now + 0.05);
             gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
 
             oscillator = audioContext.createOscillator();
             oscillator.type = 'triangle';
             oscillator.frequency.setValueAtTime(440, now); // A4
             oscillator.frequency.exponentialRampToValueAtTime(220, now + 0.8); // A3
             
             oscillator.connect(gainNode);
             gainNode.connect(audioContext.destination);
             oscillator.start(now);
             oscillator.stop(now + 1.0);
             break;

        default:
            break;
    }
};
