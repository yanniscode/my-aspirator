import { inject, Injectable } from '@angular/core';
import { AbstractModel } from '../../../../classes/models/abstract-model';
import { RobotStateItem } from '../../../../data-access/robot-data-access/robot.model';
import { RobotStore } from '../../../../data-stores/robot.signal-store';
import { RobotRenderConfigService } from '../../../robot-services/robot-graphics-services/robot-render-config-service';
import { RobotRenderConfig } from '../../../robot-services/robot-graphics-services/robot-render-config.model';

@Injectable({
  providedIn: 'root',
})
export abstract class RenderAnimationService<T extends AbstractModel = AbstractModel> {

  protected robotStore = inject(RobotStore);
  protected robotRenderConfigService = inject(RobotRenderConfigService);

  /**
   * Méthode générique de dessin d'objet sur le Canvas (ex: Maison, Robot...)
   *
   * @param ctx
   */
  public abstract drawObject(ctx: CanvasRenderingContext2D): CanvasRenderingContext2D;

  /**
   * sélectionne la trame d'animation (image) selon la trame d'animation en cours (progress)
   *
   * @param robot
   * @returns
   */
  protected abstract getRobotCtxFrame(robot: RobotStateItem): HTMLImageElement | undefined;

  /**
   * Dessine un label près du robot (ex: nom, niveau de batterie...)
   *
   * @param robot
   * @param x
   * @param y
   * @returns
   */
  protected abstract drawRobotLabels(robot: RobotStateItem, x: number, y: number, cfg: RobotRenderConfig): void;
}
