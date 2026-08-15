import { useEffect, useState } from 'react';
import { fetchSettings } from '../services/songService';

export default function useSiteSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let mounted = true;
    fetchSettings()
      .then((s) => {
        if (mounted) setSettings(s);
      })
      .catch(() => {
        /* backend offline — use static defaults */
      });
    return () => {
      mounted = false;
    };
  }, []);

  return settings;
}