import './style.css';
import MinerGUI from './scripts/miner-gui';
import MinesweeperDifficultyManager from './scripts/game';
import {
  bindCustomInputValidation,
  disableCustom,
  hideInfo,
  resolveDifficultyParameters,
} from './scripts/common/helpers';
import Glossary from './scripts/common/glossary';

function refreshGame() {
  const manager = new MinesweeperDifficultyManager();
  const settings = manager.difficultyChange();
  if (!settings) {
    console.error('[Minesweeper] Difficulty settings not found');
    return;
  }
  const [width, height, mines] = settings;
  const resolution = resolveDifficultyParameters(width, height, mines);

  if (!resolution.ok) {
    console.error(`[Minesweeper] ${resolution.message}`);
    return;
  }

  resolution?.warnings?.forEach((warning) => {
    console.warn(`[Minesweeper] ${warning}`);
  });

  const GUI = new MinerGUI(resolution?.width ?? 0, resolution?.height ?? 0, resolution?.mines ?? 0);
  GUI.drawWrap();
  GUI.drawField();

  const minesLeft = document.getElementById(Glossary.minesLeftId);
  if (minesLeft === null) {
    console.error('[Minesweeper] Mines left not found');
    return;
  }
  minesLeft.textContent = resolution?.mines?.toString() ?? '0';

  const smile = document.getElementById(Glossary.updateGameId);
  if (smile?.classList.contains(Glossary.winGameClassName)) {
    smile.classList.remove(Glossary.winGameClassName);
    smile.classList.add(Glossary.newGameClassName);
  } else if (smile?.classList.contains(Glossary.failGameClassName)) {
    smile.classList.remove(Glossary.failGameClassName);
    smile.classList.add(Glossary.newGameClassName);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  bindCustomInputValidation();
  refreshGame();
  disableCustom();

  const smile = document.getElementById(Glossary.updateGameId);
  if (smile === null) {
    console.error('[Minesweeper] Smile not found');
    return;
  }
  smile.onclick = () => refreshGame();

  const infoButton = document.getElementById(Glossary.infoButtonId);
  if (infoButton === null) {
    console.error('[Minesweeper] Info button not found');
    return;
  }
  
  infoButton.onclick = function () {
    const infoBlock = document.getElementById(Glossary.infoBlockId);
    if (infoBlock!.style.display === 'none') {
      infoBlock!.style.display = 'block';
      const infoText = document.getElementById(Glossary.infoTextId);
      infoText?.addEventListener('click', hideInfo, true);
    }
  };
});
