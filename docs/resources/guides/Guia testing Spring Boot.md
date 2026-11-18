---
tags:
  - guia
  - spring-boot
  - java
  - testing
  - backend
  - httptestingcontroller
  - httpclient
fecha: 2026-06-29
notas:
---
---
# Requisitos previos
- La parte de test debe seguir la misma estructura que nuestro proyecto.
- Tener las dependencias `spring-boot-starter-test`y `mockito-core` en pom.xml.
```xml
// Dependecias
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-test</artifactId>
			<scope>test</scope>
		</dependency>

// Plugins
				<executions>
					<execution>
						<id>default-compile</id>
						<phase>compile</phase>
						<goals>
							<goal>compile</goal>
						</goals>
						<!-- No hace falta repetir configuration, ya la hereda -->
					</execution>
					<execution>
						<id>default-testCompile</id>
						<phase>test-compile</phase>
						<goals>
							<goal>testCompile</goal>
						</goals>
						<!-- También hereda la misma config -->
					</execution>
				</executions>		
		
```

# Estructura de un test
```java
// Para un servicio
@ExtendWith(MockitoExtension.class) // <--- Puente de integración entre JUnit y Mockito
class TaskServiceImplTest {

    @Mock // Mock creado automáticamente
    private TaskRepository taskRepository; // <-- Mockea el repositorio necesario para ejecutar los test.

    @InjectMocks // Aquí se inyecta el repository de arriba
    private CalculadoraService service; // <-- Aqui pasamos el servicio/componente que queramos testear

    @Test // Todos los test deben llevar esta etiqueta
    void testfindAll() {
		...
    }
}

// Componente Controller
@WebMvcTest(TaskController.class) // <--- Etiqueta para realizar tests Web
class TaskControllerTest {

	@MockitoBean // Etiqueta para mockear los campos de construcctor de la clase o componente
    private TaskUseCase taskService;
    
	@Autowired // Si queremos usar una clase debemos integrarla con esta etiqueta
    private MockMvc mockMvc;
    
    @Test // Todos los test deben llevar esta etiqueta
    void testfindAll() {
		...
    }
}
```

## Explicación de las etiquetas:
La anotación `@ExtendWith(MockitoExtension.class)` es el **puente de integración** entre **JUnit 5** (Jupiter) y **Mockito**.
Su función principal es decirle a JUnit: _"Cuando ejecutes mis pruebas, activa el soporte de Mockito para que funcione todo el ecosistema de mocks"_.

**¿Qué hace exactamente por debajo?**
1. **Inicializa automáticamente los mocks**: Escanea tu clase de prueba y crea instancias de todos los objetos anotados con `@Mock`, `@Spy`, `@Captor` o `@InjectMocks`. Sin esta anotación, esos objetos serían `null` y tus pruebas fallarían por `NullPointerException`.
2. **Inyecta dependencias**: Busca el objeto anotado con `@InjectMocks` y, mediante un mecanismo de inyección (por constructor, setter o campo), le introduce dentro todos los mocks que haya creado.
3. **Gestiona el ciclo de vida**: Asegura que los mocks se reseteen entre cada prueba.
4. **Valida el uso de los mocks**: Al finalizar cada prueba, verifica que no haya interacciones no deseadas o stubs mal configurados.

La anotación `@Mock` pertenece a la librería **Mockito**. Su función es **crear un objeto simulado (mock)** de una clase o interfaz, reemplazando su comportamiento real por una implementación ficticia que tú controlas completamente en tu prueba.

**¿Qué hace exactamente `@Mock`?**
1. **Crea una instancia falsa**: Genera un proxy de la clase o interfaz. No ejecuta el código real del constructor ni de los métodos a menos que se lo indiques explícitamente.
2. **Estado "en blanco"**: Por defecto, todos los métodos del mock devuelven valores vacíos/seguros (`null`, `0`, `false` o colecciones vacías) para tipos de retorno.
3. **Control total**: Te permite definir qué debe devolver (o qué excepción lanzar) cuando se llame a sus métodos mediante `when(...).thenReturn(...)`.

`@InjectMocks` es la anotación que **crea un objeto REAL que quieras probar** y, automáticamente, **le inyecta todos los mocks** que has creado con `@Mock` (o `@Spy`).

`@WebMvcTest` es una anotación de **Spring Boot Test** diseñada para probar **exclusivamente la capa web (controladores)**, sin cargar todo el contexto completo de la aplicación

**¿Qué hace exactamente por debajo?**
1. **Carga solo la capa Web**: Ignora por completo los beans de `@Service`, `@Repository` o `@Component` que no estén directamente relacionados con la web.
2. **Configura automáticamente `MockMvc`**: Te inyecta un objeto `MockMvc` listo para usar. Con él puedes simular peticiones HTTP (GET, POST, etc.) y verificar respuestas, códigos de estado, cabeceras y el cuerpo JSON, **sin necesidad de levantar un servidor web real**.
3. **Habilita la seguridad (si está presente)**: Si tienes Spring Security en el classpath, `@WebMvcTest` también activa la configuración de seguridad por defecto, permitiéndote probar la autenticación y autorización a nivel de endpoints.

`@Autowired` Su trabajo es decirle al contenedor de Spring: _"Oye, necesito una dependencia aquí, búscala en tu contexto y ponla automáticamente"_.

**¿Qué hace `@Autowired` exactamente?**
1. **Busca en el contexto de Spring**: Cuando levanta el `ApplicationContext`, Spring escanea todos los beans. Al encontrar un campo, setter o constructor con `@Autowired`, busca un bean que coincida por **tipo** (y opcionalmente por nombre con `@Qualifier`).
2. **Inyecta la instancia REAL**: A diferencia de `@InjectMocks` (que usa reflexión de Java sin contexto), `@Autowired` siempre inyecta un bean que **vive y está gestionado por Spring** (con su ciclo de vida completo: proxys AOP, transacciones, etc.).

# Funciones para realizar test

