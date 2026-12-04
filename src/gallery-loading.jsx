import React from 'react';
import { useGameText } from './use-game-language.js';

export function GalleryLoading({ error }) {
  const t = useGameText();
  return <div className="loading-panel" role={error ? 'alert' : 'status'}>
    <span className="panel-index">ROOM 01</span>
    <p>{error ? t(...error) : t('正在准备展厅与角色素材…', 'Loading the museum gallery…')}</p>
    {error && <button onClick={() => window.location.reload()}>{t('重新加载', 'Reload')}</button>}
  </div>;
}
