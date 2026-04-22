import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { ChatService } from '../services/chat.service';

interface Message {
  text: string;
  sender: 'user' | 'bot';
  timestamp: string;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {

  constructor(private chatService: ChatService) {}

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  messages: Message[] = [
    { text: 'Hello! How can I help you today? Feel free to ask me anything.', sender: 'bot', timestamp: this.getTimestamp() }
  ];

  newMessage: string = '';
  loading: boolean = false;
  isDarkMode: boolean = true;
  soundEnabled: boolean = true;
  private audioContext: AudioContext | null = null;

  sendMessage() {
    const message = this.newMessage.trim();

    if (!message || this.loading) return;

    // 1. push user message with timestamp
    this.messages.push({
      text: message,
      sender: 'user',
      timestamp: this.getTimestamp()
    });

    // 2. clear input
    this.newMessage = '';

    // 3. play send sound
    this.playSendSound();

    // 4. set loading state
    this.loading = true;

    // 4. call API with SAFE variable (important fix)
    this.chatService.sendMessage(message).subscribe({
      next: (response: any) => {

        console.log("API RESPONSE:", response);

        // 🔥 safe response handling (works for most backends)
        const botReply =
          response?.content ||
          response?.message ||
          response?.reply ||
          'No response from server';

        this.messages.push({
          text: botReply,
          sender: 'bot',
          timestamp: this.getTimestamp()
        });

        // Play receive sound
        this.playReceiveSound();

        this.loading = false;
      },

      error: (err:any) => {
        console.error("API ERROR:", err);

        this.messages.push({
          text: '⚠️ Error connecting to server. Please try again.',
          sender: 'bot',
          timestamp: this.getTimestamp()
        });

        // Play error sound
        this.playErrorSound();

        this.loading = false;
      }
    });
  }

  clearChat() {
    this.messages = [];
    this.playClearSound();
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    document.body.setAttribute('data-theme', this.isDarkMode ? 'dark' : 'light');
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    if (this.soundEnabled) {
      this.playSendSound(); // Preview sound when enabling
    }
  }

  private getAudioContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.1) {
    if (!this.soundEnabled) return;

    try {
      const ctx = this.getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = type;

      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }

  playSendSound() {
    // Short, crisp "whoosh" sound for sending
    this.playTone(800, 0.1, 'sine', 0.08);
    setTimeout(() => this.playTone(1200, 0.05, 'sine', 0.06), 50);
  }

  playReceiveSound() {
    // Pleasant "ding" sound for receiving message
    this.playTone(523, 0.15, 'sine', 0.08); // C5
    setTimeout(() => this.playTone(659, 0.15, 'sine', 0.08), 100); // E5
    setTimeout(() => this.playTone(784, 0.2, 'sine', 0.08), 200); // G5
  }

  playErrorSound() {
    // Low, warning sound for errors
    this.playTone(300, 0.2, 'sawtooth', 0.06);
    setTimeout(() => this.playTone(250, 0.3, 'sawtooth', 0.06), 150);
  }

  playClearSound() {
    // Satisfying "swoosh" for clearing chat
    this.playTone(600, 0.1, 'sine', 0.06);
    setTimeout(() => this.playTone(400, 0.1, 'sine', 0.06), 50);
    setTimeout(() => this.playTone(200, 0.15, 'sine', 0.06), 100);
  }

  private getTimestamp(): string {
    return new Date().toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom() {
    try {
      this.scrollContainer.nativeElement.scrollTop =
        this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }
}