## Asserts:
Existen dos grandes familias de `assert`:
1. **JUnit Jupiter** (nativas, incluidas en `org.junit.jupiter.api.Assertions`). Son las más básicas y las que vienen por defecto.
2. **AssertJ** (fluidas, en `org.assertj.core.api.Assertions`). Son las **más recomendadas hoy en día** y vienen incluidas por defecto en `spring-boot-starter-test`. Son mucho más legibles, tienen autocompletado brutal y permiten encadenar comprobaciones.

``` Java
import static org.junit.jupiter.api.Assertions.*;
import static org.assertj.core.api.Assertions.*;

@Test
void testJUnit5() {
    // Igualdad / Valor
    assertEquals(5, 2 + 3, "Mensaje opcional");
    assertNotEquals(6, 2 + 3);
    
    // Booleanos
    assertTrue(5 > 2);
    assertFalse(5 < 2);
    
    // Nulos / No nulos
    String texto = null;
    assertNull(texto);
    texto = "Hola";
    assertNotNull(texto);
    
    // Misma instancia en memoria (referencia)
    Object obj1 = new Object();
    Object obj2 = obj1;
    assertSame(obj1, obj2);
    assertNotSame(obj1, new Object());
    
    // Arrays
    int[] esperados = {1, 2, 3};
    int[] reales = {1, 2, 3};
    assertArrayEquals(esperados, reales); // Compara contenido, no referencia
    
    // Iterables (Listas, Sets)
    assertIterableEquals(List.of("A", "B"), List.of("A", "B"));
    
    // Excepciones (IMPORTANTE)
    Exception exception = assertThrows(IllegalArgumentException.class, () -> {
        Integer.parseInt("texto_invalido");
    });
    assertEquals("For input string: \"texto_invalido\"", exception.getMessage());

    // Tiempo de ejecución (falla si tarda más de 2 segundos)
    assertTimeout(Duration.ofSeconds(2), () -> {
        Thread.sleep(1000); // Pasa porque es < 2s
    });

    // Agrupación de asserts (ejecuta TODOS, aunque falle uno, y reporta todos los fallos juntos)
    assertAll("Validaciones de usuario",
        () -> assertEquals("Juan", usuario.getNombre()),
        () -> assertNotNull(usuario.getEmail()),
        () -> assertTrue(usuario.isActivo())
    );
}

@Test
void testAssertJ() {
    // --- Básicos ---
    assertThat(5 + 3).isEqualTo(8);
    assertThat(5).isNotEqualTo(6);
    assertThat(5 > 2).isTrue();
    assertThat(5 > 10).isFalse();
    
    String texto = "Hola Mundo";
    assertThat(texto).isNotNull()
                     .isNotBlank()
                     .startsWith("Hola")
                     .contains("Mun")
                     .endsWith("ndo")
                     .hasSize(10);
    
    // --- Números y rangos ---
    assertThat(10).isGreaterThan(5)
                  .isLessThan(20)
                  .isBetween(5, 15)
                  .isCloseTo(9, within(2)); // Acepta margen de error

    // --- Fechas y tiempos ---
    assertThat(LocalDate.now()).isAfter(LocalDate.of(2020, 1, 1))
                               .isBefore(LocalDate.of(2030, 1, 1));

    // --- Colecciones (Lo mejor de AssertJ) ---
    List<String> lista = List.of("Manzana", "Banana", "Naranja");
    assertThat(lista).hasSize(3)
                     .contains("Banana")
                     .doesNotContain("Pera")
                     .containsExactly("Manzana", "Banana", "Naranja") // Mismo orden
                     .containsExactlyInAnyOrder("Naranja", "Manzana", "Banana") // Sin importar orden
                     .anyMatch(s -> s.startsWith("M"))
                     .allMatch(s -> s.length() > 4);

    // --- Mapas ---
    Map<String, Integer> map = Map.of("A", 1, "B", 2);
    assertThat(map).hasSize(2)
                   .containsKey("A")
                   .containsValue(2)
                   .containsEntry("B", 2);

    // --- Objetos complejos (Comparación profunda) ---
    Usuario esperado = new Usuario("Juan", 30);
    Usuario real = new Usuario("Juan", 30);
    assertThat(real).usingRecursiveComparison() // ¡SALVADORA! Compara todos los campos sin necesidad de equals/hashCode
                    .isEqualTo(esperado);
    
    // --- Excepciones en AssertJ ---
    assertThatThrownBy(() -> Integer.parseInt("ABC"))
        .isInstanceOf(NumberFormatException.class)
        .hasMessageContaining("For input string");

    // --- Extraer campos de objetos dentro de listas ---
    List<Usuario> usuarios = List.of(new Usuario("Ana", 25), new Usuario("Luis", 30));
    assertThat(usuarios).extracting(Usuario::getNombre)
                        .containsExactly("Ana", "Luis");
}
```

### Tabla de Asserts 

