import { GridPosition } from "../../classes/models/grid-position";

export interface CellElement {
    cellId: number,
    position: GridPosition;
    cellType: 'floor' | 'wall' | 'base'; // 'floor' = non visitée, 'wall' = mur, 'base' = base
    visited: boolean;
    visitorId: string;
}

export function newDefaultCell(row: number, col: number, cellType: 'floor' | 'wall' | 'base'): CellElement {
    return {
        cellId: -1,
        position: new GridPosition(row, col),
        cellType,
        visited: false,
        visitorId: "",
    };
}

export function newCell(cellId: number, position: GridPosition, cellType: 'floor' | 'wall' | 'base'): CellElement {
    return {
        cellId,
        position,
        cellType,
        visited: false,
        visitorId: "",
    };
}

export interface CellsStateModel {
    items: CellElement[];
    cellId: number; // Ajoute cellId à l'état
    rows: number; // 8,
    cols: number; //10
    obstacles: GridPosition[];
}
