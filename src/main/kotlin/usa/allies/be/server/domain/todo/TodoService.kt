package usa.allies.be.server.domain.todo

import org.slf4j.LoggerFactory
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
    private val logger = LoggerFactory.getLogger(javaClass)

    fun getAllTodos(): List<TodoResponse> {
        logger.debug("Fetching all todos from repository")
        val todos = todoRepository.findAllByOrderByCreatedAtDesc()
        logger.debug("Found {} todos", todos.size)
        return todos.map { TodoResponse.from(it) }
    }

    @Transactional
    fun createTodo(content: String): TodoResponse {
        logger.debug("Creating new todo with content: {}", content.take(50))
        val trimmedContent = content.trim()
        if (trimmedContent.isEmpty()) {
            logger.warn("Attempted to create todo with empty content")
            throw IllegalArgumentException("할 일 내용은 필수입니다")
        }
        
        val todo = Todo(content = trimmedContent)
        val saved = todoRepository.save(todo)
        logger.info("Todo created successfully with id: {}", saved.id)
        return TodoResponse.from(saved)
    }

    @Transactional
    fun updateTodo(id: Long, request: TodoUpdateRequest): TodoResponse {
        logger.debug("Updating todo with id: {}, request: {}", id, request)
        val todo = todoRepository.findById(id)
            .orElseThrow { 
                logger.warn("Todo not found with id: {}", id)
                TodoNotFoundException("Todo not found with id: $id") 
            }

        request.content?.let { 
            val trimmed = it.trim()
            if (trimmed.isEmpty()) {
                logger.warn("Attempted to update todo {} with empty content", id)
                throw IllegalArgumentException("할 일 내용은 필수입니다")
            }
            todo.content = trimmed
        }
        request.completed?.let { todo.completed = it }

        val updated = todoRepository.save(todo)
        logger.info("Todo updated successfully with id: {}", id)
        return TodoResponse.from(updated)
    }

    @Transactional
    fun deleteTodo(id: Long) {
        logger.debug("Deleting todo with id: {}", id)
        if (!todoRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent todo with id: {}", id)
            throw TodoNotFoundException("Todo not found with id: $id")
        }
        todoRepository.deleteById(id)
        logger.info("Todo deleted successfully with id: {}", id)
    }
}
