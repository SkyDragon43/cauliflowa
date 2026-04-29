import type { mat4 } from 'gl-matrix';
import { TileObjectType, type TileObject } from '../garden/tiles';
import type { MatrixStack } from '../math_util';
import { renderPlant } from './objects/plant_renderer';

type ObjectRenderer<T extends TileObject> = {
  (projection: mat4, matrixStack: MatrixStack, obj: T): void;
};

const objectTypeDispatcher: {
  readonly [k in TileObjectType]: ObjectRenderer<TileObject>;
} = {
  [TileObjectType.NONE]: () => {},
  [TileObjectType.PLANT]: renderPlant as ObjectRenderer<TileObject>,
};

function renderObject(
  projection: mat4,
  matrixStrack: MatrixStack,
  obj: TileObject,
) {
  objectTypeDispatcher[obj.type](projection, matrixStrack, obj);
}
export default { renderObject };
