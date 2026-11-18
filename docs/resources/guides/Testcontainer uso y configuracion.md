---
tags:
  - plantilla
fecha:
notas:
---
---
Para usar **Testcontainers** en Spring Boot, necesitas añadir las siguientes dependencias a tu proyecto.
**Maven (`pom.xml`)**
```xml
<dependencies>
		<dependency>
			<groupId>org.testcontainers</groupId>
			<artifactId>testcontainers-postgresql</artifactId>
			<scope>test</scope>
		</dependency>
		<dependency>
			<groupId>org.testcontainers</groupId>
			<artifactId>testcontainers-junit-jupiter</artifactId>
			<scope>test</scope>
		</dependency>
		<dependency>
			<groupId>org.postgresql</groupId>
			<artifactId>postgresql</artifactId>
			<scope>runtime</scope>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-testcontainers</artifactId>
		</dependency>
</dependencies>
```

Estructura sencilla para crear un testcontainer:
```java
@SpringBootTest
@Testcontainers // <-- Indicamos el uso de Testcontainers
@ActiveProfiles("test") // <-- Define un archivo properties propio
@Transactional // <-- Permite limpiar la base de datos entre pruebas
class pruebaTest {
    private List<Task> tasksTest = TaskTestFactory.getTasksNotID();

    @Container // <--- Define el contenedor
    @ServiceConnection // <--- Crea solo la configuracion de conexion con el servicio
    private static PostgreSQLContainer postgreSQLContainer = new PostgreSQLContainer("postgres:16.1-alpine")
            .withDatabaseName("taskboard")
            .withUsername("tapulira")
            .withPassword("test");

    @Autowired 
    private TaskRepository taskRepository; // <-- Hay que definir el repositorio

    @Test
    void testcontainerIsRunning() { // <-- Test para verificar el funcionamiento del contenedor
        assertThat(postgreSQLContainer.isRunning()).isTrue();
    }
```

Hay que crear el archivo properties para evitar conflictos con la configuración real del proyecto:
```properties
# Ruta de creacion: /src/test/resources/application-test.properties
# Forzar creación de tablas en las pruebas
spring.jpa.hibernate.ddl-auto=create-drop
# Desactivar la inicialización por scripts para evitar conflictos
spring.sql.init.mode=never
# (Opcional) Mostrar SQL para depurar
spring.jpa.show-sql=true

```

Configuración del pipeline (Hay que tener instalado y configurado gitlab-runner):
```yml
image: docker:24.0.5-cli # <-- Imagen global

# En la parte del backend:test 
backend:test:
  stage: test
  image: maven:3.9.9-eclipse-temurin-21
  needs: ["backend:build"]
  services: # <-- Hay que definir la imagen del servicio
    - name: docker:dind
      alias: docker
      command: ["--tls=false"]
  variables:
    # Variables para Testcontainers y DinD
    DOCKER_HOST: "tcp://docker:2375"      
    DOCKER_TLS_CERTDIR: ""                
    DOCKER_DRIVER: overlay2               
    TESTCONTAINERS_RYUK_DISABLED: "true" 
    
    POSTGRES_DB: taskboard
    POSTGRES_USER: tapulira
    POSTGRES_PASSWORD: $POSTGRES_PASSWORD
    SPRING_PROFILES_ACTIVE: test-gitlab
  script:
    - echo "Ejecucion test..."
    - cd backend/taskboard
    - mvn test
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
    - changes:
        - backend/**/*
        - .gitlab-ci.yml
```
