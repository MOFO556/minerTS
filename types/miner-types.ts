export type MinerCell = HTMLTableCellElement & { checked: boolean };
export type FieldSize = { width: number, height: number };
export type FieldSettings = FieldSize & { mines: number };
export type CellValue = string | number;
export type MineField = CellValue[][];