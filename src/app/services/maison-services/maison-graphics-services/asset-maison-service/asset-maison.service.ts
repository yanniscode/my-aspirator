import { Injectable } from '@angular/core';
import { AssetService } from '../../../main-services/graphics-services/asset-service/asset.service';
import { CellsStateModel } from '../../../../data-access/maison-data-access/maison.model';

@Injectable({
  providedIn: 'root',
})
export class AssetMaisonService extends AssetService<CellsStateModel> {

  constructor() {
    console.log("AssetMaisonService - constructor()");
    super();

    this.ASSETS = [
      { name: 'mur', path: '/assets/texture-mur.png' },
      { name: 'base', path: '/assets/texture-base.png' },
      { name: 'visitee', path: '/assets/texture-visitee.png' },
      { name: 'nonVisitee', path: '/assets/texture-non-visitee.png' },
    ];
  }

  /**
   *
   * @param type
   * @returns
   */
  public override getImageForCell(type: string, visited: boolean): HTMLImageElement | undefined {
    // console.log("AssetMaisonService - getImageForCell()");

    // la condition "visited" vient du store 
    if (type === 'floor' && visited) {
      return this.getImage('visitee');
    }

    switch (type) {
      case 'floor': return this.getImage('nonVisitee');
      case 'wall': return this.getImage('mur');
      case 'base': return this.getImage('base');
      default: return undefined;
    }
  }
}
