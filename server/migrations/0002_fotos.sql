-- profielfoto's (code en dag leeg), foto's van een gedeelde avond (code) en van een eigen avond (dag); d is een JPEG in base64
CREATE TABLE fotos(id TEXT PRIMARY KEY, user TEXT NOT NULL, code TEXT, dag INTEGER, d TEXT NOT NULL, made INTEGER NOT NULL);
CREATE INDEX fotos_user ON fotos(user,dag);
CREATE INDEX fotos_code ON fotos(code);
ALTER TABLE users ADD COLUMN foto TEXT;
ALTER TABLE nights ADD COLUMN foto TEXT;
ALTER TABLE nights ADD COLUMN foto_van TEXT;
