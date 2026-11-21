import { inject, Injectable } from '@angular/core';
import { PixelPosition } from '../../../../classes/models/pixel-position';
import { AssetRobotService } from '../asset-robot-service/asset-robot.service';
import { RenderAnimationService } from '../../../main-services/graphics-services/render-animation-service/render-animation.service';
import { RobotAspiratorDataService } from '../../robot-data-services/robot-aspirator-data-service/robot-aspirator-data.service';
import { RobotAspirator } from '../../../../data-access/robot-data-access/robot.model';
import { gridToPixel } from '../../../../utils/graphic-utils';
import { RobotRenderConfig } from '../robot-render-config.model';

@Injectable({
  providedIn: 'root',
})
export class RobotAspiratorRenderAnimationService extends RenderAnimationService<RobotAspirator> {

  private robotAspiratorDataService = inject(RobotAspiratorDataService);
  private assetRobotService = inject(AssetRobotService);

  protected ctx!: CanvasRenderingContext2D;

  private readonly CELL_SIZE = 50;  // largeur d'une cellule de la maison
  private readonly HEIGHT = 400;    // hauteur de la maison

  /**
   *
   * @param ctx
   * @returns
   */
  public override drawObject(ctx: CanvasRenderingContext2D): CanvasRenderingContext2D {
    console.log("RobotAspiratorRenderAnimationService - drawObject()");

    this.ctx = ctx;

    const bots: RobotAspirator[] = this.robotStore.aspirators();
    if (!bots) return this.ctx;

    bots.forEach(bot => {
      // la taille du sprite vient de la config de rendu, plus du modèle
      const cfg = this.robotRenderConfigService.getConfig(bot.robotId);

      // trame d'animation du robot adaptée à sa direction (nord, sud, est, ouest)
      let robotImage: HTMLImageElement | undefined = this.getRobotCtxFrame(bot);
      //  Guard clause — on ne dessine pas si l'image n'est pas chargée
      if (!robotImage) {
        console.warn('Image robot non chargée');
        return;
      }

      // dans drawObject — plus aucune lecture de startCoordinate/targetCoordinate
      const animationBotsProgSignal = this.robotAspiratorDataService.getBotsProg();
      if (!animationBotsProgSignal) return;

      const progress = animationBotsProgSignal();

      let x: number;
      let y: number;

      if (bot.isRobotStarted) {
        // en mouvement : interpolation lastPosition → position
        const start: PixelPosition = gridToPixel(bot.lastPosition, this.CELL_SIZE);
        const target: PixelPosition = gridToPixel(bot.position, this.CELL_SIZE);

        x = start.x + (target.x - start.x) * progress + (this.CELL_SIZE - cfg.spriteWidth) / 2;
        y = start.y + (target.y - start.y) * progress + (this.CELL_SIZE - cfg.spriteWidth) / 2;
      } else {
        // arrêté : position directe, aucune interpolation possible
        const pos = gridToPixel(bot.position, this.CELL_SIZE);
        x = pos.x + (this.CELL_SIZE - cfg.spriteWidth) / 2;
        y = pos.y + (this.CELL_SIZE - cfg.spriteWidth) / 2;
      }

      // save() AVANT toute modification — isole complètement chaque robot
      this.ctx.save();

      this.ctx.drawImage(
        robotImage,
        x, y,
        cfg.spriteWidth, cfg.spriteWidth
      );

      this.drawRobotLabels(bot, x, y, cfg);

      // restore() APRÈS tout le rendu du robot
      this.ctx.restore();

      return;
    });

    return this.ctx;
  }

  /**
   *
   * @param robot
   * @returns
   */
  protected override getRobotCtxFrame(robot: RobotAspirator): HTMLImageElement | undefined {
    console.log("RobotAspiratorRenderAnimationService - getRobotCtxFrame()");
    console.log("animationProgress = " + this.robotAspiratorDataService._animationBotsProgSignal());

    if (robot.robotType !== "aspirator") return;

    const robotAnimationFrame = (Number(this.robotAspiratorDataService._animationBotsProgSignal().toPrecision(2)) * 100);
    if (!robotAnimationFrame || !robot.isRobotStarted) {
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 1);
    }

    if (20 <= robotAnimationFrame && robotAnimationFrame < 40) {
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 2);
    }
    else if (40 <= robotAnimationFrame && robotAnimationFrame < 60) {
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 3);
    }
    else if (60 <= robotAnimationFrame && robotAnimationFrame < 80) {
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 4);
    }
    else if (80 <= robotAnimationFrame && robotAnimationFrame < 100) {
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 5);
    }
    else {
      // cas où la trame est < 20 ou > 100
      return this.assetRobotService.getRobotImageByFrameAndDirection(robot.robotDirection, 1);
    }
  }

  /**
   *
   * @param robot
   * @param x
   * @param y
   * @returns
   */
  protected override drawRobotLabels(robot: RobotAspirator, x: number, y: number, cfg: RobotRenderConfig): void {
    // console.log("RobotAspiratorRenderAnimationService - drawRobotLabels()");

    const LABEL_HEIGHT = 28;  // hauteur totale des deux labels (12 + 16)

    // Détecte si les labels dépassent du canvas en bas
    const isNearBottom = (y + cfg.spriteWidth + LABEL_HEIGHT) > this.HEIGHT;

    // Bascule les labels au dessus du robot si trop près du bord
    const labelBaseY = isNearBottom
      ? y - 4                      // au dessus du robot
      : y + cfg.spriteWidth + 12;   // en dessous du robot

    const batterieOffsetY = isNearBottom ? -14 : 12;  // écart entre les deux labels

    // Label nom
    this.ctx.font = 'bold 8px Arial';
    this.ctx.fillStyle = cfg.labelColor;
    this.ctx.textAlign = 'center';
    this.ctx.fillText(
      robot.robotId ?? '-1',
      x + cfg.spriteWidth / 2,
      labelBaseY
    );

    const robotAspirator: RobotAspirator = robot;
    if (!robotAspirator) return;

    // Label batterie (spécifique aux robots avec batteries - ex: aspirateur...)
    this.ctx.font = '8px Arial';
    this.ctx.fillStyle = this.assetRobotService.getRobotBatterieColor(robotAspirator.batterie);
    this.ctx.fillText(
      `${robotAspirator.batterie ?? -1}%`,
      x + cfg.spriteWidth / 2,
      labelBaseY + batterieOffsetY
    );
  }
}
