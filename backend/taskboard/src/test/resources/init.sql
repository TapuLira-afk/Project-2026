-- Test schema: fresh database every time, so drop first
DROP TYPE IF EXISTS status_task CASCADE;

DROP TABLE IF EXISTS task_tag CASCADE;
DROP TABLE IF EXISTS history CASCADE;
DROP TABLE IF EXISTS task CASCADE;
DROP TABLE IF EXISTS tag CASCADE;

CREATE TYPE status_task AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');

CREATE TABLE task (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL,
    version BIGINT,
    position INTEGER,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    due_date DATE
);

CREATE TABLE tag (
    id BIGSERIAL PRIMARY KEY,
    -- sonar.issue.ignore.start plsql:VarcharUsageCheck
    -- sonar.issue.ignore.reason El proyecto usa PostgreSQL (no Oracle): VARCHAR2 no es válido en PostgreSQL.
    name VARCHAR(100) NOT NULL UNIQUE
    -- sonar.issue.ignore.stop
);

CREATE TABLE task_tag (
    task_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (task_id, tag_id),
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tag(id) ON DELETE CASCADE
);

CREATE TABLE history (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL,
    action TEXT NOT NULL,
    action_date TIMESTAMPTZ DEFAULT NOW(),
    values JSONB,
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE
);

CREATE INDEX idx_history_task_id ON history(task_id);