package usa.allies.be.server.domain.todo

import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import usa.allies.be.server.domain.todo.dto.TodoResponse
import usa.allies.be.server.domain.todo.dto.TodoUpdateRequest
import usa.allies.be.server.domain.todo.exception.TodoNotFoundException

@Service
@Transactional(readOnly = true)
class TodoService(
    private val todoRepository: TodoRepository
) {
    fun getAllTodos(): List<TodoResponse> {
        return todoRepository.findAllByOrderByCreatedAtDesc()
            .map { TodoResponse.from(it) }
    }

    @Transactional
    fun createTodo(content: String): TodoResponse {
        val todo = Todo(content = content.trim())
        val saved = todoRepository.save(todo)
        return TodoResponse.from(saved)
    }

    @Transactional
    fun updateTodo(id: Long, request: TodoUpdateRequest): TodoResponse {
        val todo = todoRepository.findById(id)
            .orElseThrow { TodoNotFoundException("Todo not found with id: $id") }

        request.content?.let { todo.content = it.trim() }
        request.completed?.let { todo.completed = it }

        val updated = todoRepository.save(todo)
        return TodoResponse.from(updated)
    }

    @Transactional
    fun deleteTodo(id: Long) {
        if (!todoRepository.existsById(id)) {
            throw TodoNotFoundException("Todo not found with id: $id")
        }
        todoRepository.deleteById(id)
    }
}