| Categoría                 | Origen  | Comando / Sintaxis                                                                 | Explicación                                                                                                    | Ejemplo de Código                                                                            |
| :------------------------ | :------ | :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------- |
| **Igualdad / Valor**      | JUnit 5 | `assertEquals(esperado, real)`                                                     | Compara que dos valores sean iguales usando `equals()`.                                                        | `assertEquals(5, 2 + 3);`                                                                    |
|                           | JUnit 5 | `assertNotEquals(noEsperado, real)`                                                | Compara que dos valores **NO** sean iguales.                                                                   | `assertNotEquals(6, 2 + 3);`                                                                 |
|                           | AssertJ | `assertThat(real).isEqualTo(esperado)`                                             | Versión fluida de `assertEquals`.                                                                              | `assertThat(2 + 3).isEqualTo(5);`                                                            |
|                           | AssertJ | `assertThat(real).isNotEqualTo(noEsperado)`                                        | Versión fluida de `assertNotEquals`.                                                                           | `assertThat(2 + 3).isNotEqualTo(6);`                                                         |
| **Booleanos**             | JUnit 5 | `assertTrue(condición)`                                                            | Comprueba que la condición sea `true`.                                                                         | `assertTrue(5 > 2);`                                                                         |
|                           | JUnit 5 | `assertFalse(condición)`                                                           | Comprueba que la condición sea `false`.                                                                        | `assertFalse(5 < 2);`                                                                        |
|                           | AssertJ | `assertThat(condición).isTrue()`                                                   | Versión fluida de `assertTrue`.                                                                                | `assertThat(5 > 2).isTrue();`                                                                |
|                           | AssertJ | `assertThat(condición).isFalse()`                                                  | Versión fluida de `assertFalse`.                                                                               | `assertThat(5 < 2).isFalse();`                                                               |
| **Nulos**                 | JUnit 5 | `assertNull(objeto)`                                                               | Comprueba que el objeto sea `null`.                                                                            | `assertNull(miVariable);`                                                                    |
|                           | JUnit 5 | `assertNotNull(objeto)`                                                            | Comprueba que el objeto **NO** sea `null`.                                                                     | `assertNotNull(miVariable);`                                                                 |
|                           | AssertJ | `assertThat(objeto).isNull()`                                                      | Versión fluida de `assertNull`.                                                                                | `assertThat(miVar).isNull();`                                                                |
|                           | AssertJ | `assertThat(objeto).isNotNull()`                                                   | Versión fluida de `assertNotNull`.                                                                             | `assertThat(miVar).isNotNull();`                                                             |
| **Referencias (Memoria)** | JUnit 5 | `assertSame(esperado, real)`                                                       | Comprueba que dos variables apunten al **mismo objeto** en memoria (==).                                       | `assertSame(obj1, obj2);`                                                                    |
|                           | JUnit 5 | `assertNotSame(noEsperado, real)`                                                  | Comprueba que **NO** apunten al mismo objeto.                                                                  | `assertNotSame(obj1, new Object());`                                                         |
| **Arrays**                | JUnit 5 | `assertArrayEquals(esperado, real)`                                                | Compara el **contenido** de dos arrays (elemento por elemento).                                                | `assertArrayEquals(new int[]{1,2}, new int[]{1,2});`                                         |
| **Colecciones (Básico)**  | JUnit 5 | `assertIterableEquals(esperado, real)`                                             | Compara el contenido de dos `Iterable` (Listas, Sets) en el mismo orden.                                       | `assertIterableEquals(List.of("A"), List.of("A"));`                                          |
|                           | AssertJ | `assertThat(lista).hasSize(tamaño)`                                                | Comprueba el número exacto de elementos.                                                                       | `assertThat(lista).hasSize(3);`                                                              |
|                           | AssertJ | `assertThat(lista).contains(elemento)`                                             | Comprueba que la lista contiene al menos ese elemento.                                                         | `assertThat(lista).contains("Banana");`                                                      |
|                           | AssertJ | `assertThat(lista).containsExactly(...)`                                           | Comprueba que contiene **exactamente** esos elementos y en **el mismo orden**.                                 | `assertThat(lista).containsExactly("A", "B");`                                               |
|                           | AssertJ | `assertThat(lista).containsExactlyInAnyOrder(...)`                                 | Comprueba que contiene exactamente esos elementos **sin importar el orden**.                                   | `assertThat(lista).containsExactlyInAnyOrder("B", "A");`                                     |
|                           | AssertJ | `assertThat(lista).anyMatch(predicado)`                                            | Comprueba que **al menos un** elemento cumple la condición.                                                    | `assertThat(lista).anyMatch(s -> s.startsWith("M"));`                                        |
|                           | AssertJ | `assertThat(lista).allMatch(predicado)`                                            | Comprueba que **todos** los elementos cumplen la condición.                                                    | `assertThat(lista).allMatch(s -> s.length() > 4);`                                           |
| **Mapas**                 | AssertJ | `assertThat(map).containsKey(clave)`                                               | Comprueba que el mapa contiene esa clave.                                                                      | `assertThat(map).containsKey("A");`                                                          |
|                           | AssertJ | `assertThat(map).containsValue(valor)`                                             | Comprueba que el mapa contiene ese valor.                                                                      | `assertThat(map).containsValue(2);`                                                          |
|                           | AssertJ | `assertThat(map).containsEntry(clave, valor)`                                      | Comprueba que existe la entrada (clave=valor).                                                                 | `assertThat(map).containsEntry("B", 2);`                                                     |
| **Objetos (Profundo)**    | AssertJ | `assertThat(real).usingRecursiveComparison().isEqualTo(esperado)`                  | Compara **todos los campos** de los objetos (incluso anidados) sin necesidad de sobrescribir `equals()`.       | `assertThat(objReal).usingRecursiveComparison().isEqualTo(objEsperado);`                     |
| **Cadenas (Strings)**     | AssertJ | `assertThat(texto).startsWith(prefijo)`                                            | Comprueba que el String empieza con ese prefijo.                                                               | `assertThat("Hola").startsWith("Ho");`                                                       |
|                           | AssertJ | `assertThat(texto).contains(subcadena)`                                            | Comprueba que el String contiene esa subcadena.                                                                | `assertThat("Hola").contains("ol");`                                                         |
|                           | AssertJ | `assertThat(texto).endsWith(sufijo)`                                               | Comprueba que el String termina con ese sufijo.                                                                | `assertThat("Hola").endsWith("la");`                                                         |
|                           | AssertJ | `assertThat(texto).isNotBlank()`                                                   | Comprueba que no sea `null`, ni vacío, ni solo espacios.                                                       | `assertThat(" Hola ").isNotBlank();`                                                         |
| **Números / Rangos**      | AssertJ | `assertThat(num).isGreaterThan(valor)`                                             | Comprueba que sea estrictamente mayor.                                                                         | `assertThat(10).isGreaterThan(5);`                                                           |
|                           | AssertJ | `assertThat(num).isLessThan(valor)`                                                | Comprueba que sea estrictamente menor.                                                                         | `assertThat(10).isLessThan(20);`                                                             |
|                           | AssertJ | `assertThat(num).isBetween(inicio, fin)`                                           | Comprueba que esté dentro del rango [inicio, fin].                                                             | `assertThat(10).isBetween(5, 15);`                                                           |
|                           | AssertJ | `assertThat(num).isCloseTo(valor, within(margen))`                                 | Comprueba que la diferencia absoluta sea ≤ margen.                                                             | `assertThat(10).isCloseTo(9, within(2));`                                                    |
| **Excepciones**           | JUnit 5 | `assertThrows(ClaseExcepcion, lambda)`                                             | Ejecuta el código y espera que lance esa excepción. Devuelve la excepción para inspeccionarla.                 | `Exception ex = assertThrows(NumberFormatException.class, () -> Integer.parseInt("A"));`     |
|                           | AssertJ | `assertThatThrownBy(lambda).isInstanceOf(Clase.class).hasMessageContaining(texto)` | Versión fluida para excepciones. Encadena comprobaciones de tipo y mensaje.                                    | `assertThatThrownBy(() -> Integer.parseInt("A")).isInstanceOf(NumberFormatException.class);` |
| **Tiempo / Rendimiento**  | JUnit 5 | `assertTimeout(Duration, lambda)`                                                  | Comprueba que el bloque de código no supere el tiempo límite.                                                  | `assertTimeout(Duration.ofSeconds(2), () -> Thread.sleep(1000));`                            |
| **Agrupación**            | JUnit 5 | `assertAll(titulo, lambdas...)`                                                    | Ejecuta **todas** las aserciones internas y reporta **todos los fallos** juntos (no se detiene en el primero). | `assertAll("Validar", () -> assertEquals(1, a), () -> assertEquals(2, b));`                  |
| **Extraer Campos**        | AssertJ | `assertThat(listaObjetos).extracting(Obj::getCampo).containsExactly(...)`          | Extrae un campo específico de cada objeto de una lista y hace aserciones sobre la nueva lista.                 | `assertThat(usuarios).extracting(Usuario::getNombre).containsExactly("Ana", "Luis");`        |
## Verify
Su función no es comprobar el _estado_ de un objeto, sino comprobar el _comportamiento_: **verificar que un método de un mock fue invocado (o no) con ciertos argumentos, un número determinado de veces, en un orden específico, o dentro de un tiempo límite**.
```java
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceVerifyTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private UserService userService;

    @Test
    void testVerifyExamples() {
        // Ejecutamos el método que queremos probar
        userService.createUser("Juan", "juan@mail.com");

        // 1. Verificar llamada básica (al menos una vez)
        verify(userRepository).save(any(User.class));

        // 2. Verificar número exacto de veces
        verify(userRepository, times(1)).save(any(User.class));

        // 3. Verificar que NO se llamó a otro método
        verify(userRepository, never()).delete(any());

        // 4. Verificar que se llamó al menos una vez
        verify(notificationService, atLeast(1)).sendWelcome(anyString());

        // 5. Verificar orden entre mocks
        InOrder inOrder = inOrder(userRepository, notificationService);
        inOrder.verify(userRepository).save(any(User.class));
        inOrder.verify(notificationService).sendWelcome(anyString());

        // 6. Capturar argumento para inspeccionarlo
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User capturedUser = userCaptor.getValue();
        assertThat(capturedUser.getName()).isEqualTo("Juan");

        // 7. Verificar que no hubo más interacciones
        verifyNoMoreInteractions(userRepository);
        verifyNoInteractions(notificationService); // Ojo: esto fallaría porque sí llamamos a notificationService
    }

	@Test
	void testVerificacionesMockito() {
	    List<String> mockList = mock(List.class);
	    mockList.add("Hola");
	    mockList.clear();
	
	    // Verifica que el método 'add' se llamó EXACTAMENTE 1 vez con el argumento "Hola"
	    verify(mockList).add("Hola");
	    
	    // Verifica que se llamó 1 vez (es lo mismo que el de arriba, pero explícito)
	    verify(mockList, times(1)).add("Hola");
	    
	    // Verifica que se llamó 2 veces
	    verify(mockList, times(2)).add(anyString()); 
	    
	    // Verifica que NUNCA se llamó al método 'remove'
	    verify(mockList, never()).remove(anyInt());
	    
	    // Verifica que se llamó al menos una vez
	    verify(mockList, atLeastOnce()).clear();
	    
	    // Verifica que se llamó como máximo 3 veces
	    verify(mockList, atMost(3)).clear();
	    
	    // Verifica que no hay más interacciones pendientes con este mock
	    verifyNoMoreInteractions(mockList);
	    
	    // Verifica que no hubo NINGUNA interacción con el mock (mock virgen)
	    verifyNoInteractions(mockList);
	}
}
```

