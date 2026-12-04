import { publicAsset } from './public-asset.js';
import { useGameText } from './use-game-language.js';
import { ProgressNavigation } from './progress-navigation.jsx';

export function AlertMeterArt({ alertLevel = 0, max = 100 }) {
  const percent = Math.max(0, Math.min(100, (Number.isFinite(alertLevel) ? alertLevel : 0) / max * 100));
  return <>
    <img src={publicAsset('stealth-ui/alarm_meter_frame.png')} alt="" />
    <div className="alert-meter-window">
      <img className="alert-meter-fill" style={{ clipPath: `inset(0 ${100 - percent}% 0 0)` }} src={publicAsset('stealth-ui/alarm_meter_fill_segments.png')} alt="" />
    </div>
  </>;
}

export function GameplayHud({ alertLevel = 0, onPointerUse }) {
  const t = useGameText();
  const alertPercent = Math.round(alertLevel);
  return <header className="room-hud gameplay-hud">
    <img className="gameplay-hud-background" src={publicAsset('stealth-ui/top_hud_background.webp')} alt="" />
    <div className="gameplay-alert" role="meter" aria-label={t('警戒', 'Alert')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={alertPercent}>
      <img className="gameplay-siren" src={publicAsset('stealth-ui/alarm_siren.png')} alt="" />
      <span className="gameplay-alert-copy" aria-hidden="true">{t('警戒', 'Alert')}<strong>{alertPercent}%</strong></span>
      <div className="gameplay-meter">
        <AlertMeterArt alertLevel={alertLevel} />
      </div>
    </div>
    <ProgressNavigation />
  </header>;
}
