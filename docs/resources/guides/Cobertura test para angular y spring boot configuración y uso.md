---
tags:
  - testing
  - angular
  - spring-boot
fecha: 2026-07-02
notas:
---
---
# Cobertura Spring Boot

## Instalación:
Añadiremos el siguiente pluggin al pom.xml:
```xml
			<plugin>
				<groupId>org.jacoco</groupId>
				<artifactId>jacoco-maven-plugin</artifactId>
				<version>0.8.11</version>
				<configuration>
					<excludes>
						<exclude>**/config/**</exclude>
						<exclude>**/dto/**</exclude>
					</excludes>
				</configuration>
				<executions>
					<execution>
						<goals>
							<goal>prepare-agent</goal>
						</goals>
					</execution>
					<execution>
						<id>report</id>
						<phase>test</phase>
						<goals>
							<goal>report</goal>
						</goals>
					</execution>
				</executions>
			</plugin>
```

## Ejecución:
Para ejecutar los test con cobertura ejecutaremos el siguiente comando:
```bash
./mvnw clean verify
```

## Ubicación fichero de cobertura:
```text
raizproyecto/target/site/jacoco/jacoco.csv
raizproyecto/target/site/jacoco/index.html
```
![[Pasted image 20260702085301.png]]

# Cobertura Angular
## Instalación:
En la raíz del proyecto ejecutaremos el siguiente comando:
```bash
npm install --save-dev @vitest/coverage-v8
```

## Configuración:
En el archivo vite.config.mts  añadiremos el siguiente código:
```ts
# Dentro de test
test: {
    coverage: {
      reporter: ['html', 'lcov'],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
      exclude: ['**/*.spec.ts', '**/test-setup.ts'],
    },
	....
}
```

En el archivo package.json añadiremos la siguiente configuración:
```json
# En el apartado de scripts en la opcion de test
  "scripts": {
  ...
    "test:ci": "vitest run --coverage",
  ...
  },	
```

## Ejecución:
Para ejecutar los test con cobertura ejecutaremos el siguiente comando:
```bash
ng test --coverage
```

## Ubicación fichero de cobertura:
```text
raizproyecto/coverage/index.html
```
![[Pasted image 20260702090252.png]]