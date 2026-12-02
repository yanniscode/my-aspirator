import { WritableSignal } from "@angular/core";
import { GridPosition } from "../../classes/models/grid-position";
import { Direction } from "../../classes/utils/direction";

// robot.model.ts

// Base commune = l'ex "RobotConfig" > "RobotModel" (données pures, pas de classe)
export interface Robot {
    robotId: string;
    robotName: string;
    robotType: 'aspirator' | 'player';
    robotDirection: Direction;
    lastPosition: GridPosition;
    position: GridPosition;
    isRobotStarted: boolean;
    basePosition: GridPosition;
    batterie: number;
    consommationParMouvement: number;
}

// Bot aspirateur (ex-RobotAspiratorModel)
export interface RobotAspirator extends Robot {
    isRobotReturningToBase: boolean;
}

// Joueur manuel (ex-AspiromanModel)
export interface Aspiroman extends Robot {
    life: number;
    isEliminated: boolean; // false par défaut
}

// Union = "la classe générique" du store
export type RobotStateItem = RobotAspirator | Aspiroman;

export interface RobotsStateModel {
    robots: RobotStateItem[];
}

// robot.model.ts
export function isAspiroman(robot: RobotStateItem): robot is Aspiroman {
    return robot.robotType === 'player';
}

export function isRobotAspirator(robot: RobotStateItem): robot is RobotAspirator {
    return robot.robotType === 'aspirator';
}

// Capability interface (logique de capacité) :
// si la méthode n'existe que sur certains spécialistes
export interface PlayerMoveSignalsProvider {
    playerMoveDirectionSignals: Map<string, WritableSignal<string>>;
}

// Capability interface (logique de capacité) :
export interface PlayersActionParamsProvider {
    createPlayersActionParams(): void;
}

// Capability interface: version "composite"
export interface PlayerRobotProvider extends PlayerMoveSignalsProvider, PlayersActionParamsProvider { }

// Capability interface (logique de capacité) :
export interface BotsActionParamsProvider {
    calculateNewDirectionsForAllBots(): void;
}

export interface RobotDrawLabels {
    drawRobotLabels(): void;
}