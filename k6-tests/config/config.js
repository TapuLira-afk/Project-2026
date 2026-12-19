import { TestUtils } from '../lib/testUtils.js';

// sonar.issue.ignore.start javascript:S5332
// sonar.issue.ignore.reason El valor por defecto apunta a una instancia de prueba local HTTP; en entornos de producción se sobrescribe con la variable de entorno API_URL (https).
export const API_URL = __ENV.API_URL || 'http://192.168.1.109:8080/api';
// sonar.issue.ignore.stop
export const TEST_TYPE = __ENV.TEST_TYPE || 'smoke';

const VUS = Number.parseInt(__ENV.VUS, 10) || 5;
// Acepta DURATION_SEC (usado en package.json) o DURATION como alias
const DURATION = __ENV.DURATION_SEC || __ENV.DURATION || '30s';

TestUtils.validateTestType(TEST_TYPE);

export const options = {
    stages: TestUtils.stagesGenerator(DURATION, VUS),
    thresholds: TestUtils.getThresholdsForTestType(TEST_TYPE),
};