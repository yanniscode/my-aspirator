import { inject, Injectable } from '@angular/core';
import { RobotActionAspiratorService } from '../../../robot-services/robot-action-services/robot-action-aspirator-service/robot-action-aspirator.service';
import { RobotActionAspiromanService } from '../../../robot-services/robot-action-services/robot-action-aspiroman-service/robot-action-aspiroman.service';
import { RobotActionService } from '../../../robot-services/robot-action-services/robot-action.service';
import { RobotAspiromanDataService } from '../../../robot-services/robot-data-services/robot-aspiroman-data-service/robot-aspiroman-data.service';
import { RobotStore } from '../../../../data-stores/robot.signal-store';
import { MaisonDataNettoyageService } from '../../../maison-services/maison-data-services/maison-data-nettoyage-service/maison-data-nettoyage.service';

@Injectable({
  providedIn: 'root',
})
export class ActionFactoryService {

  private maisonDataNettoyageService = inject(MaisonDataNettoyageService);
  private robotAspiromanDataService = inject(RobotAspiromanDataService);
  private robotActionAspiratorService = inject(RobotActionAspiratorService);
  private robotActionAspiromanService = inject(RobotActionAspiromanService);
  private actionServicesTab: RobotActionService[] = [this.robotActionAspiratorService, this.robotActionAspiromanService];
  private robotStore = inject(RobotStore);

  constructor() {
    console.log("ActionFactoryService - constructor()");
  }

  /**
   * Renvoie la liste de services concernant les actions des personnages
   *
   * @returns
   */
  public getActionServicesTab(): RobotActionService[] {
    return this.actionServicesTab;
  }

  /**
   * Déclenche le déplacement d'un robot de type Joueur
   *
   * @param playerName
   */
  public triggerRobotPlayerMove(playerName: string): void {
    console.log("ActionFactoryService - triggerRobotPlayerMove");

    this.robotAspiromanDataService.moveRobot(playerName);

    const player = this.robotStore.playerById(playerName);
    if (player) this.maisonDataNettoyageService.updateVisitedCell(player.lastPosition, player.robotId);
  }
}
