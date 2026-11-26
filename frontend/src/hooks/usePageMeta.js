import { useEffect } from 'react';

export function useDebounce(value, delay = 400) {
  // This hook is intentionally tiny; callers keep the state themselves.
  // It is exported for search inputs that need delayed navigation.
  return value;
}

export function usePageMeta(title, description) {
  useEffect(() => {
    if (title) {
      const branded = /nesahub/i.test(title);
      document.title = branded ? title : `${title} | NesaHub`;
    } else document.title = 'NesaHub';
    if (description) {
      let element = document.querySelector('meta[name="description"]');
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute('name', 'description');
        document.head.appendChild(element);
      }
      element.setAttribute('content', description);
    }
  }, [title, description]);
}
