package usa.allies.be.server.domain.todo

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
    @GetMapping
    fun getAllTodos(): ResponseEntity<List<TodoResponse>> {
        val todos = todoService.getAllTodos()
        return ResponseEntity.ok(todos)
    }

    @PostMapping
    fun createTodo(@RequestBody request: TodoRequest): ResponseEntity<TodoResponse> {
        val todo = todoService.createTodo(request.content)
        return ResponseEntity.status(HttpStatus.CREATED).body(todo)
    }

    @PutMapping("/{id}")
    fun updateTodo(
        @PathVariable id: Long,
        @RequestBody request: TodoUpdateRequest
    ): ResponseEntity<TodoResponse> {
        val todo = todoService.updateTodo(id, request)
        return ResponseEntity.ok(todo)
    }

    @DeleteMapping("/{id}")
    fun deleteTodo(@PathVariable id: Long): ResponseEntity<Void> {
        todoService.deleteTodo(id)
        return ResponseEntity.noContent().build()
    }
}
