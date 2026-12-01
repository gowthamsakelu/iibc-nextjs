/**
 * IIBC CRM - Production Resilient AI & Device Voice-to-Text Notes
 * Dual-Engine Architecture:
 *   1. Device Web Speech API (Native zero-latency live transcription on Android/iOS/Chrome/Edge)
 *   2. Server-side faster-whisper AI Microservice (When backend is connected)
 * Automatic graceful fallback: If AI server is offline (e.g. Render single container),
 * seamlessly uses device speech recognition with zero user disruption.
 */

(function () {
    'use strict';

    if (window.IIBCVoiceNotes) return;

    class VoiceNotesManager {
        constructor() {
            this.activeRecorder = null;
            this.activeStream = null;
            this.audioChunks = [];
            this.activeTargetId = null;
            this.activeButton = null;
            this.activeLangSelect = null;
            this.isRecording = false;
            this.isProcessing = false;
            this.activeRecognition = null;
            this.recordingTimer = null;
            this.startTime = null;
            this.hasLiveTranscript = false;
            this.livePreviewText = '';
            this.userStopped = false;
            this.backendAvailable = null; // null = pending check, true = available, false = offline

            this.init();
        }

        init() {
            // Check cached backend health or ping health endpoint in background
            this.checkBackendHealth();

            // Bind delegated click events on all voice mic buttons
            document.addEventListener('click', (e) => {
                const btn = e.target.closest('.btn-voice-mic');
                if (!btn) return;
                e.preventDefault();
                e.stopPropagation();

                const ctrl = btn.closest('.voice-note-ctrl');
                if (!ctrl) return;

                const targetId = ctrl.getAttribute('data-target');
                const langSelect = ctrl.querySelector('.voice-lang-select');

                this.handleMicClick(btn, targetId, langSelect);
            });

            // Stop recording when any bottom sheet is closed
            document.addEventListener('sheet:closed', () => {
                if (this.isRecording) {
                    this.cancelRecording();
                }
            });

            // Also stop if Escape key is pressed
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isRecording) {
                    this.cancelRecording();
                }
            });
        }

        /**
         * Asynchronously verify if the server-side Whisper AI service is online
         */
        async checkBackendHealth() {
            try {
                const res = await fetch('/api/notes/transcribe/health', {
                    headers: { 'X-Requested-With': 'XMLHttpRequest' }
                });
                if (res.ok) {
                    const data = await res.json();
                    this.backendAvailable = (data.status === 'connected' && data.success === true);
                } else {
                    this.backendAvailable = false;
                }
            } catch (e) {
                this.backendAvailable = false;
            }
        }

        /**
         * Handle toggle click on microphone button
         */
        async handleMicClick(btn, targetId, langSelect) {
            const targetEl = document.getElementById(targetId);
            if (!targetEl) {
                console.warn('[VoiceNotes] Target textarea not found:', targetId);
                return;
            }

            // If currently processing, ignore click
            if (this.isProcessing) return;

            // If currently recording this target, stop and commit text
            if (this.isRecording && this.activeTargetId === targetId) {
                this.stopRecording();
                return;
            }

            // If recording another target, cancel previous first
            if (this.isRecording) {
                this.cancelRecording();
            }

            // Start voice dictation
            await this.startDictation(btn, targetId, langSelect, targetEl);
        }

        /**
         * Start voice dictation using appropriate engine (Web Speech or AI Whisper)
         */
        async startDictation(btn, targetId, langSelect, targetEl) {
            this.activeButton = btn;
            this.activeTargetId = targetId;
            this.activeLangSelect = langSelect;
            this.audioChunks = [];

            const selectedLang = langSelect ? langSelect.value : 'en';

            // Ensure backend STT health has finished checking before choosing engine
            if (this.backendAvailable === null) {
                await this.checkBackendHealth();
            }

            // Check if device speech recognition is available
            const hasWebSpeech = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

            // If server-side STT API (Whisper / Groq / OpenAI) is offline, fallback to native Web Speech API
            if (this.backendAvailable === false && hasWebSpeech) {
                this.startWebSpeech(btn, targetId, selectedLang, targetEl);
                return;
            }

            // Use MediaRecorder + Server-Side Whisper / Cloud STT API
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
                await this.startMediaRecorder(btn, targetId, selectedLang, targetEl, hasWebSpeech);
            } else if (hasWebSpeech) {
                this.startWebSpeech(btn, targetId, selectedLang, targetEl);
            } else {
                this.showStatus(targetId, 'Speech recognition is not supported in this browser.', 'error');
            }
        }

        async startMediaRecorder(btn, targetId, selectedLang, targetEl, hasWebSpeech = false) {
                try {
                    this.showStatus(targetId, 'Connecting microphone...', 'info');

                    const stream = await navigator.mediaDevices.getUserMedia({
                        audio: {
                            channelCount: 1,
                            sampleRate: { ideal: 16000 },
                            echoCancellation: true,
                            noiseSuppression: true,
                            autoGainControl: true
                        }
                    });

                    this.activeStream = stream;

                    let mimeType = 'audio/webm';
                    if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
                        mimeType = 'audio/webm;codecs=opus';
                    } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
                        mimeType = 'audio/ogg;codecs=opus';
                    } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
                        mimeType = 'audio/mp4';
                    } else if (MediaRecorder.isTypeSupported('audio/wav')) {
                        mimeType = 'audio/wav';
                    }

                    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
                    this.activeRecorder = recorder;

                    recorder.ondataavailable = (event) => {
                        if (event.data && event.data.size > 0) {
                            this.audioChunks.push(event.data);
                        }
                    };

                    recorder.onstop = () => {
                        this.processAudioUpload(mimeType, selectedLang, targetEl);
                    };

                    recorder.onerror = (err) => {
                        console.error('[VoiceNotes] MediaRecorder error:', err);
                        if (hasWebSpeech) {
                            this.startWebSpeech(btn, targetId, selectedLang, targetEl);
                        } else {
                            this.showStatus(targetId, 'Recording error: ' + (err.error || 'Failed'), 'error');
                            this.resetUi();
                        }
                    };

                    recorder.start(250);
                    this.isRecording = true;
                    this.startTime = Date.now();
                    this.setListeningUi(btn, true);
                    this.startDurationTimer(targetId, 'AI Whisper');

                } catch (err) {
                    console.error('[VoiceNotes] getUserMedia error:', err);
                    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                        this.showStatus(targetId, 'Microphone blocked. Please tap the lock icon in address bar to allow microphone.', 'error');
                        this.resetUi();
                    } else if (hasWebSpeech) {
                        this.startWebSpeech(btn, targetId, selectedLang, targetEl);
                    } else {
                        this.showStatus(targetId, 'Could not access device microphone.', 'error');
                        this.resetUi();
                    }
                }
        }

        /**
         * Device Web Speech Recognition Engine (Native, Zero Server Dependency)
         */
        startWebSpeech(btn, targetId, selectedLang, targetEl) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition) {
                this.showStatus(targetId, 'Voice recognition not supported on this browser.', 'error');
                this.resetUi();
                return;
            }

            try {
                const recognition = new SpeechRecognition();
                this.activeRecognition = recognition;
                this.hasLiveTranscript = false;
                this.livePreviewText = '';
                this.userStopped = false;

                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.maxAlternatives = 3;

                // Map language codes
                let langCode = 'en-IN';
                if (selectedLang === 'hi') langCode = 'hi-IN';
                else if (selectedLang === 'en-US') langCode = 'en-US';
                recognition.lang = langCode;

                const finalSegments = [];
                let speechInterimText = '';
                let committed = false;

                const commitRecognizedText = () => {
                    if (committed) return;
                    committed = true;
                    const finalCombined = finalSegments.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
                    const interimClean = (speechInterimText || '').trim();
                    const completeText = (finalCombined + (interimClean ? (finalCombined ? ' ' : '') + interimClean : '')).trim();

                    if (completeText) {
                        this.insertTextIntoTarget(targetEl, completeText);
                        this.showStatus(targetId, 'Speech converted to text!', 'success', 3000);
                        this.setSuccessUi(btn);
                    } else {
                        this.showStatus(targetId, 'No speech detected. Please speak clearly near the microphone.', 'info', 2500);
                        this.resetUi();
                    }
                    this.activeRecognition = null;
                };

                recognition.onstart = () => {
                    this.isRecording = true;
                    this.startTime = Date.now();
                    this.setListeningUi(btn, true);
                    const langDisplay = selectedLang === 'hi' ? 'Hindi' : 'English';
                    this.showStatus(targetId, `Listening (${langDisplay})... Speak clearly`, 'info');
                    this.startDurationTimer(targetId, `Live ${langDisplay}`);
                };

                recognition.onresult = (event) => {
                    speechInterimText = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        const result = event.results[i];
                        const bestAlt = result[0];
                        const transcriptPart = (bestAlt && bestAlt.transcript ? bestAlt.transcript : '').trim();
                        if (!transcriptPart) continue;

                        if (result.isFinal) {
                            // Deduplicate consecutive identical final segments emitted by mobile browsers
                            if (finalSegments[i - 1] !== transcriptPart) {
                                finalSegments[i] = transcriptPart;
                            }
                        } else {
                            speechInterimText += (speechInterimText ? ' ' : '') + transcriptPart;
                        }
                    }

                    const finalSoFar = finalSegments.filter(Boolean).join(' ').trim();
                    const preview = [finalSoFar, speechInterimText.trim()].filter(Boolean).join(' ').trim();
                    if (preview) {
                        this.hasLiveTranscript = true;
                        this.livePreviewText = preview;
                        this.showStatus(targetId, `🎤 "${preview}"`, 'info');
                    }
                };

                recognition.onerror = async (event) => {
                    console.warn('[VoiceNotes] Web Speech error:', event.error);
                    if (event.error === 'not-allowed') {
                        this.userStopped = true;
                        this.showStatus(targetId, 'Microphone blocked. Please allow microphone in browser settings.', 'error');
                    } else if (event.error === 'no-speech') {
                        // Ignore temporary silence
                    } else if (event.error === 'network' || event.error === 'service-not-allowed') {
                        this.userStopped = true;
                        try { recognition.abort(); } catch (e) {}
                        this.activeRecognition = null;
                        this.isRecording = false;
                        clearInterval(this.recordingTimer);

                        await this.checkBackendHealth();
                        if (this.backendAvailable === true && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
                            await this.startMediaRecorder(btn, targetId, selectedLang, targetEl, false);
                            return;
                        }
                        this.showStatus(targetId, 'Browser speech service unreachable (network). Configure GROQ_API_KEY / Whisper API for reliable dictation.', 'error');
                        this.resetUi();
                    } else if (event.error !== 'aborted') {
                        this.showStatus(targetId, 'Voice recognition note: ' + event.error, 'error');
                    }
                };

                recognition.onend = () => {
                    this.isRecording = false;
                    clearInterval(this.recordingTimer);
                    commitRecognizedText();
                };

                recognition._commitFallback = commitRecognizedText;
                recognition.start();

            } catch (err) {
                console.error('[VoiceNotes] WebSpeech start error:', err);
                this.showStatus(targetId, 'Unable to activate speech recognition on device.', 'error');
                this.resetUi();
            }
        }

        /**
         * Stop recording and commit results
         */
        stopRecording() {
            if (!this.isRecording) return;
            this.isRecording = false;
            this.userStopped = true;
            clearInterval(this.recordingTimer);

            // If active Web Speech recognition
            if (this.activeRecognition) {
                const rec = this.activeRecognition;
                try {
                    rec.stop();
                } catch (e) { }
                setTimeout(() => {
                    if (typeof rec._commitFallback === 'function') {
                        rec._commitFallback();
                    }
                }, 600);
                return;
            }

            // If active MediaRecorder
            if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
                this.activeRecorder.stop();
            }

            if (this.activeStream) {
                this.activeStream.getTracks().forEach(track => track.stop());
                this.activeStream = null;
            }
        }

        /**
         * Cancel recording without transcribing
         */
        cancelRecording() {
            this.isRecording = false;
            this.isProcessing = false;
            clearInterval(this.recordingTimer);

            if (this.activeRecognition) {
                try {
                    this.activeRecognition.abort();
                } catch (e) { }
                this.activeRecognition = null;
            }

            if (this.activeRecorder && this.activeRecorder.state !== 'inactive') {
                try {
                    this.activeRecorder.ondataavailable = null;
                    this.activeRecorder.onstop = null;
                    this.activeRecorder.stop();
                } catch (e) { }
            }

            if (this.activeStream) {
                this.activeStream.getTracks().forEach(track => track.stop());
                this.activeStream = null;
            }

            if (this.activeTargetId) {
                this.hideStatus(this.activeTargetId);
            }

            this.resetUi();
        }

        /**
         * Process and send recorded audio to PHP backend / Whisper microservice
         */
        async processAudioUpload(mimeType, selectedLang, targetEl) {
            const targetId = this.activeTargetId;
            const btn = this.activeButton;

            if (this.audioChunks.length === 0) {
                this.showStatus(targetId, 'No audio captured. Please speak again.', 'error');
                this.resetUi();
                return;
            }

            const audioBlob = new Blob(this.audioChunks, { type: mimeType || 'audio/webm' });

            if (audioBlob.size < 500) {
                this.showStatus(targetId, 'Audio too short. Please speak clearly.', 'error');
                this.resetUi();
                return;
            }

            this.isProcessing = true;
            this.setProcessingUi(btn, true);
            this.showStatus(targetId, 'Transcribing with AI Whisper...', 'info');

            const ext = mimeType.includes('wav') ? 'wav' : (mimeType.includes('ogg') ? 'ogg' : 'webm');
            const formData = new FormData();
            formData.append('audio', audioBlob, `recording.${ext}`);
            formData.append('language', selectedLang);
            formData.append('task', 'transcribe');

            try {
                const response = await fetch('/api/notes/transcribe', {
                    method: 'POST',
                    headers: { 'X-Requested-With': 'XMLHttpRequest' },
                    body: formData
                });

                const data = await response.json();

                // Check if server returned 503 service unavailable (e.g. Render host without Python)
                if (response.status === 503 || (data && data.status === 'service_unavailable')) {
                    console.warn('[VoiceNotes] Whisper backend unreachable. Switching to Device Web Speech...');
                    this.backendAvailable = false;
                    sessionStorage.setItem('iibc_whisper_online', 'false');

                    // If device has Web Speech, transition seamlessly!
                    const hasWebSpeech = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
                    if (hasWebSpeech) {
                        this.isProcessing = false;
                        this.resetUi();
                        this.showStatus(targetId, 'AI server offline. Tap Voice to use fast device speech recognition!', 'info', 5000);
                        return;
                    }
                }

                if (!response.ok || !data.success) {
                    const errorMsg = data.error || ('Transcription error (' + response.status + ')');
                    this.showStatus(targetId, errorMsg, 'error');
                    this.resetUi();
                    return;
                }

                const transcribedText = (data.text || '').trim();

                if (!transcribedText) {
                    this.showStatus(targetId, 'No audible speech detected. Please speak closer to microphone.', 'error');
                    this.resetUi();
                    return;
                }

                // Append transcribed text cleanly to target textarea
                this.insertTextIntoTarget(targetEl, transcribedText);

                const langLabel = data.detected_language ? ` (${data.detected_language.toUpperCase()})` : '';
                this.showStatus(targetId, `Voice transcribed successfully${langLabel}!`, 'success', 3000);
                this.setSuccessUi(btn);

            } catch (err) {
                console.error('[VoiceNotes] Transcription request failed:', err);
                this.backendAvailable = false;
                sessionStorage.setItem('iibc_whisper_online', 'false');

                const hasWebSpeech = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
                if (hasWebSpeech) {
                    this.showStatus(targetId, 'Network server offline. Tap Voice to use fast device speech recognition!', 'info', 5000);
                } else {
                    this.showStatus(targetId, 'Network error while contacting AI transcription service.', 'error');
                }
                this.resetUi();
            } finally {
                this.isProcessing = false;
            }
        }

        /**
         * Safely append transcribed text to textarea preserving user input
         */
        insertTextIntoTarget(targetEl, newText) {
            if (!targetEl || !newText) return;

            const existingVal = targetEl.value;

            if (!existingVal || existingVal.trim() === '') {
                targetEl.value = newText;
            } else {
                const trimmed = existingVal.trimEnd();
                targetEl.value = trimmed + ' ' + newText;
            }

            // Focus and set cursor at end
            targetEl.focus();
            targetEl.setSelectionRange(targetEl.value.length, targetEl.value.length);

            // Trigger events so existing debounced note-saving listeners activate
            targetEl.dispatchEvent(new Event('input', { bubbles: true }));
            targetEl.dispatchEvent(new Event('change', { bubbles: true }));
        }

        /**
         * UI Helper: Set listening state
         */
        setListeningUi(btn, isListening) {
            if (!btn) return;
            if (isListening) {
                btn.classList.add('is-listening');
                btn.classList.remove('is-processing', 'is-success');
                const label = btn.querySelector('.voice-btn-label');
                if (label) label.textContent = 'Stop';
                btn.setAttribute('title', 'Click to stop recording');
            } else {
                btn.classList.remove('is-listening');
                const label = btn.querySelector('.voice-btn-label');
                if (label) label.textContent = 'Voice';
                btn.setAttribute('title', 'Voice to text');
            }
        }

        /**
         * UI Helper: Set processing state
         */
        setProcessingUi(btn, isProcessing) {
            if (!btn) return;
            if (isProcessing) {
                btn.classList.add('is-processing');
                btn.classList.remove('is-listening');
                btn.disabled = true;
                const label = btn.querySelector('.voice-btn-label');
                if (label) label.textContent = 'AI...';
                btn.setAttribute('title', 'Processing audio with faster-whisper AI...');
            } else {
                btn.classList.remove('is-processing');
                btn.disabled = false;
                const label = btn.querySelector('.voice-btn-label');
                if (label) label.textContent = 'Voice';
                btn.setAttribute('title', 'Voice to text');
            }
        }

        /**
         * UI Helper: Set temporary success state
         */
        setSuccessUi(btn) {
            if (!btn) return;
            btn.classList.remove('is-listening', 'is-processing');
            btn.classList.add('is-success');
            btn.disabled = false;
            const label = btn.querySelector('.voice-btn-label');
            if (label) label.textContent = 'Done!';

            setTimeout(() => {
                btn.classList.remove('is-success');
                if (label) label.textContent = 'Voice';
                btn.setAttribute('title', 'Voice to text');
                this.resetUi();
            }, 1800);
        }

        /**
         * UI Helper: Reset button UI
         */
        resetUi() {
            if (this.activeButton) {
                this.activeButton.classList.remove('is-listening', 'is-processing', 'is-success');
                this.activeButton.disabled = false;
                const label = this.activeButton.querySelector('.voice-btn-label');
                if (label) label.textContent = 'Voice';
                this.activeButton.setAttribute('title', 'Voice to text');
            }
            this.activeRecorder = null;
            this.activeStream = null;
            this.activeRecognition = null;
            this.audioChunks = [];
            this.isRecording = false;
            this.isProcessing = false;
        }

        /**
         * UI Helper: Start duration indicator
         */
        startDurationTimer(targetId, modeName = 'Voice') {
            clearInterval(this.recordingTimer);
            this.recordingTimer = setInterval(() => {
                if (!this.isRecording) {
                    clearInterval(this.recordingTimer);
                    return;
                }
                if (this.hasLiveTranscript && this.livePreviewText) {
                    return;
                }
                const elapsedSec = Math.floor((Date.now() - this.startTime) / 1000);
                const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
                const secs = String(elapsedSec % 60).padStart(2, '0');
                this.showStatus(targetId, `Listening (${modeName}) ${mins}:${secs} - Click Stop when done`, 'info');
            }, 500);
        }

        /**
         * Show feedback message under target textarea
         */
        showStatus(targetId, message, type = 'info', autoHideMs = 0) {
            const feedbackEl = document.getElementById(targetId + '-voice-status');
            if (!feedbackEl) return;

            feedbackEl.className = 'voice-status-feedback ' + type;
            feedbackEl.textContent = message;
            feedbackEl.style.display = 'block';

            if (autoHideMs > 0) {
                setTimeout(() => {
                    if (feedbackEl.textContent === message) {
                        feedbackEl.style.display = 'none';
                    }
                }, autoHideMs);
            }
        }

        /**
         * Hide status feedback
         */
        hideStatus(targetId) {
            const feedbackEl = document.getElementById(targetId + '-voice-status');
            if (feedbackEl) {
                feedbackEl.style.display = 'none';
            }
        }
    }

    // Initialize once DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.IIBCVoiceNotes = new VoiceNotesManager();
        });
    } else {
        window.IIBCVoiceNotes = new VoiceNotesManager();
    }
})();
