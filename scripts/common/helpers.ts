
import Glossary from './glossary';
import { BoundedNumericInput } from '../../types/common-types';
import { FieldSettings } from '../../types/miner-types';

export function formatBoundedNumericInput(value: string, { max, maxDigits }: BoundedNumericInput): string {
  if (value === '' || value === null || value === undefined) {
    return '';
  }
  const digits = String(value).replace(/\D/g, '');
  if (digits === '') {
    return '';
  }
  let num = parseInt(digits, 10);
  if (!Number.isFinite(num)) {
    return '';
  }
  if (max !== undefined && num > max) {
    num = max;
  }
  let result = String(num);
  if (maxDigits !== undefined && result.length > maxDigits) {
    result = String(max);
  }
  return result;
}

export function bindBoundedNumericInput(input: HTMLInputElement, { min, max, maxDigits }: BoundedNumericInput): void {
  input.addEventListener('keydown', (event) => {
    if (['e', 'E', '+', '-', '.'].includes(event.key)) {
      event.preventDefault();
    }
  });
  input.addEventListener('input', () => {
    const formatted = formatBoundedNumericInput(input.value, { max, maxDigits });
    if (input.value !== formatted) {
      input.value = formatted;
    }
  });
  input.addEventListener('blur', () => {
    if (input.value === '') {
      return;
    }
    const num = parseInt(input.value, 10);
    if (min !== undefined && num < min) {
      input.value = String(min);
    }
  });
}

export function bindCustomInputValidation(): void {
  const widthInput = <HTMLInputElement>document.getElementById(Glossary.widthInputId);
  if (widthInput === null)
    throw new Error('Width input not found');

  bindBoundedNumericInput(widthInput, {
    min: Glossary.minFieldDimension,
    max: Glossary.maxFieldDimension,
    maxDigits: Glossary.maxFieldDimensionDigits,
  });

  const heightInput = <HTMLInputElement>document.getElementById(Glossary.heightInputId);
  if (heightInput === null)
    throw new Error('Height input not found');

  bindBoundedNumericInput(heightInput, {
    min: Glossary.minFieldDimension,
    max: Glossary.maxFieldDimension,
    maxDigits: Glossary.maxFieldDimensionDigits,
  });

  const minesInput = <HTMLInputElement>document.getElementById(Glossary.minesInputId);
  if (minesInput === null)
    throw new Error('Mines input not found');

  bindBoundedNumericInput(minesInput, {
    min: Glossary.minMinesCount,
    max: Glossary.maxMinesCount,
    maxDigits: Glossary.maxMinesCountDigits,
  });
}

export function parsePositiveInt(value: string | number | null | undefined): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const parsed = parseInt(String(value), 10);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

export function normalizeMinesCount(width: number, height: number, requestedMines: number): number {
  const area = width * height;
  if (area > requestedMines) {
    return requestedMines;
  }
  return area - 1;
}

export function countMines(width: number, height: number, mines: number): number {
  return normalizeMinesCount(width, height, mines);
}

export function resolveDifficultyParameters(
    width: number | string | null | undefined, 
    height: number | string | null | undefined, 
    mines: number | string | null | undefined
  ): { ok: boolean, message?: string, width?: number | null, height?: number | null, mines?: number | null, requested?: { width: number, height: number, mines: number }, warnings?: string[] } {
  const resolvedWidth = parsePositiveInt(width);
  const resolvedHeight = parsePositiveInt(height);
  const resolvedMines = parsePositiveInt(mines);

  if (resolvedWidth === null || resolvedHeight === null || resolvedMines === null) {
    return {
      ok: false,
      message: 'Custom difficulty requires width, height, and mines to be filled in.',
    };
  }

  if (resolvedWidth < Glossary.minFieldDimension || resolvedHeight < Glossary.minFieldDimension) {
    return {
      ok: false,
      message: 'Field size must be at least 2x2.',
    };
  }

  if (resolvedWidth > Glossary.maxFieldDimension || resolvedHeight > Glossary.maxFieldDimension) {
    return {
      ok: false,
      message: `Field width and height cannot exceed ${Glossary.maxFieldDimension}.`,
    };
  }

  if (resolvedMines > Glossary.maxMinesCount) {
    return {
      ok: false,
      message: `Mines count cannot exceed ${Glossary.maxMinesCount}.`,
    };
  }

  const warnings = [];
  const actualMines = normalizeMinesCount(resolvedWidth, resolvedHeight, resolvedMines);

  if (actualMines !== resolvedMines) {
    warnings.push(
      `Cannot place ${resolvedMines} mines on a ${resolvedWidth}x${resolvedHeight} field. Using ${actualMines} mines instead.`
    );
  }

  if (actualMines < 1) {
    return {
      ok: false,
      message: `At least 1 mine is required for a ${resolvedWidth}x${resolvedHeight} field.`,
    };
  }

  return {
    ok: true,
    width: resolvedWidth,
    height: resolvedHeight,
    mines: actualMines,
    requested: {
      width: resolvedWidth,
      height: resolvedHeight,
      mines: resolvedMines,
    },
    warnings,
  };
}

export function settingsToTuple({ width, height, mines }: FieldSettings): [number, number, number] {
  return [width, height, mines];
}

export function validateFieldParams(width: number, height: number, mines: number): void {
  if (width < 2 || height < 2) {
    throw new Error('Field size must be at least 2x2');
  }
  if (mines < 1) {
    throw new Error('At least 1 mine is required');
  }
  if (mines > width * height) {
    throw new Error('Number of mines cannot be greater than field area');
  }
}

export function hideInfo(): void {
  let infoWindow = document.getElementById("infoBlock");
  if (infoWindow?.style?.display === "block") 
    infoWindow.style.display = "none";
}

export function disableCustom(): void {
  let parametres = document.getElementsByTagName("input");
  for (let parametre of parametres) {
    if (document.getElementById("custom")?.classList?.contains("pressed"))
      parametre.disabled = false;
    else
      parametre.disabled = true;
  }
}
