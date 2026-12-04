import React, { useEffect, useRef } from 'react';
import { publicAsset } from './public-asset.js';
import { useGameLanguage, useGameText } from './use-game-language.js';

export function StageBriefing({ stage, onClose }) {
  const { language } = useGameLanguage();
  const t = useGameText();
  const closeButton = useRef(null);
  useEffect(() => { closeButton.current?.focus(); }, [stage]);
  const image = publicAsset(`stage-briefing/${stage}-${language === 'en' ? 'en' : 'zh'}.webp`);
  return <div className="stage-briefing-backdrop" role="dialog" aria-modal="true"
    aria-label={t('关卡玩法说明', 'Level instructions')}>
    <div className="stage-briefing-card">
      <img src={image} fetchPriority="high" alt={t('关卡玩法说明图', 'Level instructions')} draggable="false" />
      <button ref={closeButton} type="button" className="stage-briefing-close" onClick={onClose}>
        {t('关闭', 'Close')}
      </button>
    </div>
  </div>;
}
