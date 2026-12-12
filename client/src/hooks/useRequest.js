import { useEffect, useState } from 'react';
import { errorMessage } from '../services/api.js';

export function useRequest(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: null, loading: true });
    load(controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ data, error: null, loading: false });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ data: null, error: errorMessage(error), loading: false });
    });
    return () => controller.abort();
  }, [load, version]);
  return { ...state, reload: () => setVersion(value => value + 1) };
}
