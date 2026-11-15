import { GridPosition } from "../classes/models/grid-position";

// fonction pure — le SEUL endroit qui connaît CELL_SIZE (côté rendu)
// prend une poisition sur la grille et la taille d'une cellule et renvoie une position x et y sur le Canvas
export function gridToPixel(pos: GridPosition, cellSize: number): { x: number; y: number } {
    return { x: pos.col * cellSize, y: pos.row * cellSize };
}