### Tabla de Verify 

| Categoría                         | Comando / Sintaxis                                                                                                                                           | Explicación                                                                                                      | Ejemplo de Código                                                                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Verificación básica**           | `verify(mock).metodo(args)`                                                                                                                                  | Verifica que el método se llamó **al menos una vez** (implícitamente `times(1)`).                                | `verify(mockList).add("Hola");`                                                                                                                                                 |
| **Número exacto (explícito)**     | `verify(mock, times(n)).metodo(args)`                                                                                                                        | Verifica que se llamó **exactamente** `n` veces.                                                                 | `verify(mockList, times(1)).add("Hola");` (igual que el anterior, pero explícito)                                                                                               |
| **Número exacto (varias veces)**  | `verify(mock, times(n)).metodo(args)`                                                                                                                        | ídem, pero con `n` > 1.                                                                                          | `verify(mockList, times(2)).add(anyString());`                                                                                                                                  |
| **Nunca invocado**                | `verify(mock, never()).metodo(args)`                                                                                                                         | Verifica que el método **NUNCA** se llamó (equivale a `times(0)`).                                               | `verify(mockList, never()).remove(anyInt());`                                                                                                                                   |
| **Al menos una vez**              | `verify(mock, atLeastOnce()).metodo(args)`                                                                                                                   | Verifica que se llamó **al menos una vez** (es más explícito que el básico).                                     | `verify(mockList, atLeastOnce()).clear();`                                                                                                                                      |
| **Al menos N veces**              | `verify(mock, atLeast(n)).metodo(args)`                                                                                                                      | Verifica que se llamó **al menos** `n` veces.                                                                    | `verify(mockList, atLeast(2)).add(anyString());`                                                                                                                                |
| **Como máximo N veces**           | `verify(mock, atMost(n)).metodo(args)`                                                                                                                       | Verifica que se llamó **como máximo** `n` veces.                                                                 | `verify(mockList, atMost(3)).clear();`                                                                                                                                          |
| **Solo una vez (alias)**          | `verify(mock, only()).metodo(args)`                                                                                                                          | Verifica que **solo** se llamó a ese método en el mock y exactamente una vez (falla si hay otras interacciones). | `verify(mockList, only()).add("Hola");`                                                                                                                                         |
| **Sin más interacciones**         | `verifyNoMoreInteractions(mock)`                                                                                                                             | Verifica que **no hubo más interacciones** con el mock después de las verificaciones previas.                    | `verifyNoMoreInteractions(mockList);`                                                                                                                                           |
| **Sin interacciones en absoluto** | `verifyNoInteractions(mock)`                                                                                                                                 | Verifica que el mock **no tuvo ninguna interacción** (ni siquiera la que esperabas).                             | `verifyNoInteractions(mockList);`                                                                                                                                               |
| **Con timeout (asíncrono)**       | `verify(mock, timeout(ms)).metodo(args)`                                                                                                                     | Verifica que el método fue llamado dentro del tiempo límite (en ms).                                             | `verify(mockList, timeout(100)).add("Hola");`                                                                                                                                   |
| **Combinado con veces**           | `verify(mock, timeout(ms).times(n)).metodo(args)`                                                                                                            | Verifica que se llamó `n` veces dentro del tiempo límite.                                                        | `verify(mockList, timeout(200).times(2)).add(anyString());`                                                                                                                     |
| **Orden entre mocks**             | `InOrder inOrder = inOrder(mock1, mock2);`  <br>`inOrder.verify(mock1).metodoA();`  <br>`inOrder.verify(mock2).metodoB();`                                   | Verifica el **orden secuencial** de las llamadas entre diferentes mocks (o el mismo).                            | `InOrder inOrder = inOrder(mockList, mockMap);`  <br>`inOrder.verify(mockList).add("Hola");`  <br>`inOrder.verify(mockMap).put("clave", "valor");`                              |
| **Captura de argumentos**         | `ArgumentCaptor<Clase> captor = ArgumentCaptor.forClass(Clase.class);`  <br>`verify(mock).metodo(captor.capture());`  <br>`assertThat(captor.getValue())...` | Captura el argumento real pasado al mock para luego hacer aserciones de estado sobre él.                         | `ArgumentCaptor<String> captor = ArgumentCaptor.forClass(String.class);`  <br>`verify(mockList).add(captor.capture());`  <br>`assertThat(captor.getValue()).isEqualTo("Hola");` |
## Comando When
**`when`** sirve para **"enseñarle" al mock cómo debe comportarse** antes de que ejecutes el código que quieres probar.
```java
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

// Clase de ejemplo para los tests (solo para que exista el código real)
class UserService {
    public Optional<String> findUser(Long id) {
        return Optional.of("RealUser");
    }

    public String saveUser(String name) {
        return "Saved: " + name;
    }

    public int getCount() {
        return 10;
    }

    public String process(String input) {
        return "Processed: " + input;
    }

    public void deleteUser(Long id) {
        System.out.println("Deleting user " + id);
    }

    public String riskyMethod() {
        throw new IllegalStateException("Real method crashed!");
    }
}

@ExtendWith(MockitoExtension.class)
class WhenEjemplosTest {

    @Mock
    private UserService mockService;

    @Spy
    private UserService spyService = new UserService();

    @Test
    void ejemplosDeWhen() {
        // ====================================================
        // 1. when(...).thenReturn(...) → devolver un valor fijo
        // ====================================================
        when(mockService.findUser(1L)).thenReturn(Optional.of("Juan"));
        // Comprobamos que funciona
        assertEquals("Juan", mockService.findUser(1L).get());

        // ====================================================
        // 2. when(...).thenThrow(...) → lanzar una excepción
        // ====================================================
        when(mockService.findUser(99L)).thenThrow(new RuntimeException("Error en BD"));
        // Comprobamos que lanza la excepción
        assertThrows(RuntimeException.class, () -> mockService.findUser(99L));

        // ====================================================
        // 3. when(...).thenReturn(val1, val2, val3) → múltiples valores en llamadas consecutivas
        // ====================================================
        when(mockService.getCount()).thenReturn(1, 2, 3);
        assertEquals(1, mockService.getCount()); // 1ª llamada
        assertEquals(2, mockService.getCount()); // 2ª llamada
        assertEquals(3, mockService.getCount()); // 3ª llamada

        // ====================================================
        // 4. when(...).thenAnswer(...) → respuesta dinámica basada en argumentos
        // ====================================================
        when(mockService.process(anyString())).thenAnswer(inv -> inv.getArgument(0).toUpperCase());
        assertEquals("HOLA", mockService.process("hola"));
        assertEquals("MUNDO", mockService.process("mundo"));

        // ====================================================
        // 5. when(...).thenCallRealMethod() → llamar al método real del mock
        // ====================================================
        when(mockService.saveUser(anyString())).thenCallRealMethod();
        assertEquals("Saved: Pedro", mockService.saveUser("Pedro"));

        // ====================================================
        // 6. doReturn(...).when(spy).metodo() → para spies (evita ejecutar el método real)
        // ====================================================
        doReturn(Optional.of("SpyValue")).when(spyService).findUser(1L);
        assertEquals("SpyValue", spyService.findUser(1L).get());

        // ====================================================
        // 7. doThrow(...).when(mock).metodoVoid() → para métodos void
        // ====================================================
        doThrow(new RuntimeException("Fallo al eliminar")).when(mockService).deleteUser(5L);
        assertThrows(RuntimeException.class, () -> mockService.deleteUser(5L));

        // ====================================================
        // 8. doAnswer(...).when(mock).metodoVoid() → respuesta dinámica para métodos void
        // ====================================================
        doAnswer(inv -> {
            Long id = inv.getArgument(0);
            throw new RuntimeException("Error al borrar " + id);
        }).when(mockService).deleteUser(anyLong());
        RuntimeException ex = assertThrows(RuntimeException.class, () -> mockService.deleteUser(123L));
        assertEquals("Error al borrar 123", ex.getMessage());

        // ====================================================
        // 9. doNothing().when(mock).metodoVoid() → ignorar llamada a método void
        // ====================================================
        doNothing().when(mockService).deleteUser(100L);
        assertDoesNotThrow(() -> mockService.deleteUser(100L));

        // ====================================================
        // 10. Combinando matchers (any, eq, etc.)
        // ====================================================
        when(mockService.findUser(anyLong())).thenReturn(Optional.of("Cualquiera"));
        assertEquals("Cualquiera", mockService.findUser(999L).get());
    }
}
```

