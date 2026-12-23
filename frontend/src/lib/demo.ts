import { useEffect, useState } from 'react';
import { publicApi, type DemoInfo } from '@/services/api';

const OFF: DemoInfo = { enabled: false, resetNote: null, accounts: [] };

// One request per page load, shared by every component that asks.
let pending: Promise<DemoInfo> | null = null;

function loadDemo(): Promise<DemoInfo> {
  pending ??= publicApi.demo().catch(() => OFF);
  return pending;
}

/** Public demo settings (one-click accounts, reset schedule); disabled until loaded. */
export function useDemo(): DemoInfo {
  const [demo, setDemo] = useState<DemoInfo>(OFF);

  useEffect(() => {
    let active = true;
    loadDemo().then((d) => { if (active) setDemo(d); });
    return () => { active = false; };
  }, []);

  return demo;
}
