import { GridPosition } from "../../classes/models/grid-position";

export class InitMaison {
    static readonly type = '[Cells] Init Maison';
    constructor(public rows: number, public cols: number, public obstacles: GridPosition[]) { }
}

export class AddCell {
    static readonly type = '[Cell] Add cell';
    constructor(
        public cellType: 'floor' | 'wall' | 'base',
        public position: GridPosition,
    ) { }
}

export class UpdateCellByItsPosition {
    static readonly type = '[Cell] Update cell by position';
    constructor(
        public readonly cellId: number,
        public readonly position: GridPosition,
    ) { }
}

export class UpdateCellType {
    static readonly type = '[Cell] Update cell type';
    constructor(
        public readonly cellId: number,
        public readonly cellType: 'floor' | 'wall' | 'base',
    ) { }
}

export class UpdateCellVisited {
    static readonly type = '[Cell] Update cell visited';
    constructor(
        public readonly cellId: number,
        public readonly visited: boolean,
        public readonly robotId: string,
    ) { }
}