---

### Tabla comandos When

| Escenario | Comando Mockito | Explicación | ¿Cuándo usarlo? |
| :--- | :--- | :--- | :--- |
| **Devolver un valor fijo** | `when(mock.metodo()).thenReturn(valor)` | Configura el mock para que devuelva siempre el mismo valor. | **El 90% de los casos.** Cuando la respuesta no depende de los argumentos. |
| **Lanzar una excepción** | `when(mock.metodo()).thenThrow(new Error())` | Configura el mock para que lance una excepción al llamarlo. | Probar cómo maneja tu sistema los fallos externos (BD caída, errores de red). |
| **Múltiples valores en llamadas consecutivas** | `when(mock.metodo()).thenReturn(val1, val2, val3)` | Devuelve un valor diferente en cada llamada (1ª→val1, 2ª→val2...). | Simular contadores, iteradores, o comportamientos donde el estado cambia. |
| **Respuesta dinámica (según argumentos)** | `when(mock.metodo(any())).thenAnswer(i -> ...)` | Ejecuta una lambda para calcular la respuesta en tiempo de ejecución, pudiendo acceder a los argumentos de entrada. | Cuando la salida **depende lógicamente** del input (ej: devolver el argumento en mayúsculas). |
| **Llamar al método REAL del mock** | `when(mock.metodo()).thenCallRealMethod()` | El mock delega en la implementación real de la clase para ese método concreto. | Reutilizar lógica real para métodos simples mientras mockeas el resto. |
| **Stub en un `@Spy` (EVITA EJECUCIÓN REAL)** | `doReturn(valor).when(spy).metodo()` | **Obligatorio para spies**. Configura el stub **sin ejecutar** el método real (evita efectos secundarios). | Siempre que uses `@Spy`. Si usas `when(spy.metodo())`, ¡el método real se ejecuta antes de hacer el stub! |
| **Lanzar excepción en método `void`** | `doThrow(new Error()).when(mock).metodoVoid()` | Es la forma correcta para métodos que no devuelven nada (void). | Simular fallos en métodos como `delete()`, `update()`, `send()`. |
| **Respuesta dinámica en método `void` o `Spy`** | `doAnswer(invocation -> {...}).when(mock).metodo()` | Versión de `thenAnswer` para métodos `void` o spies. Permite acceder a los argumentos y lanzar excepciones personalizadas. | Cuando necesitas lanzar excepciones con mensajes dinámicos o hacer efectos secundarios. |
| **Que un método `void` no haga nada** | `doNothing().when(mock).metodoVoid()` | Configura el mock para que ignore la llamada al método void. | Por defecto ya hace esto, pero es útil para `Spy` (evita que ejecute el código real). |
| **Combinar matchers (`any` y `eq`)** | `when(mock.metodo(anyLong(), eq("Juan")))` | Usa `any()` para ignorar argumentos y `eq()` para valores fijos. | Cuando el stub depende de un argumento pero otros son flexibles. |

