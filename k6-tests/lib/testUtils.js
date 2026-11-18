export class TestUtils {
    static validateTestType(testType) {
        const VALID_TYPES = ['smoke', 'load', 'stress', 'spike', 'soak'];
        if (!VALID_TYPES.includes(testType)) {
            throw new Error(
                `Tipo de test no válido: "${testType}". Tipos permitidos: ${VALID_TYPES.join(', ')}`
            );
        }
    }

    static getThresholdsForTestType(testType) {
        TestUtils.validateTestType(testType);
        const thresholds = {
            smoke: {
                http_req_duration: ['p(95)<200'],
                http_req_failed: ['rate<0.01'],
                checks: ['rate>0.95'],
            },
            load: {
                http_req_duration: ['p(95)<500'],
                http_req_failed: ['rate<0.05'],
                checks: ['rate>0.95'],
            },
            stress: {
                http_req_duration: ['p(95)<5000'],
                http_req_failed: ['rate<0.15'],
                checks: ['rate>0.85'],
            },
            spike: {
                http_req_duration: ['p(95)<1500'],
                http_req_failed: ['rate<0.15'],
                checks: ['rate>0.90'],
            },
            soak: {
                http_req_duration: ['p(95)<800'],
                http_req_failed: ['rate<0.05'],
                checks: ['rate>0.95'],
            },
        };
        return thresholds[testType];
    }

    static stagesGenerator(durationStr, vus) {
        const totalSec = TestUtils.parseDurationToSeconds(durationStr);
        const step = totalSec / 7;
        const targets = [vus, vus, vus * 2, vus * 2, 0];
        const durations = [step, step * 2, step, step * 2, step];
        return durations.map((dur, index) => ({
            duration: `${dur}s`,
            target: targets[index],
        }));
    }

    static parseDurationToSeconds(str) {
        if (typeof str === 'number') return str;
        const regex = /^(\d+)([smh])$/;
        const match = regex.exec(str);
        if (!match) throw new Error(`Formato de duración no válido: ${str}`);
        const value = Number.parseInt(match[1], 10);
        const unit = match[2];
        switch (unit) {
            case 's': return value;
            case 'm': return value * 60;
            case 'h': return value * 3600;
            default: return value;
        }
    }

    /**
     * Parsea el body como JSON de forma segura.
     * Devuelve `null` si el body no existe o no es JSON válido.
     */
    static safeJson(r) {
        if (!r || !r.body) return null;
        try {
            return r.json();
        } catch (_) {
            return null;
        }
    }

    static getChecksForTestType(testType) {
        TestUtils.validateTestType(testType);

        const timeThresholds = {
            smoke: 200,
            load: 500,
            stress: 1000,
            spike: 1500,
            soak: 800,
        };
        const maxTime = timeThresholds[testType];

        return {
            GET: {
                'GET status 200': (r) => r.status === 200,
                [`GET response time < ${maxTime}ms`]: (r) =>
                    r.status !== 0 && r.timings.duration < maxTime,
                'GET body is array': (r) => {
                    const body = TestUtils.safeJson(r);
                    return Array.isArray(body);
                },
            },
            GET_BY_ID: {
                'GET by id status 200': (r) => r.status === 200,
                [`GET by id response time < ${maxTime}ms`]: (r) =>
                    r.status !== 0 && r.timings.duration < maxTime,
                'GET by id body is object': (r) => {
                    const body = TestUtils.safeJson(r);
                    return body !== null && typeof body === 'object';
                },
            },
            POST: {
                'POST status 201': (r) => r.status === 201,
                [`POST response time < ${maxTime}ms`]: (r) =>
                    r.status !== 0 && r.timings.duration < maxTime,
                'POST returns id': (r) => {
                    const body = TestUtils.safeJson(r);
                    return body !== null && body.id != null;
                },
            },
            PUT: {
                'PUT status 200': (r) => r.status === 200,
                [`PUT response time < ${maxTime}ms`]: (r) =>
                    r.status !== 0 && r.timings.duration < maxTime,
            },
            DELETE: {
                'DELETE status 200/204': (r) => r.status === 200 || r.status === 204,
                [`DELETE response time < ${maxTime}ms`]: (r) =>
                    r.status !== 0 && r.timings.duration < maxTime,
            },
        };
    }

    static getSleepTimes(testType) {
        TestUtils.validateTestType(testType);
        // [after GET, after POST, after GET-by-id, after PUT, after DELETE, final]
        const sleepConfig = {
            smoke: [1, 0.5, 0.5, 0.5, 0.5, 0.5],
            load: [0.5, 0.2, 0.2, 0.2, 0.2, 0.2],
            stress: [0.1, 0, 0, 0, 0, 0],
            spike: [0, 0, 0, 0, 0, 0],
            soak: [1, 0.5, 0.5, 0.5, 0.5, 0.5],
        };
        return sleepConfig[testType];
    }
}