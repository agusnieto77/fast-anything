import { mkdirSync, writeFileSync } from 'node:fs';
const dir = new URL('./src-tauri/icons/', import.meta.url);
mkdirSync(dir, { recursive: true });
const icons = {
  'icon.png': 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAM0lEQVR4nO3OQQEAMAjEsGMu5m+GUDxk8EkNNHVf/yx2NucAAAAAAAAAAAAAAAAAAABJMiE9Ak1Os8SiAAAAAElFTkSuQmCC',
  'icon.ico': 'AAABAAEAICAAAAAAIABsAAAAFgAAAIlQTkcNChoKAAAADUlIRFIAAAAgAAAAIAgGAAAAc3p69AAAADNJREFUeJztzkEBADAIxLBjLuZvhlA8ZPBJDTR1X/8sdjbnAAAAAAAAAAAAAAAAAAAASTIhPQJNTrPEogAAAABJRU5ErkJggg=='
};
for (const [name, data] of Object.entries(icons)) writeFileSync(new URL(name, dir), Buffer.from(data, 'base64'));
console.log('Generated local benchmark icons');
