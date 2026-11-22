import { RobotStateItem } from "./robot-data-access/robot.model";

// Les champs de rendu présents dans le JSON, à extraire du modèle
export interface RawRenderFields {
    render: {
        robotWidth: number,
        labelColor: string
    }
}
export type RawRobotData = RobotStateItem & RawRenderFields;