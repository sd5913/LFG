import React from 'react';
import { useGameText } from './use-game-language.js';

const REASONS = {
  rat: ['被老鼠咬伤后，你的尖叫引来了保安！', 'Your scream after the rat bite alerted the guards!'],
  steam: ['被蒸汽烫伤后，你的尖叫引来了保安！', 'Your scream after the steam burn alerted the guards!'],
  gap: ['被蒸汽烫伤后，你的尖叫引来了保安！', 'Your scream after the steam burn alerted the guards!'],
  guard: ['你太显眼了！试着利用拟态躲避保安吧！', 'You were too easy to spot! Use your mimicry to hide.'],
  timeout: ['你太笨拙了，没能拟态成功！', 'Too clumsy! You failed to mimic the statue!'],
  obstacle: ['身手还不够灵活，下次小心障碍物！', 'Stay sharp and watch out for obstacles next time!'],
  rps: ['猜拳也要讲策略，好好学习心理学吧！', 'Every move counts. Try to read the guard next time!'],
};

export function GameOverPanel({ reason, onRestart, onHome, fullScreen = false }) {
  const t = useGameText();
  return <section className={'game-over-panel' + (fullScreen ? ' game-over-full' : '')} role="alert">
    <span>{t('游戏结束', 'GAME OVER')}</span>
    <strong>{t('你被捕了', 'You were caught')}</strong>
    {REASONS[reason] && <p className="game-over-reason">{t(...REASONS[reason])}</p>}
    <div className="game-over-actions">
      <button type="button" onClick={onRestart}>{t('重新开始', 'Restart')}</button>
      <button type="button" onClick={onHome}>{t('返回主菜单', 'Main menu')}</button>
    </div>
  </section>;
}
