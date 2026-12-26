import {findTrackedMachine} from '../../src/catalog.mjs';
import {extractProduct} from './extract-core.mjs';
export {products,offers,upcs} from './extract-core.mjs';

export function extract(item,response){
  return extractProduct(item,response,findTrackedMachine(item.productId));
}
