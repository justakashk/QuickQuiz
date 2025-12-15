let currentUtterance = null;

export function stopSpeech() {
  window.speechSynthesis.cancel();
  currentUtterance = null;
}

export function speak(text, rate = 1) {
  stopSpeech();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.lang = "en-US";

  currentUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}
