import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

/**
 * Regla de dependencias de la arquitectura limpia, verificada en cada ejecución de pruebas:
 * las capas internas no conocen a las externas, y el dominio y la aplicación no dependen de Angular.
 */
type Layer = 'domain' | 'application' | 'infrastructure' | 'presentation';

interface LayerRule {
  layers: Layer[];
  packages: RegExp;
}

const RULES: Record<Layer, LayerRule> = {
  domain: { layers: ['domain'], packages: /^rxjs$/ },
  application: { layers: ['domain', 'application'], packages: /^rxjs$/ },
  infrastructure: {
    layers: ['domain', 'infrastructure'],
    packages: /^(rxjs|@angular\/core|@angular\/common\/http)$/,
  },
  presentation: { layers: ['domain', 'application', 'presentation'], packages: /^(rxjs|@angular\/.+)$/ },
};

const APP_DIR = __dirname;
const SRC_DIR = resolve(APP_DIR, '..');
/** Única dependencia fuera de `src/app` permitida: la configuración del entorno (infraestructura). */
const ENVIRONMENTS_DIR = join(SRC_DIR, 'environments');

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return sourceFiles(path);
    }
    return path.endsWith('.ts') && !path.endsWith('.spec.ts') ? [path] : [];
  });
}

function importsOf(file: string): string[] {
  const source = readFileSync(file, 'utf8');
  return [...source.matchAll(/(?:from\s+|import\()\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
}

function layerOf(path: string): Layer | null {
  const [first] = relative(APP_DIR, path).split(sep);
  return first in RULES ? (first as Layer) : null;
}

function violationsOf(layer: Layer): string[] {
  const rule = RULES[layer];
  return sourceFiles(join(APP_DIR, layer)).flatMap((file) =>
    importsOf(file)
      .filter((specifier) => {
        if (!specifier.startsWith('.')) {
          return !rule.packages.test(specifier);
        }
        const target = resolve(dirname(file), specifier);
        if (layer === 'infrastructure' && target.startsWith(ENVIRONMENTS_DIR)) {
          return false;
        }
        const targetLayer = layerOf(target);
        return targetLayer === null || !rule.layers.includes(targetLayer);
      })
      .map((specifier) => `${relative(APP_DIR, file)} → ${specifier}`),
  );
}

describe('arquitectura limpia', () => {
  it.each(Object.keys(RULES) as Layer[])('%s solo depende de lo permitido', (layer) => {
    expect(violationsOf(layer)).toEqual([]);
  });

  it('detecta una dependencia prohibida', () => {
    const original = RULES.domain.packages;
    RULES.domain.packages = /^$/;
    try {
      expect(violationsOf('domain')).toContain(`domain${sep}repositories${sep}product.repository.ts → rxjs`);
    } finally {
      RULES.domain.packages = original;
    }
  });
});
