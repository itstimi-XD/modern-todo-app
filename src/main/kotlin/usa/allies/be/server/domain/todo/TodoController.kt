package usa.allies.be.server.domain.todo

import jakarta.validation.Valid
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import usa.allies.be.server.domain.todo.dto.TodoRequest
import usa.allies.be.server.domain.todo.dto.TodoResponse
import usa.allies.be.server.domain.todo.dto.TodoUpdateRequest

@RestController
@RequestMapping("/api/todos")
class TodoController(
    private val todoService: TodoService
) {
    private val logger = LoggerFactory.getLogger(javaClass)

    @GetMapping
    fun getAllTodos(): ResponseEntity<List<TodoResponse>> {
        logger.debug("Fetching all todos")
        val todos = todoService.getAllTodos()
        logger.info("Retrieved {} todos", todos.size)
        return ResponseEntity.ok(todos)
    }

    @PostMapping
    fun createTodo(@Valid @RequestBody request: TodoRequest): ResponseEntity<TodoResponse> {
        logger.info("Creating new todo with content length: {}", request.content.length)
        val todo = todoService.createTodo(request.content)
        logger.info("Todo created successfully with id: {}", todo.id)
        return ResponseEntity.status(HttpStatus.CREATED).body(todo)
    }

    @PutMapping("/{id}")
    fun updateTodo(
        @PathVariable id: Long,
        @Valid @RequestBody request: TodoUpdateRequest
    ): ResponseEntity<TodoResponse> {
        logger.info("Updating todo with id: {}", id)
        val todo = todoService.updateTodo(id, request)
        logger.info("Todo updated successfully with id: {}", id)
        return ResponseEntity.ok(todo)
    }

    @DeleteMapping("/{id}")
    fun deleteTodo(@PathVariable id: Long): ResponseEntity<Void> {
        logger.info("Deleting todo with id: {}", id)
        todoService.deleteTodo(id)
        logger.info("Todo deleted successfully with id: {}", id)
        return ResponseEntity.noContent().build()
    }
}
