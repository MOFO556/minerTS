import Glossary from './common/glossary';
import MinerModel from './miner-model';
import { validateFieldParams } from './common/helpers';
import { MinerCell } from '../types/miner-types';

export default class MinerGUI {
  private width: number;
  private height: number;
  private mines: number;
  private model: MinerModel | null;

  constructor(width: number, height: number, mines: number) {
    validateFieldParams(width, height, mines);
    this.width = width;
    this.height = height;
    this.mines = mines;
    this.model = null;
  }

  public drawWrap(): void {
    const wrapper = document.getElementById(Glossary.gameWrapperId);
    const fieldWidth = this.width * Glossary.cellWidthPx;
    const widthPx = fieldWidth >= Glossary.wrapperWidthThresholdPx
      ? fieldWidth + Glossary.wrapperPaddingPx
      : Glossary.minWrapperWidthPx;

    if (wrapper === null)
      throw new Error('Wrapper not found');

    wrapper.style.width = `${widthPx}px`;
  }

  public drawField(): void {
    this.model = new MinerModel(this.width, this.height, this.mines);
    const table = this.createFieldTable();
    const existingField = document.getElementById(Glossary.minerFieldId);
    const gameWrapper = document.getElementById(Glossary.gameWrapperId);
    if (!existingField)
      gameWrapper?.append(table);
    else
      existingField.replaceWith(table);
  }

  private createFieldTable(): HTMLTableElement {
    const table = document.createElement('table');
    table.className = Glossary.fieldClassName;
    table.id = Glossary.minerFieldId;
    this.model?.convertToModel();
    for (let i = 0; i < this.height; i += 1) {
      const row = table.insertRow(i);
      row.id = String(i);
      for (let j = 0; j < this.width; j += 1) {
        const cell = row.insertCell(j);
        cell.className = Glossary.closedCellClassName;
        cell.id = String(j);
        cell.onclick = (event) => this.handleLeftClick(event);
        cell.oncontextmenu = (event) => this.handleRightClick(event);
      }
    }
    return table;
  }

  private handleLeftClick(event: MouseEvent): void {
    const target = <HTMLElement>event.target;
    const cellId = target.getAttribute('id');
    const rowId = (<HTMLTableRowElement>target.parentNode)?.getAttribute('id');
    if (rowId === null || cellId === null)
      throw new Error('Row or cell id not found');
    this.openCell(rowId, cellId, event.type, false);
  }

  private handleRightClick(event: MouseEvent): void {
    const target = <HTMLElement>event.target;
    const cellId = target.getAttribute('id');
    const rowId = (<HTMLTableRowElement>target.parentNode)?.getAttribute('id');
    event.preventDefault();
    if (rowId === null || cellId === null)
      throw new Error('Row or cell id not found');
    this.openCell(rowId, cellId, event.type, true);
  }

  private openCell(rowIndex: string | number, colIndex: string | number, eventType: string, allowFlagging: boolean): void {    
    if (this.model === null || (this.model instanceof MinerModel && this.model.field === null))
      throw new Error('Model was not initialized');

    const minesLeft = <HTMLSpanElement>document.getElementById(Glossary.minesLeftId);
    const table = <HTMLTableElement>document.getElementById(Glossary.minerFieldId);
    const i = typeof rowIndex === "string" ? parseInt(rowIndex, 10) : rowIndex;
    const j = typeof colIndex === "string" ? parseInt(colIndex, 10) : colIndex;
    if (i < 0 || j < 0 || i >= table?.rows.length || j >= table?.rows[0].cells.length) {
      return;
    }
    const clickedCell = <MinerCell>table?.rows[i].cells[j];
    if (clickedCell.checked) {
      return;
    }
    if (
      !clickedCell.classList.contains(Glossary.flagFieldName)
      && !clickedCell.classList.contains(Glossary.questionFieldName)
      && eventType === 'click'
    ) {
      clickedCell.checked = true;
      clickedCell.classList.remove(Glossary.closedCellClassName);
      clickedCell.classList.add(Glossary.emptyCellClassName);
      const cellValue = this.model.field![i][j];
      if (typeof cellValue === 'number' && Number.isInteger(cellValue)) {
        if (cellValue > 0) {
          clickedCell.textContent = cellValue.toString();
        } else {
          this.openAdjacentCells(i, j);
          return;
        }
      } else if (cellValue === Glossary.mineFieldName) {
        clickedCell.classList.add(Glossary.bombFieldName);
        clickedCell.style.color = 'black';
        clickedCell.style.background = '#ff4c5b';
        this.gameOver(this.model ?? false);
        return;
      }
    } else if (allowFlagging) {
      this.toggleCellMark(clickedCell, minesLeft);
    }
    if (minesLeft.textContent === '0') {
      this.gameOver(false, this.mines);
    }
  }

  private openAdjacentCells(row: number, col: number): void {
    this.openCell(row + 1, col, 'click', false);
    this.openCell(row + 1, col + 1, 'click', false);
    this.openCell(row + 1, col - 1, 'click', false);
    this.openCell(row, col - 1, 'click', false);
    this.openCell(row, col + 1, 'click', false);
    this.openCell(row - 1, col + 1, 'click', false);
    this.openCell(row - 1, col - 1, 'click', false);
    this.openCell(row - 1, col, 'click', false);
  }

  private toggleCellMark(cell: MinerCell, minesLeft: HTMLSpanElement): void {
    if (cell.classList.contains(Glossary.flagFieldName)) {
      cell.classList.remove(Glossary.flagFieldName);
      cell.classList.add(Glossary.questionFieldName);
      minesLeft.textContent = String(parseInt(minesLeft.textContent, 10) + 1);
    } else if (cell.classList.contains(Glossary.questionFieldName)) {
      cell.classList.remove(Glossary.questionFieldName);
    } else {
      cell.classList.add(Glossary.flagFieldName);
      minesLeft.textContent = String(parseInt(minesLeft.textContent, 10) - 1);
    }
  }

  private gameOver(model: MinerModel | boolean, mines?: number | boolean): void {
    if (model instanceof MinerModel && model.field === null)
      throw new Error('Model was not initialized');

    const smile = document.getElementById(Glossary.updateGameId);
    const table = <HTMLTableElement>document.getElementById(Glossary.minerFieldId);
    const minesLeft = document.getElementById(Glossary.minesLeftId);
    if (table === null || minesLeft === null)
      throw new Error('Invalid view state! Core elements not found');

    let cellsLeft = table?.rows.length * table?.rows[0].cells.length;
    for (let i = 0; i < table.rows.length; i += 1) {
      for (let j = 0; j < table?.rows[0].cells.length; j += 1) {
        const cell = table?.rows[i].cells[j];
        if (model !== false) {
          cell.onclick = null;
          cell.oncontextmenu = (event) => event.preventDefault();
          if (mines !== false && model instanceof MinerModel && model.field![i][j] === Glossary.mineFieldName) {
            smile?.classList.remove(Glossary.newGameClassName);
            cell.classList.add(Glossary.bombFieldName);
            cell.classList.add(Glossary.emptyCellClassName);
            smile?.classList.add(Glossary.failGameClassName);
          }
        }
        if (cell.classList.contains(Glossary.emptyCellClassName))
          cellsLeft -= 1;
        if (minesLeft.textContent === '0' && typeof mines === 'number' && cellsLeft - mines === 0) {
          smile?.classList.remove(Glossary.newGameClassName);
          smile?.classList.add(Glossary.winGameClassName);
          this.gameOver(true, false);
        }
      }
    }
  }
}
