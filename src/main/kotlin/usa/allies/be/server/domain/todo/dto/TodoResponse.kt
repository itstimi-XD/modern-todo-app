package usa.allies.be.server.domain.todo.dto

import usa.allies.be.server.domain.todo.Todo
import java.time.LocalDateTime

data class TodoResponse(
    val id: Long,
    val content: String,
    val completed: Boolean,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime
) {
    companion object {
        fun from(todo: Todo): TodoResponse {
            return TodoResponse(
                id = todo.id,
                content = todo.content,
                completed = todo.completed,
                createdAt = todo.createdAt ?: LocalDateTime.now(),
                updatedAt = todo.updatedAt ?: LocalDateTime.now()
            )
        }
    }
}
