package usa.allies.be.server.domain.todo.dto

data class TodoRequest(
    val content: String
)

data class TodoUpdateRequest(
    val content: String? = null,
    val completed: Boolean? = null
)
