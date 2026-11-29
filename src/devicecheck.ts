import './styles.css';

type Availability = 'available' | 'downloadable' | 'downloading' | 'unavailable';
interface LanguageModelApi {
  availability(options?: unknown): Promise<Availability>;
}

const verdict = document.getElementById('verdict') as HTMLElement;
const details = document.getElementById('details') as HTMLElement;

function line(text: string): void {
  const li = document.createElement('li');
  li.textContent = text;
  details.append(li);
}

const MEANING: Record<Availability, string> = {
  available: 'Yes. The on-device model is ready. SafeSnap will check photos on this computer.',
  downloadable: 'Almost. This computer is supported, but the model is not downloaded yet. Start a check in SafeSnap and keep the tab open while Chrome downloads it (a few GB).',
  downloading: 'Almost. Chrome is downloading the model now. Keep this browser open.',
  unavailable: 'No. Chrome will not run the on-device model here. SafeSnap will say so and will not send your photo anywhere unless you choose the cloud for that one photo.',
};

async function check(): Promise<void> {
  details.replaceChildren();
  const api = (globalThis as unknown as { LanguageModel?: LanguageModelApi }).LanguageModel;
  line(`Browser: ${navigator.userAgent.match(/Chrome\/[\d.]+/)?.[0] ?? 'not Chrome'}`);
  line(`Memory (rounded, reported by the browser): ${(navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 'unknown'} GB`);
  line(`CPU cores: ${navigator.hardwareConcurrency}`);
  if (!api) {
    verdict.textContent = 'No. This browser has no on-device model API. Use desktop Chrome 148 or newer, and turn on “On-device AI” in chrome://settings/ai.';
    return;
  }
  try {
    const state = await api.availability({ expectedInputs: [{ type: 'text', languages: ['en'] }, { type: 'image' }], expectedOutputs: [{ type: 'text', languages: ['en'] }] });
    line(`Chrome says: ${state}`);
    verdict.textContent = MEANING[state] ?? `Chrome answered “${String(state)}”.`;
  } catch (error) {
    verdict.textContent = 'Chrome could not answer. Turn on “On-device AI” in chrome://settings/ai, restart Chrome and try again.';
    line(`Error: ${error instanceof Error ? error.message : 'unknown'}`);
  }
}

document.getElementById('check')?.addEventListener('click', () => void check());
