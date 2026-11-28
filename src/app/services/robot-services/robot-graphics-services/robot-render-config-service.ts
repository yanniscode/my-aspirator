import { Injectable } from "@angular/core";
import { RobotStateItem } from "../../../data-access/robot-data-access/robot.model";
import { RobotRenderConfig } from "./robot-render-config.model";

@Injectable({ providedIn: 'root' })
export class RobotRenderConfigService {
    private readonly configs = new Map<string, RobotRenderConfig>();

    public setConfigs(robots: RobotStateItem[]): void {
        robots.forEach(r => this.configs.set(r.robotId, {
            robotId: r.robotId,
            spriteWidth: (r as any).render.robotWidth,   // pendant la migration : lire depuis le JSON brut
            labelColor: (r as any).render.labelColor,
        }));
    }

    public getConfig(robotId: string): RobotRenderConfig {
        return this.configs.get(robotId) ?? { robotId, spriteWidth: 40, labelColor: 'white' };
    }
}