# Casos practicos:

## Caso practico de un servicio:
### Servicio:
```java
package com.project2026.taskboard.application.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

@Service("httpRepo")
public class TaskServiceImpl implements TaskUseCase{

    private final TaskRepository taskRepository;

    public TaskServiceImpl(TaskRepository taskRepository){
        this.taskRepository = taskRepository;
    }

    @Override
    public List<Task> getAllTasks() {
        return taskRepository.findAll()
                .stream()
                .toList();
    }

    @Override
    public Task createTask(Task created) {
        return taskRepository.save(created);
    }

    @Override
    public Task updateTask(Long id, Task updated) {

        Task existing = taskRepository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setDescription(updated.getDescription());
        existing.setTitle(updated.getTitle());
        existing.setStatus(updated.getStatus());

        return taskRepository.save(existing);

    }

    @Override
    public boolean deleteTask(Long id) {

        boolean existing = taskRepository.existsById(id);

        if (existing) {
            taskRepository.deleteById(id);
        }

        return existing; 
    }

}
```

### Test:
```java
package com.project2026.taskboard.application.services;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.helper.TaskTestFactory;
import com.project2026.taskboard.helper.TestConstants;
import com.project2026.taskboard.infraestructure.repositories.TaskRepository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

        @Mock
        private TaskRepository taskRepository;

        @InjectMocks
        private TaskServiceImpl taskService;

        @Test
        void findAll() {
                List<Task> listTasks = TaskTestFactory.getTasks();

                when(taskRepository.findAll()).thenReturn(listTasks);

                List<Task> result = taskService.getAllTasks();

                assertNotNull(result, "Error: Lista nula.");

                for (int i = 0; i < listTasks.size(); i++) {
                        assertEquals(listTasks.get(i), result.get(i),
                                        "Error: las tareas en la posición " + i + " no coinciden.");
                }

                assertEquals(3, result.size(), "Error: tamaño incorrecto: " + result.size() + " tamaño esperado: 3");

                verify(taskRepository, times(1)).findAll();
        }

        @Test
        void findAll_ShouldThrowException_WhenRepositoryFails() {
                when(taskRepository.findAll()).thenThrow(RuntimeException.class);

                assertThrows(RuntimeException.class, () -> taskService.getAllTasks());

                verify(taskRepository, times(1)).findAll();
        }

        @Test
        void create() {
                Task taskTest = new Task("tituloTest4", "descripcion4", TestConstants.STATUS_DONE);
                taskTest.setId(1L);

                when(taskRepository.save(any(Task.class))).thenReturn(taskTest);

                Task result = taskService.createTask(taskTest);

                assertNotNull(result, "Error: Resultado nulo.");

                assertEquals(taskTest, result,
                                "Error: " + taskTest.toString() + " y " + result.toString() + " no coinciden.");

                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void create_ShouldThrowException_WhenRepositoryFails() {
                Task task = new Task("tituloTest7", "descripcion7", "To Do");

                when(taskRepository.save(any(Task.class))).thenThrow(RuntimeException.class);

                assertThrows(RuntimeException.class, () -> taskService.createTask(task));

                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void update() {
                Long id = 1L;

                Task taskTest = new Task("tituloTest5", "descripcion5", TestConstants.STATUS_DONE);
                taskTest.setId(id);

                Task taskTestUpdated = new Task("tituloTest5", "descripcionActualizada", TestConstants.STATUS_TODO);
                taskTestUpdated.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(taskTest));
                when(taskRepository.save(any(Task.class))).thenReturn(taskTestUpdated);

                Task result = taskService.updateTask(id, taskTestUpdated);

                assertNotNull(result, "Error: Resultado nulo.");

                assertEquals(taskTestUpdated, result,
                                "Error: " + taskTestUpdated.toString() + " y " + result.toString() + " no coinciden.");

                verify(taskRepository, times(1)).save(any(Task.class));
        }

        @Test
        void update_ShouldReturnNull_WhenTaskNotFound() {
                Long id = 1L;

                Task taskTest = new Task("tituloTest8", "descripcion8", TestConstants.STATUS_DONE);
                taskTest.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.empty());

                Task result = taskService.updateTask(id, taskTest);

                assertNull(result, "Error: Resultado no nulo.");

                verify(taskRepository, never()).save(any(Task.class));
        }

        @Test
        void update_ShouldThrowException_WhenRepositoryFailsOnSave() {
                Long id = 1L;

                Task taskTest = new Task("tituloTest8", "descripcion8", TestConstants.STATUS_DONE);
                taskTest.setId(id);

                Task taskTestUpdated = new Task("tituloTest5", "descripcionActualizada", TestConstants.STATUS_TODO);
                taskTestUpdated.setId(id);

                when(taskRepository.findById(id)).thenReturn(Optional.of(taskTest));
                when(taskRepository.save(any(Task.class))).thenThrow(RuntimeException.class);

                assertThrows(RuntimeException.class, () -> taskService.updateTask(id, taskTestUpdated));

                verify(taskRepository, times(1)).save(any(Task.class));

        }

        @Test
        void delete() {
                Long id = 1L;
                Task taskTest = new Task("tituloTest6", "descripcion6", "Done");
                taskTest.setId(id);

                when(taskRepository.existsById(id)).thenReturn(true);
                assertTrue(taskService.deleteTask(id), "Error: La tarea no ha sido borrada.");
                verify(taskRepository, times(1)).existsById(id);
        }

        @Test
        void delete_ShouldReturnFalse_WhenTaskDoesNotExist() {
                Long id = 1L;
                Task taskTest = new Task("tituloTest10", "descripcion10", "Done");
                taskTest.setId(id);

                when(taskRepository.existsById(id)).thenReturn(false);
                assertFalse(taskService.deleteTask(id), "Error: La tarea ha sido borrada.");
                verify(taskRepository, times(1)).existsById(id);
        }
}
```

