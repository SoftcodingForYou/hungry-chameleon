// For grown-ups: why the camera doesn't work and what to do about it.

import type { CameraProblem as Problem } from '../system/camera';
import { Dialog, LAYER, Menu } from './ui';

const TEXT: Record<Problem, string> = {
  denied: 'El navegador no tiene permiso para usar la cámara. Permítelo en los ajustes de esta página y prueba otra vez.',
  missing: 'Este aparato no tiene cámara. Conecta una, o juega en un teléfono o una tableta.',
  busy: 'Otra aplicación está usando la cámara. Ciérrala y prueba otra vez.',
  insecure: 'El navegador solo da la cámara a páginas seguras. Abre el juego con https.',
};

export function CameraProblem({ problem, onRetry, onExit }: { problem: Problem; onRetry: () => void; onExit: () => void }) {
  return (
    <Dialog title="Falta la cámara">
      <p className="dialog-text">{TEXT[problem]}</p>
      <Menu
        options={[{ label: 'Probar otra vez' }, { label: 'Volver' }]}
        layer={LAYER.screen}
        onSelect={(i) => (i === 0 ? onRetry() : onExit())}
        onBack={onExit}
      />
    </Dialog>
  );
}
