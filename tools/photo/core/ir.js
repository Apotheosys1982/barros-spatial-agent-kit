import fs from 'node:fs'
import {createHash} from 'node:crypto'
export const ABI='rf-core.2.0.0-rc1'
export const sha=x=>createHash('sha256').update(x).digest('hex'), digest=p=>sha(fs.readFileSync(p))
export const json=p=>JSON.parse(fs.readFileSync(p))
export {projection,compile} from '../properties/courtyard-1/ir.js'