## Caso practico controller web
### Controller:
```java
package com.project2026.taskboard.infraestructure.controllers;

import java.net.URI;
import java.util.List;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TaskRestMapper;

import jakarta.validation.Valid;    

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskUseCase taskService;
    private final TaskRestMapper mapper;

    public TaskController(@Qualifier("httpRepo") TaskUseCase taskService, TaskRestMapper mapper) {
        this.taskService = taskService;
        this.mapper = mapper;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAllTasks() {
        List<TaskResponseDTO> tasks = mapper.toDTOList(taskService.getAllTasks());

        return ResponseEntity.ok(tasks);
    }

    @PostMapping
    public ResponseEntity<Task> createTask(@Valid @RequestBody TaskRequestDTO createdDto) {
        Task saved = taskService.createTask(mapper.toDomain(createdDto));
        URI location = URI.create("/api/tasks/" + saved.getId());

        return ResponseEntity.created(location).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, 
        @Valid @RequestBody TaskRequestDTO updatedDto) {

        return ResponseEntity.ok(taskService.updateTask(id, mapper.toDomain(updatedDto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {

        if (taskService.deleteTask(id)) {
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }

}
```

### Test
```java
package com.project2026.taskboard.infraestructure.controllers;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import com.project2026.taskboard.application.usecases.TaskUseCase;
import com.project2026.taskboard.domain.models.Task;
import com.project2026.taskboard.helper.TaskTestFactory;
import com.project2026.taskboard.helper.TestConstants;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskRequestDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.TaskResponseDTO;
import com.project2026.taskboard.infraestructure.adaptaters.in.mappers.TaskRestMapper;
import com.project2026.taskboard.infraestructure.controllers.advice.GlobalExceptionHandler;

import tools.jackson.databind.ObjectMapper;

@WebMvcTest(TaskController.class)
@Import(GlobalExceptionHandler.class)
class TaskControllerTest {
    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @MockitoBean
    @Qualifier("httpRepo")
    private TaskUseCase taskService;
    @MockitoBean
    private TaskRestMapper taskMapper;

    @Test
    void getAllTasks_ShouldReturn200() throws Exception {
        List<Task> listTasks = TaskTestFactory.getTasks();
        List<TaskResponseDTO> listTasksResponse = TaskTestFactory.getTasksDto(taskMapper);

        when(taskService.getAllTasks()).thenReturn(listTasks);
        when(taskMapper.toDTOList(anyList())).thenReturn(listTasksResponse);

        String jsonExpected = objectMapper.writeValueAsString(listTasksResponse);

        mockMvc.perform(get(TestConstants.PATH_HTTP_TASK))
                .andExpect(status().isOk())
                .andExpect(content().json(jsonExpected));
    }

    @Test
    void getAllTasks_ShouldReturn500() throws Exception {
        when(taskService.getAllTasks()).thenThrow(new RuntimeException(TestConstants.ERROR_BD));

        mockMvc.perform(get(TestConstants.PATH_HTTP_TASK))
                .andExpect(status().isInternalServerError());
    }

    @Test
    void createTask_WhenValid_ShouldReturn201() throws Exception {
        Long idTest = 1L;

        Task taskTest = new Task("tituloTest4", "descripcion4", TestConstants.STATUS_DONE);
        taskTest.setId(idTest);
        
        TaskRequestDTO requestDto = new TaskRequestDTO("tituloTest4", "descripcion4", TestConstants.STATUS_DONE);

        when(taskService.createTask(taskTest)).thenReturn(taskTest);
        when(taskMapper.toDomain(any(TaskRequestDTO.class))).thenReturn(taskTest);

        String jsonRequest = objectMapper.writeValueAsString(requestDto);
        String jsonExpected = objectMapper.writeValueAsString(taskTest);

        mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonRequest))
                .andExpect(status().isCreated())
                .andExpect(header().string(TestConstants.VAR_LOCATION, TestConstants.PATH_HTTP_TASK_BAR + idTest))
                .andExpect(content().json(jsonExpected));
    }

    @ParameterizedTest
    @MethodSource("provideInvalidTitles")
    void createTask_WithInvalidInput_ShouldReturn400(String title, String expectedErrorPart) throws Exception {
        TaskRequestDTO taskRequestTest;
        String fieldName;

        if (TestConstants.ERROR_STATUS_REQUIRED.equals(expectedErrorPart)) {
            taskRequestTest = TaskTestFactory.getTaskRequestDTOBuild("tituloTest7", "", title);
            fieldName = "status";

        } else if (TestConstants.ERROR_TITLE_CHARACTERS.equals(expectedErrorPart)) {
            taskRequestTest = TaskTestFactory.getTaskRequestDTOBuild(title, "", TestConstants.STATUS_DONE);
            fieldName = "title";

        } else {
            throw new Exception(TestConstants.ERROR_DATA);
        }

        String jsonRequest = objectMapper.writeValueAsString(taskRequestTest);
        String fieldPath = "$.fieldErrors." + fieldName;

        mockMvc.perform(post(TestConstants.PATH_HTTP_TASK)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonRequest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value(TestConstants.ERROR_VALIDATION))
                .andExpect(jsonPath(fieldPath).value(expectedErrorPart));
    }

    @Test
    void updateTask_WhenExists_ShouldReturn200() throws Exception {
        Long idTest = 1L;

        Task taskTest = new Task("Título actualizado", "Descripción actualizada", TestConstants.STATUS_IN_PROGRESS);
        taskTest.setId(idTest);
        
        TaskRequestDTO requestDto = new TaskRequestDTO("Título actualizado", "Descripción actualizada", TestConstants.STATUS_IN_PROGRESS);

        when(taskService.updateTask(eq(idTest), any(Task.class))).thenReturn(taskTest);
        when(taskMapper.toDomain(any(TaskRequestDTO.class))).thenReturn(taskTest);

        String jsonRequest = objectMapper.writeValueAsString(requestDto);
        String jsonExpected = objectMapper.writeValueAsString(taskTest);

        mockMvc.perform(put(TestConstants.PATH_HTTP_TASK_BAR + idTest)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonRequest))
                .andExpect(status().isOk())
                .andExpect(content().json(jsonExpected));
    }

    @ParameterizedTest
    @MethodSource("provideInvalidTitles")
    void updateTask_WithInvalidInput_ShouldReturn400(String title, String expectedErrorPart) throws Exception {
        TaskRequestDTO taskRequestTest;
        String fieldName;

        if (TestConstants.ERROR_STATUS_REQUIRED.equals(expectedErrorPart)) {
            taskRequestTest = TaskTestFactory.getTaskRequestDTOBuild("tituloTest8", "", title);
            fieldName = "status";

        } else if (TestConstants.ERROR_TITLE_CHARACTERS.equals(expectedErrorPart)) {
            taskRequestTest = TaskTestFactory.getTaskRequestDTOBuild(title, "", TestConstants.STATUS_DONE);
            fieldName = "title";

        } else {
            throw new Exception(TestConstants.ERROR_DATA);
        }

        String jsonRequest = objectMapper.writeValueAsString(taskRequestTest);
        String fieldPath = "$.fieldErrors." + fieldName;

        mockMvc.perform(put(TestConstants.PATH_HTTP_TASK_BAR + 1L)
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonRequest))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value(TestConstants.ERROR_VALIDATION))
                .andExpect(jsonPath(fieldPath).value(expectedErrorPart));
    }

    @Test
    void deleteTask_WhenExists_ShouldReturn204() throws Exception {
        Long idTest = 1L;

        when(taskService.deleteTask(eq(idTest))).thenReturn(true);

        mockMvc.perform(delete(TestConstants.PATH_HTTP_TASK_BAR + idTest))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteTask_WhenExists_ShouldReturn404() throws Exception {
        Long idTest = 1L;

        when(taskService.deleteTask(eq(idTest))).thenReturn(false);

        mockMvc.perform(delete(TestConstants.PATH_HTTP_TASK_BAR + idTest))
                .andExpect(status().isNotFound());
    }

    static Stream<Arguments> provideInvalidTitles() {
        return Stream.of(
                Arguments.of("continue", TestConstants.ERROR_STATUS_REQUIRED),
                Arguments.of("titleOfTwentyCharacters",
                        TestConstants.ERROR_TITLE_CHARACTERS));
    }

}
```

---
# Consejos
- Usar @Disabled en las clases de los test si quieres que algún test no quieras que se ejecute.
- Para test unitarios limitate a probar el código no a probar el alcance que pueda tener el método en cuestión.
- Probar casos de error y casos de funcionalidad positiva.
- **Con `@Mock`** → Usa **`when(...).thenReturn(...)`** (es seguro, el mock no tiene implementación real).
- **Con `@Spy`** → Usa **`doReturn(...).when(spy).metodo()`** (para evitar ejecutar el método real durante el stubbing).
- Si te equivocas y usas `when(spy.metodo()).thenReturn(...)`, Mockito **ejecutará el código real** en ese momento, lo que puede lanzar excepciones o modificar estados internos.



