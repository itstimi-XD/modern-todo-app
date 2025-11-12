package usa.allies.be.server.domain.todo.dto

data class PushNotificationRequest(
    val token: String,
    val title: String,
    val body: String,
    val data: Map<String, String> = emptyMap()
)
