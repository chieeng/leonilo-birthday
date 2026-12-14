import { useEffect, useRef, useState } from 'react';

/** Waits to load its content until the guest scrolls close to it, which saves mobile data. */
export default function Near({ className, children }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      watcher.disconnect();
    }, { rootMargin: '700px' });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);
  return <div ref={ref} className={className}>{near && children}</div>;
}
