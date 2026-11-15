import { inject, Injectable, Signal, signal, WritableSignal } from '@angular/core';
import { RobotDataService as RobotDataService } from '../robot-data.service';
import { GridPosition } from '../../../../classes/models/grid-position';
import { LoggerService } from '../../../main-services/logger-service/logger.service';
import { MaisonDataNettoyageService } from '../../../maison-services/maison-data-services/maison-data-nettoyage-service/maison-data-nettoyage.service';
import { PixelPosition } from '../../../../classes/models/pixel-position';
import { Observable } from 'rxjs';
import { RobotAspirator } from '../../../../data-access/robot-data-access/robot.model';
import { gridToPixel } from '../../../../utils/graphic-utils';

@Injectable({
  providedIn: 'root',
})
export abstract class RobotAspiratorDataService extends RobotDataService<RobotAspirator> {

  private maisonDataNettoyageService = inject(MaisonDataNettoyageService);
  private loggerService = inject(LoggerService);

  protected override mockRobotDatasPath = this.url + "/assets/mock-data-services/mock-robot-data-services/mock-data-robot-aspirator-tab.json";

  // TODO: individualiser le progress pour les bots aussi ?
  // Signal pour le progress (0 à 1) synchronisé des bots
  public readonly _animationBotsProgSignal: WritableSignal<number> = signal(0);
  public getBotsProg(): Signal<number> | undefined {
    return this._animationBotsProgSignal;
  }

  private readonly CELL_SIZE = 50;  // largeur d'une cellule de la maison

  constructor() {
    console.log("RobotAspiratorDataService - constructor");

    super();
    this.serviceName = "RobotAspiratorDataService";
  }

  public override getJsonData(): Observable<any> {
    return this.httpClient.get(this.mockRobotDatasPath);
  }

  public override setRobotAspiratorBases(robotModelTab: RobotAspirator[]): void {
    console.log("RobotAspiratorDataService - setRobotAspiratorBases()");

    robotModelTab.forEach((robotModel: RobotAspirator) => {
      const robotAspiratorModel = { ...robotModel };

      // Ajout de la base du robot dans la Maison
      const robotBasePosition: GridPosition = { ...robotAspiratorModel.basePosition };
      this.maisonDataNettoyageService.updateMaisonRobotBase(robotBasePosition, robotAspiratorModel.robotId);
    });
  }

  robots: RobotAspirator[] = [];

  /**
   *  Init : dispatche simplement l'action
   */
  public override setRobotSignalsList(robotAspiratorTab: RobotAspirator[]): void {
    console.log("RobotAspiratorDataService - setRobotSignalsList()");

    this.robotStore.addRobots(robotAspiratorTab);
  }

  /**
   * Création des paramètres d'animation (appelé après l'instanciation des robots dans GameComponent)
   * (abstract car pas implémentée pour les bots)
   */
  public override createPlayersActionParams(): void { }

  /**
   * Déplace manuellement un robot à une position pour le nettoyage
   */
  public override moveRobot(robotId: string, nextPosition: GridPosition): void {
    console.log("RobotActionAspiratorService - moveRobot()");

    const robot: RobotAspirator | undefined = this.robotStore.aspiratorById(robotId);
    if (!robot) return;

    const robotDirection = this.getRobotDirectionByPosition(robot.position, nextPosition);
    const batterie = robot.batterie;

    const lastPosition: GridPosition = { ...robot.position };
    let position: GridPosition;
    if (batterie <= 0) {
      position = { ...robot.position };
    } else {
      position = { ...nextPosition };
    }

    const consommationParMouvement = robot.consommationParMouvement;

    this.robotStore.moveRobot(
      robotId,
      false,
      robotDirection,
      lastPosition,
      position,
      batterie,
      consommationParMouvement
    );

    console.log(`### ${robotId}: tableau[${nextPosition.col},${nextPosition.row}]- batterie(${robot.batterie})`);
  }

  public moveRobotReturningToBase(robotId: string, position: GridPosition, nextPosition: GridPosition): void {
    console.log("RobotActionAspiratorService - moveRobotReturningToBase()");

    const robot: RobotAspirator | undefined = this.robotStore.aspiratorById(robotId);
    if (!robot) return;

    const newStartCoordinate: PixelPosition = gridToPixel(position, this.CELL_SIZE);
    const newTargetCoordinate: PixelPosition = gridToPixel(nextPosition, this.CELL_SIZE);

    if (newStartCoordinate.x !== newTargetCoordinate.x || newStartCoordinate.y !== newTargetCoordinate.y) {

      const robotDirection = this.getRobotDirectionByPosition(robot.position, nextPosition);
      const position = { ...robot.position };
      const batterie = robot.batterie;
      const consommationParMouvement = robot.consommationParMouvement;

      this.robotStore.moveRobot(
        robotId,
        true,
        robotDirection,
        position,
        nextPosition,
        batterie, consommationParMouvement,
      );

      console.log(`### ${robotId}: tableau [${nextPosition.col},${nextPosition.row}] → pixels (${newTargetCoordinate.x}, ${newTargetCoordinate.y}) - batterie (${robot.batterie})`);
    } else {
      this.stopRobot(robotId);
    }
  }

  /**
   * Arrêt d'un robot à une position
   *
   * @param robotId
   * @param position
   * @param nextPosition
   * @returns
   */
  public override stopRobot(robotId: string): void {
    console.log("RobotActionAspiratorService - stopRobot()");

    const robot: RobotAspirator | undefined = this.robotStore.aspiratorById(robotId);
    if (!robot) return;

    this.robotStore.stopRobot(robotId);
  }

  /**
   * MAJ des positions visitées de la maison
   */
  public override updateRobotsVisitedCells(): void {
    console.log("RobotActionAspiratorService - updateRobotsVisitedCells()");
    const robots: RobotAspirator[] = this.robotStore.aspirators();
    if (!robots || (robots && robots?.length <= 0)) return;

    robots.forEach((robot: RobotAspirator) => {
      this.maisonDataNettoyageService.updateVisitedCell(robot.lastPosition, robot.robotId);
    });
  }

  private log(message: string) {
    this.loggerService.add(`MainComponent: ${message}`);
  }
}
