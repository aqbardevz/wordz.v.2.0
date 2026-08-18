// Browser TTS instead of pre-recorded audio — the catalog has 3000+ words,
// so shipping/recording real audio for each isn't practical. Cancels any
// in-flight utterance first so rapid clicks across words don't queue up.
export function speak(text: string): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
