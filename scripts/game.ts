import { disableCustom, settingsToTuple } from './common/helpers';
import Glossary, { DIFFICULTY_SETTINGS } from './common/glossary';

const DIFFICULTY_BUTTON_IDS = Object.values(Glossary.difficultySettingsNames);
const boundDifficultyButtons = new WeakSet();

const DIFFICULTY_RESOLVERS = {
  ...Object.fromEntries(
    Object.entries(DIFFICULTY_SETTINGS).map(([id, settings]) => [
      id,
      () => settingsToTuple(settings),
    ])
  ),
  [Glossary.difficultySettingsNames.custom]: () => settingsToTuple({
    width: parseInt((<HTMLInputElement>document.getElementById(Glossary.widthInputId))?.value ?? '0', 10),
    height: parseInt((<HTMLInputElement>document.getElementById(Glossary.heightInputId))?.value ?? '0', 10),
    mines: parseInt((<HTMLInputElement>document.getElementById(Glossary.minesInputId))?.value ?? '0', 10),
  }),
};

function getDifficultyButtons(): HTMLButtonElement[] {
  return DIFFICULTY_BUTTON_IDS
    .map((id) => <HTMLButtonElement>document.getElementById(id))
    .filter(Boolean);
}

function handleDifficultyButtonClick(clickedButton: HTMLButtonElement): void {
  if (clickedButton.classList.contains(Glossary.pressedButtonClassName)) {
    return;
  }
  const buttons = getDifficultyButtons();
  clickedButton.classList.add(Glossary.pressedButtonClassName);
  for (const button of buttons) {
    if (button.id !== clickedButton.id) {
      button.classList.remove(Glossary.pressedButtonClassName);
    }
  }
  if (typeof disableCustom === 'function') {
    disableCustom();
  }
}

export default class MinesweeperDifficultyManager {

  public difficultyChange(): [number, number, number] | undefined {
    this.bindDifficultyButtons();
    return this.getDifficultySettings();
  }

  public getDifficultySettings(): [number, number, number] | undefined {
    const type = this.getSelectedDifficultyType();
    const resolve = DIFFICULTY_RESOLVERS[type ?? ''];
    return resolve ? resolve() : undefined;
  }
  
  private bindDifficultyButtons(): void {
    for (const button of getDifficultyButtons()) {
      if (boundDifficultyButtons.has(button)) {
        continue;
      }
      boundDifficultyButtons.add(button);
      button.addEventListener('click', () => handleDifficultyButtonClick(button));
    }
  }

  private getSelectedDifficultyType(): string | undefined {
    for (const button of getDifficultyButtons()) {
      if (button.classList.contains(Glossary.pressedButtonClassName)) {
        return button.id;
      }
    }
    return undefined;
  }
}
