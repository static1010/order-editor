import nodeConfig from 'config';
import type { Config } from './types/config';

const config = Object.freeze(nodeConfig.util.toObject()) as Config;

export default config;
