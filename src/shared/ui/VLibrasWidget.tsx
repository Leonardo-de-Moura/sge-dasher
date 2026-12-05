import { useEffect } from 'react';

const VLibrasScriptId = 'sge-vlibras-widget-script';
const VLibrasScriptUrl = 'https://vlibras.gov.br/app/vlibras-plugin.js';

let scriptLoadStarted = false;

export const VLibrasWidget: React.FC = () => {
  useEffect(() => {
    if (scriptLoadStarted || document.getElementById(VLibrasScriptId)) return;

    scriptLoadStarted = true;
    const script = document.createElement('script');
    script.id = VLibrasScriptId;
    script.src = VLibrasScriptUrl;
    script.async = true;
    script.onerror = () => {
      script.remove();
      scriptLoadStarted = false;
    };

    document.head.appendChild(script);
  }, []);

  return null;
};