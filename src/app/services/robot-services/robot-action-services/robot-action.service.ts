import { inject, Injectable } from '@angular/core';
import { LoggerService } from '../../main-services/logger-service/logger.service';
import { RobotStore } from '../../../data-stores/robot.signal-store';
import { RobotStateItem } from '../../../data-access/robot-data-access/robot.model';

@Injectable({
  providedIn: 'root'
})
export abstract class RobotActionService<T extends RobotStateItem = RobotStateItem> {

  protected robotStore = inject(RobotStore);
  protected loggerService: LoggerService = inject(LoggerService);
}
