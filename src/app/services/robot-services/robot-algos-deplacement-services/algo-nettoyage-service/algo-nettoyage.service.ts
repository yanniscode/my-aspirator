import { inject, Injectable } from '@angular/core';
import { GridPosition } from '../../../../classes/models/grid-position';
import { LoggerService } from '../../../main-services/logger-service/logger.service';
import { AlgoCheminOptimalService } from '../../../main-services/algos-deplacement-services/algo-chemin-optimal.service';
import { CellElement } from '../../../../data-access/maison-data-access/maison.model';

@Injectable({
  providedIn: 'root'
})
export class AlgoNettoyageService extends AlgoCheminOptimalService {

  protected loggerService: LoggerService = inject(LoggerService);

  private readonly reservedCells = new Map<number, string>();   // clé "col,row" → robotId réservant

  constructor() {
    super();
  }

  public reserveCell(cell: CellElement, robotId: string): void {
    this.reservedCells.set(cell.cellId, robotId);
  }

  public clearReservations() {
    this.reservedCells.clear();
  }

  public isReservedByOther(cell: CellElement, robotId: string): boolean {
    const owner = this.reservedCells.get(cell.cellId);
    return owner !== undefined && owner !== robotId;   // ✅ sa propre réservation est transparente
  }

  private gridPositionToKey(position: GridPosition) {
    return `${position.col},${position.row}`;
  }

  /*
  * Trouver la prochaine cellule accessible non visitée la plus proche
  */
  public override trouverProchaineDestination(
    maison: CellElement[][],
    position: GridPosition,
    robotId: string
  ): CellElement | null {

    const queue: { cell: CellElement; distance: number }[] = [];
    const explored = new Set<string>();   // ✅ renommé : "visited" entrait en collision avec cell.visited !

    explored.add(this.gridPositionToKey(position));

    this.obtenirCellulesAdjacentes(maison, position).forEach(cell => {
      explored.add(this.gridPositionToKey(cell.position));
      queue.push({ cell, distance: 1 });    // ✅ pas de filtre ici — tout passe, le check se fait au défilage
    });

    while (queue.length > 0) {
      const { cell, distance } = queue.shift()!;

      // Candidate ?
      if (!cell.visited
        && cell.cellType === 'floor'
        && !this.isReservedByOther(cell, robotId)) {   // LE check, au bon endroit
        return cell;
      }

      if (distance > 20) continue;

      this.obtenirCellulesAdjacentes(maison, cell.position).forEach(adjacent => {
        const key = this.gridPositionToKey(adjacent.position);
        if (!explored.has(key)) {
          explored.add(key);
          queue.push({ cell: adjacent, distance: distance + 1 });
        }
      });
    }
    return null;
  }

  // Algorithme A* pour trouver le chemin optimal
  public override trouverChemin(maison: CellElement[][], depart: GridPosition, fin: GridPosition): GridPosition[] {
    // console.log("AlgoNettoyageService - trouverChemin()");

    // Structure pour représenter un nœud dans l'algorithme A*
    interface Node {
      position: GridPosition;
      g: number; // Coût depuis le départ
      f: number; // Coût estimé total (g + h)
    }

    // Fonction pour créer une clé unique pour une position
    const positionKey = (pos: GridPosition): string => `${pos.col},${pos.row}`;

    // Ensemble des nœuds à explorer (la file de priorité)
    const openSet: Node[] = [];

    // Ensemble des nœuds déjà explorés
    const closedSet = new Set<string>();

    // Map qui associe chaque position à son parent dans le chemin optimal
    const cameFrom = new Map<string, GridPosition>();

    // Map qui stocke le coût g pour chaque position
    const gScore = new Map<string, number>();

    // Initialiser gScore avec des valeurs infinies
    for (let y = 0; y < maison.length; y++) {
      for (let x = 0; x < maison[0].length; x++) {
        gScore.set(`${x},${y}`, Infinity);
      }
    }

    // Coût du départ au départ est 0
    gScore.set(positionKey(depart), 0);

    // Ajouter le nœud de départ à openSet
    openSet.push({
      position: depart,
      g: 0,
      f: this.distance(depart, fin)
    });

    // Tant qu'il y a des nœuds à explorer
    while (openSet.length > 0) {
      // Trier openSet pour obtenir le nœud avec le plus petit f
      openSet.sort((a, b) => a.f - b.f);

      // Récupérer le nœud avec le plus petit f
      const current: Node = openSet.shift()!;
      const currentKey = positionKey(current.position);

      // Si nous sommes arrivés à destination
      if (current.position.col === fin.col && current.position.row === fin.row) {
        // Reconstruire le chemin
        return this.reconstruireChemin(depart, cameFrom, current.position);
      }

      // Marquer le nœud comme exploré
      closedSet.add(currentKey);

      // Explorer les voisins
      const voisins = this.obtenirCellulesAdjacentes(maison, current.position);

      for (const voisin of voisins) {
        // Ignorer les obstacles
        if (voisin.cellType === 'wall') continue;

        const voisinKey = positionKey(voisin.position);

        // Ignorer si déjà exploré
        if (closedSet.has(voisinKey)) continue;

        // Calculer le nouveau score g tentative
        let tentativeGScore = gScore.get(currentKey)! + 1;

        // Vérifier si ce chemin est meilleur
        if (tentativeGScore < gScore.get(voisinKey)!) {
          // Ce chemin est meilleur, l'enregistrer
          cameFrom.set(voisinKey, current.position);
          gScore.set(voisinKey, tentativeGScore);

          // Calculer f = g + h
          const fScore = tentativeGScore + this.distance(voisin.position, fin);

          // Vérifier si le voisin est déjà dans openSet
          const existingIndex = openSet.findIndex(node =>
            node.position.col === voisin.position.col && node.position.row === voisin.position.row
          );

          if (existingIndex !== -1) {
            // Mettre à jour les valeurs
            openSet[existingIndex].g = tentativeGScore;
            openSet[existingIndex].f = fScore;
          } else {
            // Ajouter à openSet
            openSet.push({
              position: voisin.position,
              g: tentativeGScore,
              f: fScore
            });
          }
        }
      }

      // Protection anti-boucle infinie
      if (openSet.length > maison.length * maison[0].length) {
        console.error("Détection de boucle potentielle dans A*");
        break;
      }
    }
    // Aucun chemin trouvé
    console.log("Aucun chemin trouvé de", depart, "à", fin);
    return [];
  }

  private log(message: string) {
    this.loggerService.add(`AlgoNettoyageService: ${message}`);
  }
}
