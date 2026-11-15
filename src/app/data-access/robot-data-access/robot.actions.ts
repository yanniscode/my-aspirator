import { GridPosition } from "../../classes/models/grid-position";
import { Direction } from "../../classes/utils/direction";
import { RobotStateItem } from "./robot.model";

// cf: setRobotSignalsList()
export class InitRobotsList {
    static readonly type = '[Robots] Init Robots List';
    constructor(public robots: RobotStateItem[]) { }
}
export class AddRobots {
    static readonly type = '[Robots] Add Robots';
    constructor(public robots: RobotStateItem[]) { }
}

export class RemoveRobots {
    static readonly type = '[Robots] Remove Robots';
    constructor() { }
}

export class MoveRobot {
    static readonly type = '[Robots] Move Robot';
    constructor(
        public robotId: string,
        public isRobotReturningToBase: boolean,
        public robotDirection: Direction,
        public lastPosition: GridPosition,  // la précédente position est modifiée avec l'actuelle
        public nextPosition: GridPosition,        // la nouvelle position prend sa valeur suivante
        public batterie: number,
        public consommationParMouvement: number,
    ) { }
}

export class StopRobot {
    static readonly type = '[Robots] Stop Robot';
    constructor(public robotId: string) { }
}

export class EliminatePlayer {
    static readonly type = '[Robots] Eliminate Player';
    constructor(public robotId: string) { }
}

export class CheckBotVsPlayersCollisions {
    static readonly type = '[Robots] Check Bot Vs Players Collisions';
    constructor(public movedRobotId: string) { }    // le bot qui vient de bouger
}

export class CheckPlayerCollisions {
    static readonly type = '[Robots] Check Player Collision';
    constructor(public movedRobotId: string) { }    // le joueur qui vient de bouger
}
