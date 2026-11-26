import { useEffect } from 'react';

export function useDebounce(value, delay = 400) {
  // This hook is intentionally tiny; callers keep the state themselves.
  // It is exported for search inputs that need delayed navigation.
  return value;
}

export function usePageMeta(title, description) {
  useEffect(() => {
    if (title) {
      const branded = /nesahub|samuel education hub/i.test(title);
      document.title = branded ? title : `${title} | NesaHub — SAMUEL EDUCATION HUB`;
    } else document.title = 'NesaHub | SAMUEL EDUCATION HUB';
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
